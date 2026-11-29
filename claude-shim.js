/* Capa que conecta la página con Firebase. La página llama a claude.use('db' | 'user' | 'downloads'); aquí se implementan. */
(function () {
  "use strict";
  const cfg = window.FIREBASE_CONFIG;
  const low = a => (a || []).map(e => String(e).trim().toLowerCase());
  const ADMINS = low(window.APP_ADMINS), EDITORS = low(window.APP_EDITORS), VIEWERS = low(window.APP_VIEWERS);
  const isAdmin = e => ADMINS.includes(e);
  const isEditor = e => isAdmin(e) || EDITORS.includes(e);
  const isViewer = e => isEditor(e) || VIEWERS.includes(e);

  function msg(html) {
    let box = document.getElementById("login-box");
    if (!box) {
      box = document.createElement("div"); box.id = "login-box";
      box.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#f3f5f7;color:#18222e;font-family:system-ui,sans-serif;z-index:1000;padding:16px";
      document.body.appendChild(box);
    }
    box.replaceChildren(); box.append(html); return box;
  }
  function loginScreen(text, withButton) {
    const card = document.createElement("div");
    card.style.cssText = "background:#fff;border:1px solid #dde2e8;border-radius:10px;padding:28px;max-width:380px;text-align:center";
    const h = document.createElement("h1"); h.textContent = "Base de Asesores"; h.style.cssText = "font-size:20px;margin:0 0 8px";
    const p = document.createElement("p"); p.textContent = text; p.style.cssText = "margin:0 0 16px;color:#586677";
    card.append(h, p);
    if (withButton) {
      const b = document.createElement("button"); b.textContent = "Entrar con Google";
      b.style.cssText = "background:#0d6b66;color:#fff;border:0;border-radius:6px;padding:10px 18px;font-size:15px;cursor:pointer";
      b.onclick = () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e => alert("No se pudo iniciar sesión: " + e.message));
      card.append(b);
    }
    msg(card);
  }
  function hideLogin() { const b = document.getElementById("login-box"); if (b) b.remove(); }

  if (!cfg || /PEGA_AQUI/.test(cfg.apiKey)) {
    document.addEventListener("DOMContentLoaded", () => loginScreen("Falta configurar Firebase. Abre config.js y pega los datos de tu proyecto.", false));
    window.claude = { use: async () => null }; return;
  }
  firebase.initializeApp(cfg);
  const auth = firebase.auth(), fs = firebase.firestore();

  const userReady = new Promise(resolve => {
    auth.onAuthStateChanged(u => {
      if (!u) { document.addEventListener("DOMContentLoaded", () => loginScreen("Inicia sesión con tu cuenta de Google para continuar.", true)); if (document.readyState !== "loading") loginScreen("Inicia sesión con tu cuenta de Google para continuar.", true); return; }
      const email = String(u.email || "").toLowerCase();
      if (!isViewer(email)) { loginScreen("Tu cuenta (" + email + ") no tiene acceso. Pide al administrador que la agregue.", false); return; }
      hideLogin(); resolve({ u, email });
    });
  });

  // Traduce errores de Firestore a los códigos que usa la página.
  const mapErr = e => { const c = e && e.code; const code = c === "permission-denied" ? "invalid_argument" : c === "resource-exhausted" ? "quota_exceeded" : c === "unavailable" ? "unavailable" : "unknown"; return Object.assign(new Error(e && e.message), { code }); };
  const snapDoc = s => ({ id: s.id, exists: s.exists, data: () => (s.exists ? s.data() : undefined) });
  const db = {
    doc(path) {
      const r = fs.doc(path);
      return {
        set: d => r.set(d).catch(e => { throw mapErr(e); }),
        delete: () => r.delete().catch(e => { throw mapErr(e); }),
        onSnapshot: (next, err) => r.onSnapshot(s => next(snapDoc(s)), e => err && err(mapErr(e)))
      };
    },
    collection(c) {
      const r = fs.collection(c);
      return {
        doc: id => db.doc(c + "/" + id),
        onSnapshot: (next, err) => r.onSnapshot(s => next({ docs: s.docs.map(snapDoc) }), e => err && err(mapErr(e)))
      };
    }
  };
  const user = email => ({
    can: async () => isEditor(email),
    canEdit: async () => isAdmin(email),
    isOwner: async () => isAdmin(email),
    id: async () => email,
    me: async () => ({ id: email, name: email })
  });
  const downloads = {
    save: async ({ filename, data }) => {
      const blob = data instanceof Blob ? data : new Blob([data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      return { status: "saved" };
    }
  };
  window.claude = {
    use: async name => {
      if (name === "downloads") return downloads;
      const { email } = await userReady;
      if (name === "db") return db;
      if (name === "user") return user(email);
      return null;
    }
  };
})();

/* Capa que conecta la página con Firebase: inicio de sesión con usuario + contraseña, base de datos y descargas.
   La página llama a claude.use('db' | 'user' | 'auth' | 'users' | 'downloads'). */
(function () {
  "use strict";
  window.SHIM_VERSION = 4;
  const cfg = window.FIREBASE_CONFIG;
  const DOMAIN = "@baseweb.local";
  const SUPER = (window.APP_SUPERADMIN || []).map(e => String(e).trim().toLowerCase());
  const toEmail = u => { u = String(u || "").trim().toLowerCase(); return u.includes("@") ? u : u + DOMAIN; };
  const toUser = e => String(e || "").replace(/@baseweb\.local$/i, "");
  const VALID = /^[a-z0-9._-]{3,30}$/;

  const ready = new Promise(r => { if (document.readyState !== "loading") r(); else document.addEventListener("DOMContentLoaded", r); });
  function box(content) {
    let b = document.getElementById("login-box");
    if (!b) {
      b = document.createElement("div"); b.id = "login-box";
      b.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#f3f5f7;color:#18222e;font-family:system-ui,sans-serif;z-index:1000;padding:16px";
      document.body.appendChild(b);
    }
    b.replaceChildren(content); return b;
  }
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const card = () => el("div", "background:#fff;border:1px solid #dde2e8;border-radius:10px;padding:28px;width:100%;max-width:340px;box-sizing:border-box");
  const INPUT = "display:block;width:100%;box-sizing:border-box;padding:10px;margin:0 0 12px;border:1px solid #c5ccd5;border-radius:6px;font-size:15px";
  const BTN = "background:#0d6b66;color:#fff;border:0;border-radius:6px;padding:10px 18px;font-size:15px;cursor:pointer;width:100%";
  const hideLogin = () => { const b = document.getElementById("login-box"); if (b) b.remove(); };

  async function info(text) { await ready; const c = card(); c.append(el("h1", "font-size:20px;margin:0 0 8px", "Base de Asesores"), el("p", "margin:0;color:#586677", text)); box(c); }

  if (!cfg || /PEGA_AQUI/.test(cfg.apiKey || "PEGA_AQUI")) {
    info("Falta configurar Firebase. Abre config.js y pega los datos de tu proyecto.");
    window.claude = { use: async () => null }; return;
  }
  firebase.initializeApp(cfg);
  const auth = firebase.auth(), fs = firebase.firestore();

  const loginErr = e => {
    const c = e && e.code;
    if (c === "auth/user-not-found" || c === "auth/wrong-password" || c === "auth/invalid-credential" || c === "auth/invalid-email") return "Usuario o contraseña incorrectos.";
    if (c === "auth/too-many-requests") return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
    if (c === "auth/network-request-failed") return "Sin conexión. Revisa tu internet.";
    if (c === "auth/operation-not-allowed") return "Falta habilitar «Correo/contraseña» en Firebase Authentication.";
    return "No se pudo iniciar sesión (" + (c || (e && e.message)) + ").";
  };
  async function loginScreen() {
    await ready;
    const c = card();
    const u = el("input", INPUT), p = el("input", INPUT), err = el("p", "color:#962222;min-height:18px;margin:0 0 8px;font-size:14px");
    u.placeholder = "Usuario"; u.autocomplete = "username"; u.setAttribute("aria-label", "Usuario"); u.autocapitalize = "none";
    p.placeholder = "Contraseña"; p.type = "password"; p.autocomplete = "current-password"; p.setAttribute("aria-label", "Contraseña");
    const b = el("button", BTN, "Entrar"); b.type = "submit";
    const f = el("form"); f.append(u, p, err, b);
    f.onsubmit = async ev => {
      ev.preventDefault(); err.textContent = "";
      if (!u.value.trim() || !p.value) { err.textContent = "Escribe usuario y contraseña."; return; }
      b.disabled = true; b.textContent = "Entrando…";
      try { await auth.signInWithEmailAndPassword(toEmail(u.value), p.value); }
      catch (e) { err.textContent = loginErr(e); b.disabled = false; b.textContent = "Entrar"; }
    };
    c.append(el("h1", "font-size:20px;margin:0 0 4px;text-align:center", "Base de Asesores"), el("p", "margin:0 0 16px;color:#586677;text-align:center", "Inicia sesión con tu usuario"), f);
    box(c); u.focus();
  }
  async function denied(text) {
    await ready;
    const c = card(); const b = el("button", BTN, "Cerrar sesión"); b.onclick = () => auth.signOut();
    c.append(el("h1", "font-size:20px;margin:0 0 8px", "Sin acceso"), el("p", "margin:0 0 16px;color:#586677", text), b); box(c);
  }

  // Sesión: resuelve con el perfil {uid, email, usuario, nombre, rol}.
  const session = new Promise(resolve => {
    auth.onAuthStateChanged(async u => {
      if (!u) { loginScreen(); return; }
      const email = String(u.email || "").toLowerCase();
      let rol = null, nombre = toUser(email), usuario = toUser(email);
      try {
        const s = await fs.doc("usuarios/" + u.uid).get();
        if (s.exists) { const d = s.data(); rol = d.rol; nombre = d.nombre || nombre; usuario = d.usuario || usuario; }
      } catch (e) { /* sin perfil legible */ }
      if (SUPER.includes(email)) { rol = "admin"; if (nombre === usuario) nombre = nombre === "admin" ? "Administrador" : nombre; }
      if (!rol || rol === "none") { denied(rol === "none" ? "Tu usuario está desactivado. Contacta al administrador." : "Tu usuario no tiene permisos asignados. Contacta al administrador."); return; }
      hideLogin(); resolve({ uid: u.uid, email, usuario, nombre, rol });
    });
  });

  const mapErr = e => { const c = e && e.code; const code = c === "permission-denied" ? "invalid_argument" : c === "resource-exhausted" ? "quota_exceeded" : c === "unavailable" ? "unavailable" : "unknown"; return Object.assign(new Error(e && e.message), { code }); };
  const snapDoc = s => ({ id: s.id, exists: s.exists, data: () => (s.exists ? s.data() : undefined) });
  // Los editores solo leen las hojas compartidas (owner = 'shared') y las suyas; el administrador lee todo.
  let SES = null;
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
      const base = fs.collection(c);
      return {
        doc: id => db.doc(c + "/" + id),
        onSnapshot: (next, err) => {
          // Editores y lectores: leen lo público (hojas compartidas y colaborativas) y lo suyo. El administrador lee todo.
          if (c === "chunks" && SES && SES.rol !== "admin") {
            const A = new Map(), B = new Map(), C = new Map();
            const fire = () => next({ docs: [...new Map([...C, ...A, ...B]).values()] });
            const u0 = base.where("owner", "==", "shared").onSnapshot(s => { C.clear(); s.docs.forEach(d => C.set(d.id, snapDoc(d))); fire(); }, e => err && err(mapErr(e)));
            const u1 = base.where("pub", "==", true).onSnapshot(s => { A.clear(); s.docs.forEach(d => A.set(d.id, snapDoc(d))); fire(); }, e => err && err(mapErr(e)));
            const u2 = base.where("owner", "==", SES.uid).onSnapshot(s => { B.clear(); s.docs.forEach(d => B.set(d.id, snapDoc(d))); fire(); }, e => err && err(mapErr(e)));
            return () => { u0(); u1(); u2(); };
          }
          return base.onSnapshot(s => next({ docs: s.docs.map(snapDoc) }), e => err && err(mapErr(e)));
        }
      };
    }
  };

  const mkUser = s => ({
    can: async () => s.rol === "admin" || s.rol === "editor",
    canEdit: async () => s.rol === "admin",
    isOwner: async () => s.rol === "admin",
    id: async () => s.uid,
    me: async () => ({ id: s.uid, name: s.nombre })
  });
  const mkAuth = s => ({
    name: s.nombre, usuario: s.usuario, role: s.rol,
    async changePassword(current, next) {
      const u = auth.currentUser;
      await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, current));
      await u.updatePassword(next);
    },
    async signOut() { await auth.signOut(); location.reload(); }
  });
  // Crear usuarios sin cerrar la sesión del administrador: se usa una segunda instancia de Firebase.
  let sec = null;
  const secAuth = () => { if (!sec) sec = firebase.initializeApp(cfg, "sec"); return sec.auth(); };
  const mkUsers = s => ({
    async list() {
      const q = await fs.collection("usuarios").get();
      return q.docs.map(d => ({ uid: d.id, ...d.data() }));
    },
    async create({ usuario, nombre, clave, rol }) {
      if (!VALID.test(usuario)) throw Object.assign(new Error("Usuario no válido"), { code: "invalid_usuario" });
      const a = secAuth();
      const cred = await a.createUserWithEmailAndPassword(toEmail(usuario), clave);
      const uid = cred.user.uid;
      await a.signOut();
      await fs.doc("usuarios/" + uid).set({ usuario, nombre: nombre || usuario, rol: rol || "editor", email: toEmail(usuario), creado: new Date().toISOString(), creadoPor: s.usuario });
      return { uid };
    },
    async setRole(uid, rol) { await fs.doc("usuarios/" + uid).update({ rol }); }
  });

  // Una sola vez por sesión de administrador: marca como «shared» los datos antiguos que aún no tienen dueño.
  let migrated = null;
  const migrate = s => {
    if (s.rol !== "admin") return Promise.resolve();
    if (!migrated) migrated = fs.collection("chunks").get().then(q => {
      const old = q.docs.filter(d => { const x = d.data(); return !x.owner || x.pub === undefined; });
      return Promise.all(old.map(d => { const o = d.data().owner || "shared"; return d.ref.update({ owner: o, pub: o === "shared" }); }));
    }).catch(() => {});
    return migrated;
  };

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
      const s = await session;
      SES = s;
      if (name === "db") { await migrate(s); return db; }
      if (name === "user") return mkUser(s);
      if (name === "auth") return mkAuth(s);
      if (name === "users") return s.rol === "admin" ? mkUsers(s) : null;
      return null;
    }
  };
})();

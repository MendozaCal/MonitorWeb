/* Capa que conecta la página con Firebase: inicio de sesión con usuario + contraseña, base de datos y descargas.
   La página llama a claude.use('db' | 'user' | 'auth' | 'users' | 'downloads'). */
(function () {
  "use strict";
  window.SHIM_VERSION = 9;
  const cfg = window.FIREBASE_CONFIG;
  const DOMAIN = "@baseweb.local";
  const SUPER = (window.APP_SUPERADMIN || []).map(e => String(e).trim().toLowerCase());
  const toEmail = u => { u = String(u || "").trim().toLowerCase(); return u.includes("@") ? u : u + DOMAIN; };
  const toUser = e => String(e || "").replace(/@baseweb\.local$/i, "");
  const VALID = /^[a-z0-9._-]{3,30}$/;
  // El correo interno de acceso normalmente es usuario@dominio, pero puede ser otro si el administrador rehízo la cuenta.
  const resolveEmail = async v => {
    v = String(v || "").trim().toLowerCase(); if (v.includes("@")) return v;
    try { const d = await fs.doc("logins/" + v).get(); if (d.exists && d.data().email) return d.data().email; } catch (e) {}
    return toEmail(v);
  };

  /* ---- Escena nocturna navideña (fondo del inicio de sesión y de la app en modo oscuro) ---- */
  const APP_NAME = window.APP_NAME || "RADAR";
  const APP_SUB = window.APP_SUB || "Registro, Análisis y Desempeño de Asesores en Revisión";
  (function scene() {
    const css = document.createElement("style");
    css.textContent = `
html{background:#07122a}
#scene{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:
 radial-gradient(900px 420px at 18% 8%,rgba(40,170,120,.38),transparent 65%),
 radial-gradient(1000px 520px at 85% 0%,rgba(60,110,200,.45),transparent 65%),
 linear-gradient(180deg,#0b2a3a 0%,#0b1d3a 38%,#08142a 100%)}
:root[data-theme="light"] #scene{display:none}
#scene .moon{position:absolute;top:60px;right:7%;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 38% 36%,#fffbe6,#efe3b4 70%,#d9cb98);box-shadow:0 0 60px 22px rgba(255,244,200,.22)}
#scene .moon::before,#scene .moon::after{content:"";position:absolute;border-radius:50%;background:rgba(150,135,90,.28)}
#scene .moon::before{width:22px;height:22px;left:24px;top:26px}#scene .moon::after{width:30px;height:30px;right:18px;bottom:24px}
#scene .stars{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 90px 80px,#fff,transparent),radial-gradient(1.5px 1.5px at 160px 20px,#cfe3ff,transparent),radial-gradient(1px 1px at 230px 120px,#fff,transparent);background-size:260px 160px;opacity:.7}
#scene svg{position:absolute;left:0;width:100%;display:block}
#scene .forest1{bottom:70px;height:190px;opacity:.9}#scene .forest2{bottom:40px;height:150px}
#scene .hill{bottom:0;height:120px}
#scene .tree{position:absolute;left:28px;bottom:6px;width:150px}
#scene .sleigh{position:absolute;top:14%;left:0;width:260px;animation:sleigh 70s linear infinite;opacity:.9}
@keyframes sleigh{from{transform:translate(-300px,0)}50%{transform:translate(55vw,-26px)}to{transform:translate(110vw,6px)}}
#lights{position:fixed;top:0;left:0;width:100%;height:34px;z-index:-1;pointer-events:none}
:root[data-theme="light"] #lights{display:none}
#lights i{position:absolute;top:0;width:9px;height:13px;border-radius:50% 50% 55% 55%;animation:tw 2.4s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:1;filter:brightness(1.25)}50%{opacity:.45;filter:brightness(.8)}}
@media (max-width:760px){#scene .tree{width:90px;left:8px}#scene .moon{width:72px;height:72px;top:48px}#scene .sleigh{width:170px}}
@media (prefers-reduced-motion:reduce){#scene .sleigh,#lights i{animation:none}}
#snow0{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:-1}
#snow0 i{position:absolute;top:-24px;color:#fff;animation:snowfall0 linear infinite;opacity:.85;font-style:normal}
@keyframes snowfall0{to{transform:translate3d(var(--dx,20px),105vh,0) rotate(360deg)}}
`;
    document.head.appendChild(css);
    const NS = "http://www.w3.org/2000/svg";
    const pines = (id, w, h, col, off) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" x="${off}"><polygon points="${w/2},0 ${w*0.9},${h*0.55} ${w*0.68},${h*0.55} ${w},${h} 0,${h} ${w*0.32},${h*0.55} ${w*0.1},${h*0.55}" fill="${col}"/></pattern>`;
    const sc = document.createElement("div"); sc.id = "scene"; sc.setAttribute("aria-hidden", "true");
    sc.innerHTML = `<div class="stars"></div><div class="moon"></div>
<svg class="sleigh" viewBox="0 0 260 70" fill="#0a1930"><g><path d="M150 44h70c8 0 14-6 16-16l-14 4c-4 8-10 8-18 8h-54z"/><path d="M146 52c20 4 60 4 84-2" stroke="#0a1930" stroke-width="3" fill="none"/><circle cx="200" cy="26" r="9"/><path d="M190 26l-4-12 22 6z"/>
<path d="M60 40l24-3 12-10 8 2-8 12 8 14-6 2-10-10-20 2-6 12-6-2 4-14z"/><path d="M100 24l6-14m-6 14l-8-10" stroke="#0a1930" stroke-width="2.5" fill="none"/>
<path d="M12 44l24-3 12-10 8 2-8 12 8 14-6 2-10-10-20 2-6 12-6-2 4-14z"/><path d="M52 28l6-14m-6 14l-8-10" stroke="#0a1930" stroke-width="2.5" fill="none"/><path d="M104 40c14 0 30 2 46 4" stroke="#0a1930" stroke-width="1.5" fill="none"/></g></svg>
<svg class="forest1" viewBox="0 0 1200 190" preserveAspectRatio="none"><defs>${pines("p1", 80, 190, "#12294d", 0)}</defs><rect width="1200" height="190" fill="url(#p1)"/></svg>
<svg class="forest2" viewBox="0 0 1200 150" preserveAspectRatio="none"><defs>${pines("p2", 64, 150, "#0b1f3d", 26)}</defs><rect width="1200" height="150" fill="url(#p2)"/></svg>
<svg class="hill" viewBox="0 0 1600 120" preserveAspectRatio="none"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f0ff"/><stop offset="1" stop-color="#a9c3ea"/></linearGradient></defs><path d="M0 70C220 20 520 100 820 58S1400 14 1600 60V120H0Z" fill="url(#hg)"/></svg>
<svg class="tree" viewBox="0 0 150 200"><rect x="64" y="160" width="22" height="34" fill="#6b3d1f"/><polygon points="75,14 126,78 100,78 134,122 106,122 142,170 8,170 44,122 16,122 50,78 24,78" fill="#1f7a43"/><polygon points="75,14 126,78 24,78" fill="#26914f" opacity=".5"/><path d="M26 92c30 12 70 12 98 0M18 136c36 14 80 14 114 0" stroke="#ffd66b" stroke-width="2.5" fill="none"/><polygon points="75,0 79,10 90,10 81,17 85,28 75,21 65,28 69,17 60,10 71,10" fill="#ffd66b"/><circle cx="60" cy="60" r="4" fill="#ff5a5f"/><circle cx="90" cy="108" r="4" fill="#5ab0ff"/><circle cx="52" cy="140" r="4.5" fill="#ffd66b"/><circle cx="104" cy="152" r="4.5" fill="#ff5a5f"/><circle cx="78" cy="88" r="3.5" fill="#fff"/><rect x="6" y="180" width="30" height="20" fill="#d94b4b"/><rect x="19" y="180" width="4" height="20" fill="#ffe28a"/><rect x="112" y="184" width="28" height="16" fill="#4b7bd9"/><rect x="124" y="184" width="4" height="16" fill="#ffe28a"/></svg>`;
    const lt = document.createElement("div"); lt.id = "lights"; lt.setAttribute("aria-hidden", "true");
    const sn = document.createElement("div"); sn.id = "snow0"; sn.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 26; i++) { const f = document.createElement("i"); f.textContent = i % 5 === 0 ? "❄" : "•"; f.style.cssText = "left:" + (Math.random() * 100) + "vw;font-size:" + (8 + Math.random() * 14) + "px;animation-duration:" + (9 + Math.random() * 12) + "s;animation-delay:-" + (Math.random() * 18) + "s;--dx:" + (-40 + Math.random() * 80) + "px"; sn.append(f); }
    const wire = () => {
      lt.replaceChildren(); const W = window.innerWidth, seg = 190, cols = ["#ff4d4d", "#ffd54a", "#4dd07a", "#4da6ff", "#ff8fd0"];
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", W); svg.setAttribute("height", 34); svg.style.cssText = "position:absolute;inset:0";
      let d = "M0 2"; for (let x = 0; x < W; x += seg) d += ` q ${seg / 2} 22 ${seg} 0`;
      const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("stroke", "#0d2b2b"); p.setAttribute("stroke-width", "2"); p.setAttribute("fill", "none"); svg.append(p); lt.append(svg);
      let k = 0; for (let x = 18; x < W; x += 34) { const t = (x % seg) / seg, y = 2 + 22 * 2 * t * (1 - t) - 2; const b = document.createElement("i"); b.style.cssText = `left:${x}px;top:${y + 3}px;background:${cols[k % cols.length]};box-shadow:0 0 10px 2px ${cols[k % cols.length]};animation-delay:-${(k * 0.37) % 2.4}s`; lt.append(b); k++; }
    };
    const mount = () => { document.body.prepend(sn); document.body.prepend(lt); document.body.prepend(sc); wire(); let tm; window.addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(wire, 200); }); };
    if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
    try { if (!localStorage.getItem("ba_theme")) document.documentElement.setAttribute("data-theme", "dark"); } catch (e) { }
  })();
  const ready = new Promise(r => { if (document.readyState !== "loading") r(); else document.addEventListener("DOMContentLoaded", r); });
  function box(content) {
    let b = document.getElementById("login-box");
    if (!b) {
      b = document.createElement("div"); b.id = "login-box";
      b.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:transparent;color:#eaf1ff;font-family:Nunito,system-ui,sans-serif;z-index:1000;padding:16px;overflow:auto";
      document.body.appendChild(b);
    }
    b.replaceChildren(content); return b;
  }
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const card = () => el("div", "background:rgba(8,20,40,.84);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.09);border-radius:20px;padding:30px;width:100%;max-width:420px;box-sizing:border-box;box-shadow:0 24px 60px rgba(0,0,0,.45)");
  const SERIF = "font-family:Fraunces,Georgia,serif;";
  const INPUT = "display:block;width:100%;box-sizing:border-box;padding:12px 14px;margin:0 0 14px;border:1px solid #27406a;border-radius:12px;font-size:15px;background:#0a1a33;color:#eaf1ff;font-family:inherit";
  const BTN = "background:#dc3545;color:#fff;border:0;border-radius:12px;padding:13px 18px;font-size:15px;font-weight:700;cursor:pointer;width:100%;font-family:inherit";
  const brand = () => { const w = el("div", "display:flex;gap:12px;align-items:center;padding-bottom:16px;margin-bottom:18px;border-bottom:1px solid rgba(255,255,255,.1)"); const ic = el("div", "width:46px;height:46px;border-radius:12px;background:#dc3545;display:flex;align-items:center;justify-content:center;font-size:24px;flex:none", "❄"); const t = el("div"); t.append(el("div", SERIF + "font-weight:800;font-size:20px;line-height:1.15", APP_NAME), el("div", "font-size:13px;color:#9fb2d3", APP_SUB)); w.append(ic, t); return w; };
  const hideLogin = () => { const b = document.getElementById("login-box"); if (b) b.remove(); };

  async function info(text) { await ready; const c = card(); c.append(brand(), el("p", "margin:0;color:#9fb2d3", text)); box(c); }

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
    const lab = t => el("label", "display:block;font-weight:700;font-size:14px;margin:0 0 6px", t);
    const u = el("input", INPUT), p = el("input", INPUT), err = el("p", "color:#ff8a8a;min-height:18px;margin:0 0 8px;font-size:14px", NOTICE);
    u.placeholder = "Tu usuario"; u.autocomplete = "username"; u.setAttribute("aria-label", "Usuario"); u.autocapitalize = "none";
    p.placeholder = "Tu contraseña"; p.type = "password"; p.autocomplete = "current-password"; p.setAttribute("aria-label", "Contraseña");
    const show = el("label", "display:flex;gap:8px;align-items:center;font-size:14px;margin:-4px 0 14px;cursor:pointer"); const cb = el("input"); cb.type = "checkbox"; cb.onchange = () => { p.type = cb.checked ? "text" : "password"; }; show.append(cb, document.createTextNode("Mostrar contraseña"));
    const b = el("button", BTN, "Ingresar"); b.type = "submit";
    const f = el("form"); f.append(lab("Usuario"), u, lab("Contraseña"), p, show, err, b);
    f.onsubmit = async ev => {
      ev.preventDefault(); err.textContent = "";
      if (!u.value.trim() || !p.value) { err.textContent = "Escribe usuario y contraseña."; return; }
      b.disabled = true; b.textContent = "Ingresando…";
      try { await auth.signInWithEmailAndPassword(await resolveEmail(u.value), p.value); }
      catch (e) { err.textContent = loginErr(e); b.disabled = false; b.textContent = "Ingresar"; }
    };
    c.append(brand(), el("h1", SERIF + "font-size:26px;margin:0 0 4px;font-weight:800", "Ingresa a tu cuenta"), el("p", "margin:0 0 18px;color:#9fb2d3;font-size:14px", "Usa el usuario y la contraseña que te dio tu administrador."), f, el("p", "margin:16px 0 0;text-align:center;color:#9fb2d3;font-size:13px", "¿No puedes entrar? Comunícate con tu administrador."), el("p", "margin:14px 0 0;text-align:center;color:#7f93b8;font-size:12px", "© 2026 Pablo Andres Mendoza Calle · Todos los derechos reservados"));
    box(c); u.focus();
  }
  // Sesión única: si la misma cuenta entra en otro dispositivo, la anterior se cierra.
  let NOTICE = (() => { try { const v = sessionStorage.getItem("ba_kick") || ""; sessionStorage.removeItem("ba_kick"); return v; } catch (e) { return ""; } })(), unSes = null;
  const myId = (() => { try { let v = localStorage.getItem("ba_sid"); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("ba_sid", v); } return v; } catch (e) { return Math.random().toString(36).slice(2); } })();
  async function claimSession(uid) {
    if (unSes) { unSes(); unSes = null; }
    const ref = fs.doc("sessions/" + uid);
    try { await ref.set({ sid: myId, at: firebase.firestore.FieldValue.serverTimestamp(), ua: String(navigator.userAgent || "").slice(0, 160) }); }
    catch (e) { return; } /* sin reglas publicadas: no se bloquea el ingreso */
    unSes = ref.onSnapshot(s => {
      if (s.metadata.fromCache || s.metadata.hasPendingWrites || !s.exists) return;
      const d = s.data();
      if (d && d.sid && d.sid !== myId) {
        if (unSes) { unSes(); unSes = null; }
        NOTICE = "Tu sesión se cerró porque esta cuenta ingresó desde otro dispositivo."; try { sessionStorage.setItem("ba_kick", NOTICE); } catch (e) {}
        auth.signOut().then(() => location.reload());
      }
    }, () => {});
  }
  async function denied(text) {
    await ready;
    const c = card(); const b = el("button", BTN, "Cerrar sesión"); b.onclick = () => auth.signOut();
    c.append(brand(), el("h1", SERIF + "font-size:22px;margin:0 0 8px", "Sin acceso"), el("p", "margin:0 0 16px;color:#9fb2d3", text), b); box(c);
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
      await claimSession(u.uid);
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
    can: async () => s.rol === "admin" || s.rol === "editor" || s.rol === "lector",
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
      let cred, email = toEmail(usuario);
      try { cred = await a.createUserWithEmailAndPassword(email, clave); }
      catch (e) {
        // La cuenta de acceso de ese usuario ya existe (usuario eliminado o rehecho): se crea una nueva con otro correo interno.
        if (e && e.code === "auth/email-already-in-use") {
          email = usuario + "." + Math.random().toString(36).slice(2, 7) + DOMAIN;
          try { await fs.doc("logins/" + usuario).set({ email }); }
          catch (e2) { throw Object.assign(new Error("Publica las reglas nuevas"), { code: "rules_logins" }); }
          cred = await a.createUserWithEmailAndPassword(email, clave);
        } else throw e;
      }
      if (email === toEmail(usuario)) { try { await fs.doc("logins/" + usuario).delete(); } catch (e) {} }
      const uid = cred.user.uid;
      await a.signOut();
      await fs.doc("usuarios/" + uid).set({ usuario, nombre: nombre || usuario, rol: rol || "editor", email, creado: new Date().toISOString(), creadoPor: s.usuario });
      return { uid };
    },
    async setName(uid, nombre) { await fs.doc("usuarios/" + uid).update({ nombre }); },
    async setRole(uid, rol) { await fs.doc("usuarios/" + uid).update({ rol }); },
    // Elimina el perfil (el usuario ya no puede entrar) y la estructura de sus hojas. Sus filas quedan en las hojas.
    async remove(uid) {
      if (uid === s.uid) throw Object.assign(new Error("No puedes eliminarte a ti mismo"), { code: "self_delete" });
      let prof = null; try { const d = await fs.doc("usuarios/" + uid).get(); prof = d.exists ? d.data() : null; } catch (e) {}
      await fs.doc("usuarios/" + uid).delete();
      try { await fs.doc("usheets/" + uid).delete(); } catch (e) {}
      try { if (prof && prof.usuario) { const l = await fs.doc("logins/" + prof.usuario).get(); if (l.exists && l.data().email === prof.email) await fs.doc("logins/" + prof.usuario).delete(); } } catch (e) {}
    }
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

/* Capa que conecta la página con Firebase: inicio de sesión con usuario + contraseña, base de datos y descargas.
   La página llama a claude.use('db' | 'user' | 'auth' | 'users' | 'downloads'). */
(function () {
  "use strict";
  window.SHIM_VERSION = 12;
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
#scene .moon{position:absolute;top:60px;right:7%;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 38% 36%,#fffbe6,#efe3b4 70%,#d9cb98);box-shadow:0 0 60px 22px rgba(255,244,200,.22)}
#scene .moon::before,#scene .moon::after{content:"";position:absolute;border-radius:50%;background:rgba(150,135,90,.28)}
#scene .moon::before{width:20%;height:20%;left:21%;top:23%}#scene .moon::after{width:27%;height:27%;right:16%;bottom:21%}
#scene .moon{aspect-ratio:1/1;flex:none}
#scene .stars{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 90px 80px,#fff,transparent),radial-gradient(1.5px 1.5px at 160px 20px,#cfe3ff,transparent),radial-gradient(1px 1px at 230px 120px,#fff,transparent);background-size:260px 160px;opacity:.7}
#scene svg{position:absolute;left:0;width:100%;display:block}
#scene .hill{bottom:0;height:120px}
#scene .fl{position:absolute;left:-6%;width:112%;pointer-events:none;will-change:transform}
#scene .fl i{position:absolute;bottom:0;display:block;transform-origin:50% 100%;animation:sway var(--d,6s) ease-in-out infinite;animation-delay:var(--l,0s);clip-path:polygon(50% 0,82% 38%,68% 38%,92% 68%,76% 68%,100% 100%,0 100%,24% 68%,8% 68%,32% 38%,18% 38%)}
#scene .f1{bottom:92px;height:120px}#scene .f1 i{background:#17345c}
#scene .f2{bottom:62px;height:165px}#scene .f2 i{background:#102a4c}
#scene .f3{bottom:34px;height:215px}#scene .f3 i{background:#0a1b37}
@keyframes sway{0%,100%{transform:rotate(calc(var(--a,1.5deg)*-1)) skewX(calc(var(--a,1.5deg)*-.6))}50%{transform:rotate(var(--a,1.5deg)) skewX(calc(var(--a,1.5deg)*.6))}}
#scene .cabins{position:absolute;left:0;width:100%;bottom:26px;height:110px;pointer-events:none}
#scene .cabin{position:absolute;bottom:0;overflow:visible}
#scene .cabin .win{fill:#ffd66b;transition:fill 1.4s ease,filter 1.4s ease;filter:drop-shadow(0 0 5px #ffc94d);animation:flick 3.2s ease-in-out infinite;animation-delay:var(--fd,0s)}
#scene .cabin .win.off{fill:#16203a;filter:none;animation:none}
@keyframes flick{0%,100%{opacity:1}45%{opacity:.82}60%{opacity:.95}}
#scene .cabin .smoke{fill:#cfd9ee;opacity:0;transform-box:fill-box;transform-origin:center;animation:smoke 5.5s ease-out infinite;animation-delay:var(--sd,0s)}
@keyframes smoke{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.8}100%{transform:translate(var(--wx,16px),-56px) scale(2.6);opacity:0}}
#scene .tree{position:absolute;left:28px;bottom:6px;width:150px}
#scene .sleigh{position:absolute;top:14%;left:0;width:260px;animation:sleigh 70s linear infinite;opacity:.9}
@keyframes sleigh{from{transform:translate(-300px,0)}50%{transform:translate(55vw,-26px)}to{transform:translate(110vw,6px)}}
#lights{position:fixed;top:0;left:0;width:100%;height:34px;z-index:-1;pointer-events:none}
#lights i{position:absolute;top:0;width:9px;height:13px;border-radius:50% 50% 55% 55%;animation:tw 2.4s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:1;filter:brightness(1.25)}50%{opacity:.45;filter:brightness(.8)}}
@media (max-width:760px){#scene .tree{width:90px;left:8px}#scene .moon{width:72px;height:72px;top:48px}#scene .sleigh{width:170px}#scene .f1{height:90px}#scene .f2{height:120px}#scene .f3{height:150px}}
@media (prefers-reduced-motion:reduce){#scene .sun,#scene .cloud,#scene .balloon,#scene .balloon .bob,#scene::before,#scene .sleigh,#lights i,#scene .fl i,#scene .cabin .smoke,#scene .cabin .win{animation:none}}
/* ===== Modo claro: el mismo paisaje, de día ===== */
#scene .sun,#scene .cloud,#scene .balloon{display:none}
html[data-theme="light"]{background:#bfe3f8}
:root[data-theme="light"] #scene{background:linear-gradient(180deg,#6db6ea 0%,#a6d7f5 36%,#dff1fc 76%,#f5fbff 100%)}
:root[data-theme="light"] #scene::before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(255,150,90,.62),rgba(255,205,150,.3) 45%,transparent 80%);opacity:0;animation:dayTint 180s ease-in-out infinite}
@keyframes dayTint{0%{opacity:.8}16%{opacity:0}74%{opacity:0}100%{opacity:.85}}
:root[data-theme="light"] #scene .moon,:root[data-theme="light"] #scene .stars,:root[data-theme="light"] #scene .sleigh{display:none}
:root[data-theme="light"] #scene .sun,:root[data-theme="light"] #scene .cloud,:root[data-theme="light"] #scene .balloon{display:block}
#scene .sun{position:absolute;width:92px;height:92px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#fffbe0 0 36%,#ffe680 64%,#ffc83d);box-shadow:0 0 46px 18px rgba(255,228,120,.6),0 0 130px 60px rgba(255,240,170,.35);animation:sunArc 180s linear infinite;opacity:0;left:8%;top:28%}
@keyframes sunArc{0%{left:6%;top:30%;opacity:0}5%{opacity:1}25%{left:27%;top:12%}50%{left:48%;top:5%}75%{left:68%;top:12%}95%{opacity:1}100%{left:88%;top:30%;opacity:0}}
#scene .cloud{left:0;opacity:.92;animation:cloudmove linear infinite}
#scene .cl1{top:11%;animation-duration:120s;animation-delay:-40s}#scene .cl2{top:23%;opacity:.8;animation-duration:170s;animation-delay:-110s}#scene .cl3{top:4%;opacity:.7;animation-duration:210s;animation-delay:-170s}
@keyframes cloudmove{from{transform:translateX(-220px)}to{transform:translateX(calc(100vw + 40px))}}
#scene .balloon{left:0;top:30%;animation:balloonfly 130s linear infinite}
#scene .balloon .bob{animation:bob 6s ease-in-out infinite}
@keyframes balloonfly{from{transform:translate(-120px,30px)}50%{transform:translate(50vw,-20px)}to{transform:translate(calc(100vw + 60px),20px)}}
@keyframes bob{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-9px) rotate(1.5deg)}}
:root[data-theme="light"] #scene .f1 i{background:#79b592}
:root[data-theme="light"] #scene .f2 i{background:#52987a}
:root[data-theme="light"] #scene .f3 i{background:#357a5f}
:root[data-theme="light"] #hg stop:first-child{stop-color:#ffffff}
:root[data-theme="light"] #hg stop:last-child{stop-color:#cfe2f5}
:root[data-theme="light"] #scene .cabin .win{fill:#9ec6e6;filter:none;animation:none}
:root[data-theme="light"] #scene .cabin .smoke{fill:#ffffff}
:root[data-theme="light"] #snow0 i{color:#fff;text-shadow:0 0 3px rgba(60,110,170,.85)}
:root[data-theme="light"] #lights i{box-shadow:0 1px 3px rgba(0,0,0,.28)!important}
@media (max-width:760px){#scene .sun{width:62px;height:62px}#scene .balloon{transform-origin:0 0}}
/* ===== Inicio de sesión: solo la tarjeta sobre el paisaje ===== */
html.login-on body>*:not(#login-box):not(#scene):not(#lights):not(#snow0){display:none!important}
:root[data-theme="light"] #login-box{color:#2a1a1a!important}
:root[data-theme="light"] .lg-card{background:rgba(255,255,255,.9)!important;border-color:rgba(40,90,150,.18)!important;box-shadow:0 24px 60px rgba(40,90,140,.25)!important}
:root[data-theme="light"] .lg-in{background:#fff!important;color:#241f3a!important;border-color:#b9cde4!important}
:root[data-theme="light"] .lg-m{color:#5a6f88!important}
:root[data-theme="light"] .lg-br{border-bottom-color:rgba(40,90,150,.15)!important}
:root[data-theme="light"] .lg-err{color:#c62828!important}
#snow0{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:-1}
#snow0 i{position:absolute;top:-24px;color:#fff;animation:snowfall0 linear infinite;opacity:.85;font-style:normal}
@keyframes snowfall0{to{transform:translate3d(var(--dx,20px),105vh,0) rotate(360deg)}}
`;
    document.head.appendChild(css);
    const NS = "http://www.w3.org/2000/svg";
    const pines = (id, w, h, col, off) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" x="${off}"><polygon points="${w/2},0 ${w*0.9},${h*0.55} ${w*0.68},${h*0.55} ${w},${h} 0,${h} ${w*0.32},${h*0.55} ${w*0.1},${h*0.55}" fill="${col}"/></pattern>`;
    const sc = document.createElement("div"); sc.id = "scene"; sc.setAttribute("aria-hidden", "true");
    sc.innerHTML = `<div class="stars"></div><div class="moon"></div><div class="sun"></div><svg class="cloud cl1" viewBox="0 0 120 50" style="width:150px"><g fill="#fff"><ellipse cx="35" cy="34" rx="30" ry="14"/><ellipse cx="62" cy="25" rx="26" ry="18"/><ellipse cx="90" cy="35" rx="26" ry="12"/></g></svg><svg class="cloud cl2" viewBox="0 0 120 50" style="width:110px"><g fill="#fff"><ellipse cx="30" cy="35" rx="26" ry="12"/><ellipse cx="58" cy="26" rx="24" ry="17"/><ellipse cx="86" cy="36" rx="24" ry="11"/></g></svg><svg class="cloud cl3" viewBox="0 0 120 50" style="width:90px"><g fill="#fff"><ellipse cx="34" cy="35" rx="28" ry="12"/><ellipse cx="66" cy="27" rx="24" ry="16"/></g></svg><svg class="balloon" viewBox="0 0 80 112" style="width:76px;height:106px"><g class="bob"><defs><clipPath id="bclip"><path d="M40 6C17 6 5 23 5 41c0 17 13 31 25 40h20c12-9 25-23 25-40C75 23 63 6 40 6z"/></clipPath></defs><g clip-path="url(#bclip)"><rect x="0" y="0" width="80" height="90" fill="#e63946"/><rect x="22" y="0" width="12" height="90" fill="#fff"/><rect x="34" y="0" width="12" height="90" fill="#1f8a4c"/><rect x="46" y="0" width="12" height="90" fill="#fff"/><ellipse cx="28" cy="34" rx="8" ry="18" fill="#fff" opacity=".22"/></g><circle cx="40" cy="6" r="5" fill="#fff"/><path d="M31 81l4 14M49 81l-4 14" stroke="#6b4a2f" stroke-width="1.6" fill="none"/><rect x="32" y="95" width="16" height="11" rx="2" fill="#8a5a33"/><rect x="32" y="95" width="16" height="3" fill="#a8723f"/><rect x="38" y="90" width="8" height="6" fill="#e63946"/><rect x="41" y="90" width="2" height="6" fill="#ffd66b"/></g></svg>

<svg class="sleigh" viewBox="0 0 260 70" fill="#0a1930"><g><path d="M150 44h70c8 0 14-6 16-16l-14 4c-4 8-10 8-18 8h-54z"/><path d="M146 52c20 4 60 4 84-2" stroke="#0a1930" stroke-width="3" fill="none"/><circle cx="200" cy="26" r="9"/><path d="M190 26l-4-12 22 6z"/>
<path d="M60 40l24-3 12-10 8 2-8 12 8 14-6 2-10-10-20 2-6 12-6-2 4-14z"/><path d="M100 24l6-14m-6 14l-8-10" stroke="#0a1930" stroke-width="2.5" fill="none"/>
<path d="M12 44l24-3 12-10 8 2-8 12 8 14-6 2-10-10-20 2-6 12-6-2 4-14z"/><path d="M52 28l6-14m-6 14l-8-10" stroke="#0a1930" stroke-width="2.5" fill="none"/><path d="M104 40c14 0 30 2 46 4" stroke="#0a1930" stroke-width="1.5" fill="none"/></g></svg>
<div class="fl f1"></div><div class="fl f2"></div><div class="fl f3"></div>
<svg class="hill" viewBox="0 0 1600 120" preserveAspectRatio="none"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f0ff"/><stop offset="1" stop-color="#a9c3ea"/></linearGradient></defs><path d="M0 70C220 20 520 100 820 58S1400 14 1600 60V120H0Z" fill="url(#hg)"/></svg><div class="cabins"></div>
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
    /* Bosque con viento (árboles sueltos que se mecen en ola), cabañas con luces que se apagan y chimeneas que humean. */
    const rnd = (a, b) => a + Math.random() * (b - a);
    const treeLayer = (box, W, minW, maxW, minH, maxH, amp, dur) => {
      box.replaceChildren(); const n = Math.ceil(W * 1.12 / ((minW + maxW) / 2 * 0.62));
      for (let k = 0; k < n; k++) {
        const w = rnd(minW, maxW), t = document.createElement("i"); const x = (k / n) * W * 1.12 + rnd(-8, 8);
        t.style.cssText = `left:${x}px;width:${w}px;height:${rnd(minH, maxH)}px;--a:${(amp * rnd(.7, 1.2)).toFixed(2)}deg;--d:${(dur * rnd(.85, 1.2)).toFixed(2)}s;--l:-${((x / (W * 1.12)) * dur * 2 + rnd(0, .6)).toFixed(2)}s`;
        box.append(t);
      }
    };
    const cabinSvg = (wd, k) => {
      const lit = [`<rect class="win" x="22" y="48" width="16" height="14" rx="1.5" style="--fd:-${(k * 0.9).toFixed(1)}s"/>`, `<rect class="win" x="62" y="48" width="16" height="14" rx="1.5" style="--fd:-${(k * 1.3 + .7).toFixed(1)}s"/>`].join("");
      return `<svg class="cabin" width="${wd}" height="${wd * 0.8}" viewBox="0 0 100 80" style="left:0;width:${wd}px;height:${wd * 0.8}px"><rect x="70" y="8" width="10" height="24" fill="#2b1d17"/><rect x="68" y="6" width="14" height="4" fill="#3a2820"/>
<circle class="smoke" cx="75" cy="4" r="4" style="--sd:0s;--wx:14px"/><circle class="smoke" cx="75" cy="4" r="4" style="--sd:-1.8s;--wx:20px"/><circle class="smoke" cx="75" cy="4" r="4" style="--sd:-3.6s;--wx:11px"/>
<rect x="14" y="38" width="72" height="38" fill="#4a2f22"/><polygon points="4,40 50,8 96,40" fill="#2e2236"/><polygon points="4,40 50,8 96,40 89,40 50,15 11,40" fill="#eef4ff"/>
<rect x="44" y="52" width="14" height="24" fill="#2a1a14"/>${lit}<rect x="14" y="74" width="72" height="3" fill="#dfe9fb"/></svg>`;
    };
    const wins = []; let sleepT = [];
    const nightCycle = () => {
      sleepT.forEach(clearTimeout); sleepT = [];
      const later = (fn, ms) => sleepT.push(setTimeout(fn, ms));
      const off = () => { const on = wins.filter(w => !w.classList.contains("off")); if (on.length) { on[Math.floor(Math.random() * on.length)].classList.add("off"); later(off, rnd(3500, 9000)); } else later(wake, 15000); };
      const wake = () => { wins.forEach((w, i) => later(() => w.classList.remove("off"), i * 800 + rnd(0, 1500))); later(off, 30000); };
      later(off, 7000);
    };
    const build = () => {
      const W = window.innerWidth, mob = W < 760;
      treeLayer(sc.querySelector(".f1"), W, mob ? 22 : 34, mob ? 36 : 54, mob ? 52 : 70, mob ? 90 : 120, 1.2, 7);
      treeLayer(sc.querySelector(".f2"), W, mob ? 30 : 46, mob ? 50 : 72, mob ? 78 : 110, mob ? 120 : 165, 1.9, 5.6);
      treeLayer(sc.querySelector(".f3"), W, mob ? 42 : 64, mob ? 70 : 100, mob ? 100 : 150, mob ? 150 : 215, 2.8, 4.6);
      const cb = sc.querySelector(".cabins"); cb.replaceChildren(); wins.length = 0;
      const n = W < 520 ? 2 : W < 900 ? 3 : 5, wd = mob ? 74 : 104;
      for (let k = 0; k < n; k++) {
        const x0 = mob ? 110 : 190, span = Math.max(60, W - x0 - wd - 12), slot = span / Math.max(1, n - 1), x = n === 1 ? x0 : x0 + k * slot + rnd(-10, 10);
        const tmp = document.createElement("div"); tmp.innerHTML = cabinSvg(wd, k); const c = tmp.firstChild; c.style.left = x + "px"; c.style.bottom = rnd(-6, 8) + "px"; cb.append(c);
        c.querySelectorAll(".win").forEach(w => wins.push(w));
      }
      nightCycle();
    };
    let ticking = false;
    const par = () => { ticking = false; const y = Math.min(window.scrollY || 0, 900), W = window.innerWidth, cap = W * 0.05;
      const sh = k => Math.max(-cap, Math.min(cap, -y * k)) + "px";
      const f1 = sc.querySelector(".f1"), f2 = sc.querySelector(".f2"), f3 = sc.querySelector(".f3"), cb = sc.querySelector(".cabins");
      if (f1) f1.style.transform = `translate3d(${sh(.012)},0,0)`; if (cb) cb.style.transform = `translate3d(${sh(.016)},0,0)`; if (f2) f2.style.transform = `translate3d(${sh(.024)},0,0)`; if (f3) f3.style.transform = `translate3d(${sh(.04)},0,0)`; };
    const mount = () => { document.body.prepend(sn); document.body.prepend(lt); document.body.prepend(sc); wire(); build(); par();
      let tm, lw = window.innerWidth; window.addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(() => { wire(); if (Math.abs(window.innerWidth - lw) > 40) { lw = window.innerWidth; build(); } }, 250); });
      window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true }); };
    if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
    try { document.documentElement.setAttribute("data-theme", localStorage.getItem("ba_theme") || "dark"); } catch (e) { document.documentElement.setAttribute("data-theme", "dark"); }
  })();
  const ready = new Promise(r => { if (document.readyState !== "loading") r(); else document.addEventListener("DOMContentLoaded", r); });
  function box(content) {
    let b = document.getElementById("login-box");
    if (!b) {
      b = document.createElement("div"); b.id = "login-box";
      b.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:transparent;color:#eaf1ff;font-family:Nunito,system-ui,sans-serif;z-index:1000;padding:16px;overflow:auto";
      document.body.appendChild(b);
    }
    document.documentElement.classList.add("login-on");
    b.replaceChildren(content); return b;
  }
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const card = () => { const d = el("div", "background:rgba(8,20,40,.84);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.09);border-radius:20px;padding:30px;width:100%;max-width:420px;box-sizing:border-box;box-shadow:0 24px 60px rgba(0,0,0,.45)"); d.className = "lg-card"; return d; };
  const SERIF = "font-family:Fraunces,Georgia,serif;";
  const OPEN = "font-family:'Open Sans',system-ui,sans-serif;";
  const mk = (t, css, txt, cls) => { const e = el(t, css, txt); if (cls) e.className = cls; return e; };
  const INPUT = "display:block;width:100%;box-sizing:border-box;padding:12px 14px;margin:0 0 14px;border:1px solid #27406a;border-radius:12px;font-size:15px;background:#0a1a33;color:#eaf1ff;font-family:inherit";
  const BTN = "background:#dc3545;color:#fff;border:0;border-radius:12px;padding:13px 18px;font-size:15px;font-weight:700;cursor:pointer;width:100%;font-family:inherit";
  const brand = () => { const w = mk("div", "display:flex;gap:12px;align-items:center;padding-bottom:16px;margin-bottom:18px;border-bottom:1px solid rgba(255,255,255,.1)", null, "lg-br"); const ic = el("div", "width:46px;height:46px;border-radius:12px;background:#dc3545;display:flex;align-items:center;justify-content:center;font-size:24px;flex:none", "❄"); const t = el("div"); t.append(el("div", OPEN + "font-weight:800;font-size:20px;line-height:1.15", APP_NAME), mk("div", "font-size:13px;color:#9fb2d3", APP_SUB, "lg-m")); w.append(ic, t); return w; };
  const hideLogin = () => { document.documentElement.classList.remove("login-on"); const b = document.getElementById("login-box"); if (b) b.remove(); };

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
    const u = mk("input", INPUT, null, "lg-in"), p = mk("input", INPUT, null, "lg-in"), err = mk("p", "color:#ff8a8a;min-height:18px;margin:0 0 8px;font-size:14px", NOTICE, "lg-err");
    u.placeholder = "Tu usuario"; u.autocomplete = "username"; u.setAttribute("aria-label", "Usuario"); u.autocapitalize = "none";
    p.placeholder = "Tu contraseña"; p.type = "password"; p.autocomplete = "current-password"; p.setAttribute("aria-label", "Contraseña");
    const show = el("label", "display:flex;gap:8px;align-items:center;font-size:14px;margin:-4px 0 14px;cursor:pointer"); const cb = el("input"); cb.type = "checkbox"; cb.onchange = () => { p.type = cb.checked ? "text" : "password"; }; show.append(cb, document.createTextNode("Mostrar contraseña"));
    // Recordar contraseña en este dispositivo (opcional)
    const KS = "ba_cred";
    const ldC = () => { try { const o = JSON.parse(localStorage.getItem(KS) || "null"); return o && o.u ? { u: o.u, p: o.p ? decodeURIComponent(escape(atob(o.p))) : "" } : null; } catch (e) { return null; } };
    const svC = (usr, pw) => { try { localStorage.setItem(KS, JSON.stringify({ u: usr, p: btoa(unescape(encodeURIComponent(pw))) })); } catch (e) {} };
    const clC = () => { try { localStorage.removeItem(KS); } catch (e) {} };
    const rem = el("label", "display:flex;gap:8px;align-items:center;font-size:14px;margin:-4px 0 14px;cursor:pointer"); const rcb = el("input"); rcb.type = "checkbox";
    rem.append(rcb, document.createTextNode("Recordar mi contraseña en este dispositivo"));
    const rnote = mk("p", "margin:-8px 0 14px;font-size:12px;color:#9fb2d3", "Úsalo solo en tu propio equipo o celular.", "lg-m");
    const saved = ldC(); if (saved) { u.value = saved.u; p.value = saved.p; rcb.checked = !!saved.p; }
    const b = el("button", BTN, "Ingresar"); b.type = "submit";
    const f = el("form"); f.append(lab("Usuario"), u, lab("Contraseña"), p, show, rem, rnote, err, b);
    f.onsubmit = async ev => {
      ev.preventDefault(); err.textContent = "";
      if (!u.value.trim() || !p.value) { err.textContent = "Escribe usuario y contraseña."; return; }
      b.disabled = true; b.textContent = "Ingresando…";
      try {
        await auth.signInWithEmailAndPassword(await resolveEmail(u.value), p.value);
        if (rcb.checked) svC(u.value.trim(), p.value); else { const o = ldC(); if (o) svC(o.u, ""); else svC(u.value.trim(), ""); }
        try { if (rcb.checked && window.PasswordCredential && navigator.credentials) navigator.credentials.store(new PasswordCredential({ id: u.value.trim(), password: p.value, name: u.value.trim() })); } catch (e2) {}
      }
      catch (e) { err.textContent = loginErr(e); if (e && (e.code === "auth/wrong-password" || e.code === "auth/invalid-credential")) clC(); b.disabled = false; b.textContent = "Ingresar"; }
    };
    c.append(brand(), el("h1", OPEN + "font-size:26px;margin:0 0 4px;font-weight:800", "Ingresa a tu cuenta"), mk("p", "margin:0 0 18px;color:#9fb2d3;font-size:14px", "Usa el usuario y la contraseña que te dio tu administrador.", "lg-m"), f, mk("p", "margin:16px 0 0;text-align:center;color:#9fb2d3;font-size:13px", "¿No puedes entrar? Comunícate con tu administrador.", "lg-m"), mk("p", "margin:14px 0 0;text-align:center;color:#7f93b8;font-size:12px", "© 2026 Pablo Andres Mendoza Calle · Todos los derechos reservados", "lg-m"));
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
    c.append(brand(), el("h1", OPEN + "font-size:22px;margin:0 0 8px", "Sin acceso"), el("p", "margin:0 0 16px;color:#9fb2d3", text), b); box(c);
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

/* HOLOVA — version « cinéma ». Mêmes textes ; une scène 3D épinglée à l'ouverture, des chapitres qui s'ouvrent
   au défilement, des titres qui s'allument mot à mot, un rideau entre les pages. Tout est piloté par le défilement natif. */
(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOB = matchMedia('(max-width: 760px)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const eo = t => 1 - Math.pow(1 - t, 3);
let vw = innerWidth, vh = innerHeight;

/* ---------- Rideau entre les pages ---------- */
const cur = document.createElement('div'); cur.className = 'cx-cur'; document.body.append(cur);
let came = false; try { came = sessionStorage.getItem('cx-nav') === '1'; sessionStorage.removeItem('cx-nav'); } catch (e) {}
if (came && !RM) { cur.style.transform = 'translateY(0)'; requestAnimationFrame(() => requestAnimationFrame(() => { cur.style.transform = ''; cur.classList.add('out'); })); }
addEventListener('pageshow', ev => { if (ev.persisted) { cur.className = 'cx-cur'; } });
document.addEventListener('click', ev => {
  const a = ev.target.closest('a[href]');
  if (RM || !a || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || a.target) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || u.href === location.href) return;
  ev.preventDefault(); ev.stopPropagation();
  document.body.classList.remove('menu-open');
  try { sessionStorage.setItem('cx-nav', '1'); } catch (e) {}
  cur.className = 'cx-cur'; void cur.offsetWidth; cur.classList.add('in');
  setTimeout(() => { location.href = u.href; }, 560);
}, true);

/* ---------- Curseur ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !RM) {
  const c = document.createElement('div'); c.className = 'cx-cursor'; document.body.append(c);
  let mx = -100, my = -100, x = -100, y = -100;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; c.classList.toggle('big', !!e.target.closest('a,button,label,.jxf,.stp li')); }, { passive: true });
  (function f() { x += (mx - x) * .2; y += (my - y) * .2; c.style.transform = `translate3d(${x}px,${y}px,0)`; requestAnimationFrame(f); })();
}

/* ---------- Ouverture épinglée et scène 3D ---------- */
const hx = $('.hx');
let pin = null, scene = null;
if (hx) {
  pin = document.createElement('div'); pin.className = 'cx-pin'; hx.before(pin); pin.append(hx);
  const cv = document.createElement('canvas'); cv.id = 'cx3d'; hx.prepend(cv);
  const vig = document.createElement('div'); vig.className = 'cx-vig'; cv.after(vig);
  const st = document.createElement('div'); st.className = 'cx-step'; st.innerHTML = '<span>HOLOVA</span><b></b>'; hx.append(st);
  scene = makeScene(cv);
  // sur téléphone, le texte ne partage pas l'écran avec la scène : il vient juste après elle, dans le flux,
  // et la scène garde sa taille jusqu'au bout
  if (MOB) { const b = $('.hx-b', hx); if (b) { const w = document.createElement('div'); w.className = 'cx-after'; pin.after(w); w.append(b); } }
}

function makeScene(cv) {
  /* Une idée par temps. Cinq couches de domaine, de haut en bas : espace, air, terre, mer, sous la mer.
     1. Chaque couche se pose avec ses propres systèmes, seuls, sans lien : des systèmes hétérogènes, isolés.
     2. HOLOVA apparaît sur un nœud dans chaque couche, et les nœuds se relient entre eux : un maillage, pas un centre.
        Dans l'espace, pas de nœud : les satellites relaient. */
  const x = cv.getContext('2d');
  const G = JSON.parse($('#cx-glyphs').textContent), IM = {};
  for (const k in G) {
    const im = new Image();
    im.onload = () => { IM[k] = [256, 160, 112, 80, 56].map(n => { const c = document.createElement('canvas'); c.width = c.height = n;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, n, n); return c; }); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(G[k]);
  }
  const pick = (k, px) => { const m = IM[k]; if (!m) return null; for (let i = m.length - 1; i >= 0; i--) if (m[i].width >= px) return m[i]; return m[0]; };
  const MARK = new Path2D('M0 0H50L28.47 62H21.53ZM57.53 38H64.47L86 100H36Z');
  const ORDER = ['spc', 'air', 'ter', 'mer', 'sub'], LAY = { spc: -2, air: -1, ter: 0, mer: 1, sub: 2 };
  const PW = 1.0, PD = .48;
  // par couche : ses systèmes (un seul type, en petit groupe) et son nœud HOLOVA
  const L = {
    spc: { k: 'sat', g: [[-.55, -.05], [.55, .05]], node: null },
    air: { k: 'air', g: [[-.78, -.1], [-.62, .14], [-.46, -.12]], node: [.35, -.05] },
    ter: { k: 'ter', g: [[.5, -.14], [.68, .12], [.86, -.12]], node: [-.5, .05] },
    mer: { k: 'mer', g: [[-.82, .08], [-.64, -.12], [-.46, .1]], node: [.45, .02] },
    sub: { k: 'ssm', g: [[.55, .1], [.76, -.1]], node: [-.3, 0] } };
  let rnd = 9; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const units = [], nodes = {};
  ORDER.forEach((l, li) => {
    L[l].g.forEach(([a, b]) => {
      const th = R() * 6.283, ph = Math.acos(2 * R() - 1), d = 1.4 + R() * 1.6;
      units.push({ k: L[l].k, l, li, x: a, z: b, sx: Math.sin(ph) * Math.cos(th) * d, sy: Math.cos(ph) * d * .7, sz: Math.sin(ph) * Math.sin(th) * d, ph: R() * 6.283 });
    });
    if (L[l].node) nodes[l] = { l, x: L[l].node[0], z: L[l].node[1] };
  });
  const sats = units.filter(u => u.l === 'spc');
  // liens : chaque groupe vers le nœud de sa couche ; nœuds voisins entre eux ; deux liens croisés ; satellites vers l'air et la mer
  const links = [];
  ORDER.forEach(l => { if (nodes[l]) links.push({ a: { x: L[l].g[1][0], z: L[l].g[1][1], l }, b: nodes[l], kind: 'g' }); });
  [['air', 'ter'], ['ter', 'mer'], ['mer', 'sub']].forEach(([a, b]) => links.push({ a: nodes[a], b: nodes[b], kind: 'n' }));
  links.push({ a: nodes.air, b: nodes.mer, kind: 'n' }, { a: nodes.ter, b: nodes.sub, kind: 'n' });
  links.push({ a: sats[0], b: nodes.ter, kind: 's' }, { a: sats[1], b: nodes.air, kind: 's' });
  // HOLOVA au cœur, sur la couche terre : relié à chaque nœud, qui portent aussi le logiciel
  const core = { l: 'ter', x: 0, z: 0 };
  ['air', 'ter', 'mer', 'sub'].forEach(l => links.push({ a: core, b: nodes[l], kind: 'c' }));
  links.forEach((e, i) => { e.ph = i * .37 % 1; });

  // la toile suit la vraie densité de l'écran (jusqu'à 3 sur iPhone) : traits et signes nets
  let W = 0, H = 0, D = 1;
  const size = () => { D = Math.min(devicePixelRatio || 1, 3); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); };
  size();
  let cam;
  const P3 = (X, Y, Z) => {
    const a = X * cam.cy - Z * cam.sy; let z = X * cam.sy + Z * cam.cy;
    const b = Y * cam.cp - z * cam.sp; z = Y * cam.sp + z * cam.cp + cam.d;
    return z < .2 ? null : [cam.cx + a / z * cam.f, cam.cy0 + b / z * cam.f, z];
  };
  const U = () => Math.min(W, H) * (MOB ? 1 : .75);
  const sprite = (k, q, s, a) => {
    const px = U() * (MOB ? .24 : .19) * s / q[2], im = pick(k, px * D); if (!im) return;
    // position calée sur la grille de pixels de l'écran : pas de flou d'interpolation
    const sx = Math.round((q[0] - px / 2) * D) / D, sy = Math.round((q[1] - px / 2) * D) / D;
    x.globalAlpha = a; x.drawImage(im, sx, sy, px, px); x.globalAlpha = 1;
  };

  // sur téléphone, la scène finit dans l'espace libre entre l'en-tête et le texte, quelle que soit la hauteur de l'écran
  const api = { room: 0, top: 68 };
  function draw(p, t) {
    if (Math.abs(cv.clientWidth - W) > 1 || Math.abs(cv.clientHeight - H) > 160) size();
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
    // les temps s'enchaînent sans palier : il se passe toujours quelque chose quand on fait défiler
    const spr = sm(.05, .36, p), nv = sm(.36, .46, p), lk = sm(.42, .6, p), sh = MOB ? sm(.56, 1, p) : sm(.6, .92, p);
    const sp = .05 + .36 * spr, LY = l => LAY[l] * sp;
    const yaw = -.28 + p * .36, pit = .42;   // la scène ne bouge qu'avec le défilement
    const f0 = MOB ? W * 1.55 : Math.min(W, H) * 1.5, c0 = H * (MOB ? .5 : .5);
    cam = { cy: Math.cos(yaw), sy: Math.sin(yaw), cp: Math.cos(pit), sp: Math.sin(pit), d: 4.2, f: f0, cx: W / 2, cy0: c0 };
    if (!MOB) { cam.f = f0 * (1 - .12 * sh); cam.cx = W * (.5 + .24 * sh); }
    else cam.cy0 = H * (.5 - .17 * sh);   // téléphone : la scène monte d'un cran, le texte vient en dessous, sans rétrécir
    // couches : elles arrivent l'une après l'autre, chacune avec son signe de domaine au bord
    for (let li = ORDER.length - 1; li >= 0; li--) {
      const l = ORDER[li], a = sm(.05 + li * .05, .18 + li * .05, p); if (a <= 0) continue;
      const Y = LY(l), c = [[-PW, -PD], [PW, -PD], [PW, PD], [-PW, PD]].map(([u, v]) => P3(u, Y, v));
      if (c.some(v => !v)) continue;
      x.beginPath(); c.forEach((v, i) => i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])); x.closePath();
      x.fillStyle = `rgba(201,208,213,${.04 * a})`; x.fill();
      x.strokeStyle = `rgba(201,208,213,${.26 * a})`; x.lineWidth = 1; x.stroke();
      const q = P3(-PW - .16, Y, 0); q && sprite(L[l].k === 'sat' ? 'sat' : l === 'sub' ? 'ssm' : L[l].k, q, .7, .5 * a);
    }
    // les liens, une fois les nœuds HOLOVA posés
    if (lk > 0) for (const e of links) {
      const A = P3(e.a.x, LY(e.a.l) - (e.kind === 's' ? .03 : 0), e.a.z), B = P3(e.b.x, LY(e.b.l), e.b.z); if (!A || !B) continue;
      const k = eo(lk);
      const fog = cl(1.6 - (A[2] + B[2]) / 2 / 3.2);
      x.lineWidth = e.kind === 'n' ? 1.4 : 1; x.strokeStyle = `rgba(201,208,213,${(e.kind === 'n' ? .75 : e.kind === 'c' ? .38 : .35) * (.55 + .45 * fog)})`;
      if (e.kind !== 'n' && e.kind !== 'c') x.setLineDash([3, 5]);
      x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k); x.stroke(); x.setLineDash([]);
      if (lk >= 1 && !RM) {
        const u = (t / (e.kind === 'n' ? 1900 : 2800) + e.ph) % 1, w = e.kind !== 's' && e.kind !== 'g' && (e.ph > .5) ? 1 - u : u;
          // l'échange : un point et une courte traîne qui s'efface derrière lui
        const dw = (e.kind === 'n' ? .05 : .035) * (w === u ? 1 : -1);
        for (let j = 3; j >= 0; j--) { const ww = w - dw * j; if (ww < 0 || ww > 1) continue;
          x.fillStyle = `rgba(242,244,245,${j ? .22 * (4 - j) / 3 : 1})`; x.beginPath();
          x.arc(A[0] + (B[0] - A[0]) * ww, A[1] + (B[1] - A[1]) * ww, j ? 1.7 : 2.3, 0, 6.283); x.fill(); }
      }
    }
    // systèmes : chacun arrive avec sa couche
    const list = [];
    for (const u of units) {
      const e = eo(sm(.03 + u.li * .05, .2 + u.li * .05, p));
      const ty = LY(u.l) - .02;
      const q = P3(u.sx + (u.x - u.sx) * e, u.sy + (ty - u.sy) * e, u.sz + (u.z - u.sz) * e);
      q && list.push([u, q, .35 + .65 * e]);
    }
    list.sort((a, b) => b[1][2] - a[1][2]);
    for (const [u, q, a] of list) sprite(u.k, q, u.k === 'sat' ? 1.05 : .95, a);
    // un nœud HOLOVA par couche : un carré graphite portant la signature
    if (nv > 0) for (const l of ORDER) {
      const n = nodes[l]; if (!n) continue; const q = P3(n.x, LY(l), n.z); if (!q) continue;
      const z = U() * .13 / q[2] * (.7 + .3 * nv);
      x.globalAlpha = nv; x.fillStyle = '#0E1114'; x.strokeStyle = 'rgba(242,244,245,.85)'; x.lineWidth = 1.2;
      x.beginPath(); x.rect(q[0] - z / 2, q[1] - z / 2, z, z); x.fill(); x.stroke();
      const s = z * .55 / 100; x.save(); x.translate(q[0] - 43 * s, q[1] - 50 * s); x.scale(s, s); x.fillStyle = '#F2F4F5'; x.fill(MARK); x.restore();
      x.globalAlpha = 1;
    }
    // le cœur : la signature HOLOVA en grand, avec un anneau sur la couche terre
    const cv0 = sm(.32, .46, p), pc = P3(0, LY('ter'), 0);
    if (cv0 > 0 && pc) {
      const ring = r => { x.beginPath(); for (let i = 0; i <= 48; i++) { const q = P3(Math.cos(i / 48 * 6.283) * r, LY('ter'), Math.sin(i / 48 * 6.283) * r); q && (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); } };
      // un disque graphite sous la signature : les liens passent dessous, le cœur reste net
      ring(.2); x.fillStyle = `rgba(11,14,17,${.92 * cv0})`; x.fill(); x.strokeStyle = `rgba(242,244,245,${.5 * cv0})`; x.lineWidth = 1; x.stroke();
      // une onde lente part du cœur vers les nœuds
      if (!RM && lk >= 1) { const w = (t / 3600) % 1; ring(.2 + w * .55); x.strokeStyle = `rgba(242,244,245,${.22 * (1 - w)})`; x.stroke(); }
      const z = U() * .2 / pc[2] * (.8 + .2 * cv0), s = z / 100;
      x.save(); x.globalAlpha = cv0; x.translate(pc[0] - 43 * s, pc[1] - 62 * s); x.scale(s, s); x.fillStyle = '#F2F4F5'; x.fill(MARK); x.restore(); x.globalAlpha = 1;
    }
  }
  api.draw = draw; return api;
}

/* ---------- Moteur de défilement : une lecture, puis une écriture, par image ---------- */
const secs = $$('main > .s, main > section.s');
const titles = $$('.tt').filter(t => !t.closest('.po'));
titles.forEach(t => t._w = $$('.w > span', t));
const opens = $$('.po-in');
const figs = $$('.jxf, .stp, .ext, .cmdf, .lic');
const sig = $('.sig'), hb = $('.hx-b'), step = $('.cx-step');
let vis = !!pin, dirty = true, ps = -1, hxh = hx ? hx.offsetHeight : 0;
if (pin && 'IntersectionObserver' in window) new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(pin);
addEventListener('scroll', () => { dirty = true; }, { passive: true });
addEventListener('resize', () => { vw = innerWidth; vh = innerHeight; hxh = hx ? hx.offsetHeight : 0; dirty = true; });

function frame(t) {
  if (dirty || vis) {
    // lecture
    const pr = pin ? pin.getBoundingClientRect() : null;
    const sr = dirty ? secs.map(s => s.getBoundingClientRect().top) : null;
    const tr = dirty ? titles.map(s => s.getBoundingClientRect().top) : null;
    const orr = dirty ? opens.map(s => s.getBoundingClientRect()) : null;
    const fr = dirty ? figs.map(s => s.getBoundingClientRect()) : null;
    // écriture
    if (pr) {
      // la hauteur de la scène épinglée, et non celle de la fenêtre, qui change avec la barre d'adresse sur téléphone
      const target = RM ? 1 : cl(-pr.top / (pr.height - hxh));
      // la scène suit le défilement avec un léger amorti : pas de saut quand le défilement arrive par à-coups
      const moving = ps < 0 || Math.abs(target - ps) > .0004;
      ps = ps < 0 || RM ? target : ps + (target - ps) * .16;
      const p = ps;
      if (vis && scene) scene.draw(p, RM ? 0 : t);
      if (dirty || moving) {
        sig.style.setProperty('--ss', (1 - sm(0, .5, p) * .5).toFixed(4));
        sig.style.setProperty('--so', (1 - sm(.06, .34, p)).toFixed(4));
        if (!MOB) hb.style.setProperty('--bo', sm(.62, .9, p).toFixed(4));
        if (step) step.style.setProperty('--pp', p.toFixed(4));
      }
    }
    if (dirty && !RM) {
      secs.forEach((s, i) => {
        const e = eo(cl(1 - sr[i] / vh)), k = 1 - e;
        // un simple zoom composé par la carte graphique : aucune image à repeindre pendant le défilement
        s.style.setProperty('--sc', (1 - k * .05).toFixed(4));
        s.style.setProperty('--wy', (k * 60).toFixed(1) + 'px');
      });
      titles.forEach((tt, i) => {
        const q = cl((vh * .9 - tr[i]) / (vh * .5)), n = tt._w.length;
        tt._w.forEach((w, j) => w.style.setProperty('--o', (.14 + .86 * cl(q * (n + 1.5) - j)).toFixed(3)));
      });
      opens.forEach((o, i) => {
        const q = cl(-orr[i].top / (orr[i].height || 1));
        o.style.setProperty('--ps', (1 - q * .08).toFixed(4)); o.style.setProperty('--po', (1 - q * .9).toFixed(4));
      });
      figs.forEach((f, i) => f.style.setProperty('--py', (((fr[i].top + fr[i].height / 2) - vh / 2) / vh * -24).toFixed(1) + 'px'));
    }
    dirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();

/* HOLOVA — page d'accueil : séquence d'ouverture, repères de lecture, schémas animés. */
{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const seen = (el, fn, threshold = .3, once = true) => {
  if (!('IntersectionObserver' in window)) return fn(true);
  const io = new IntersectionObserver(es => es.forEach(en => { fn(en.isIntersecting); if (once && en.isIntersecting) io.disconnect(); }), { threshold });
  io.observe(el);
};
const wait = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));

/* Menu */
const burger = $('.burger');
const setMenu = open => { document.body.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', String(open)); };
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
addEventListener('keydown', ev => { if (ev.key === 'Escape') setMenu(false); });
$$('.nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* Progression de lecture et section en cours dans l'en-tête */
const hd = $('.hd'), wn = $('.wn'), wt = $('.wt');
const onScroll = () => { const m = document.documentElement.scrollHeight - innerHeight; hd.style.setProperty('--p', m > 0 ? (scrollY / m).toFixed(4) : 0); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const secIO = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  const s = en.target; if (wn.textContent === s.dataset.sec) return;
  wt.style.opacity = 0;
  setTimeout(() => { wn.textContent = s.dataset.sec; wt.textContent = s.dataset.name; wt.style.opacity = 1; }, RM ? 0 : 180);
}), { rootMargin: '-45% 0px -50% 0px' });
$$('[data-sec]').forEach(s => secIO.observe(s));

/* Ouverture : signature, puis groupes dispersés qui s'organisent en dispositif */
/* Ouverture de marque : la première vue de l'accueil, une fois par visite (le dessin est fait dans un canevas) */
(function(){var sp=document.querySelector('.splash');if(!sp)return;if(document.documentElement.classList.contains('nosplash')){sp.remove();var h0=document.querySelector('.hd');if(h0)h0.classList.remove('hide');return}try{sessionStorage.setItem('hv-intro','1')}catch(e){}var HD=document.querySelector('.hd'),running=false;var CU=sp.querySelector('.sp-cue');if(CU)CU.addEventListener('click',function(e){e.preventDefault();scrollTo({top:sp.offsetHeight,behavior:'smooth'})});
var c=document.getElementById('spc'),x=c.getContext('2d'),IN=sp.querySelector('.sp-in'),ME=sp.querySelector('.sp-mark');
var DPR=1,HC=null,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,R=1.44,W=0,H=0,BG=[],P=[],T0=0,st=0,on=true,mx=0,my=0,last=0,CLIP=null,HX=null;
var MV=new Path2D('M0 0H50L28.47 62H21.53Z'),MA=new Path2D('M57.53 38H64.47L86 100H36Z');
function rnd(a,b){return a+Math.random()*(b-a)}function sm(v){v=v<0?0:v>1?1:v;return v*v*(3-2*v)}function eq(v){v=v<0?0:v>1?1:v;return v<.5?8*v*v*v*v:1-Math.pow(-2*v+2,4)/2}function L(a,b,v){return a+(b-a)*v}
function build(){var a=ME.getBoundingClientRect(),b=sp.getBoundingClientRect(),k=a.height/100,ox=a.left-b.left,oy=a.top-b.top;
var hc=x.createRadialGradient(ox+43*k,oy+50*k,0,ox+43*k,oy+50*k,190*k);hc.addColorStop(0,'rgba(201,208,213,.09)');hc.addColorStop(.45,'rgba(201,208,213,.035)');hc.addColorStop(1,'rgba(201,208,213,0)');HX=hc;HC=null;CLIP=new Path2D();var m=new DOMMatrix().translate(ox,oy).scale(k);CLIP.addPath(MV,m);CLIP.addPath(MA,m);
var n=W<700?20:32,TG=[{x:ox+25*k,y:oy+24*k,th:Math.PI,s:50*k},{x:ox+61*k,y:oy+76*k,th:0,s:50*k}];P=[];
for(var i=0;i<n;i++){var g=TG[i%2],q={tx:g.x,ty:g.y,thT:g.th,sT:g.s};
var ang=rnd(0,6.283),rad=rnd(.22,.48)*Math.min(W,H)*(W<700?1.15:1.5);q.x0=W/2+Math.cos(ang)*rad*(W/H>1?1.35:1);q.y0=H/2+Math.sin(ang)*rad*.9;
q.vx=rnd(-9,9);q.vy=rnd(-7,4);q.ax=rnd(10,34);q.f=rnd(.35,.8);q.p=rnd(0,6.3);q.s=Math.pow(Math.random(),1.3)*26+7;q.th0=rnd(0,6.283);q.w=rnd(-.5,.5);
q.g=Math.round(rnd(70,185));q.o=Math.random()<.4;q.al=rnd(.45,.85);q.in=500+i*45+rnd(0,250);
var bt=q.th0+q.w*2.9;q.thT+=Math.round((bt-q.thT)/6.2832)*6.2832;q.d=Math.hypot(q.x0-q.tx,q.y0-q.ty);P.push(q)}
P.sort(function(a,b){return b.d-a.d});P.forEach(function(q,i){q.tD=2950+i/n*950;q.dur=rnd(1650,2000);var mxp=(q.x0+q.tx)/2,myp=(q.y0+q.ty)/2,dx=q.tx-q.x0,dy=q.ty-q.y0,bend=rnd(-.35,.35);q.cx=mxp-dy*bend;q.cy=myp+dx*bend})}
function rs(){var nw=sp.clientWidth,nh=sp.clientHeight;if(W&&nw===W&&Math.abs(nh-H)<160)return;var d=Math.min(devicePixelRatio||1,1.75);DPR=d;W=nw;H=nh;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
var nb=Math.min(60,Math.round(W*H/22000));BG=[];for(var i=0;i<nb;i++){var z=Math.random();BG.push({x:Math.random()*W,y:Math.random()*H,s:2+z*3,z:z,u:Math.random()<.5,vx:(Math.random()-.5)*3,vy:-(1+z*3),a:.35+Math.random()*.45,ph:Math.random()*6.3})}
if(st<2)build()}
function tri(px,py,s,th){var h=s*R;x.save();x.translate(px,py);x.rotate(th);x.beginPath();x.moveTo(0,-2*h/3);x.lineTo(s/2,h/3);x.lineTo(-s/2,h/3);x.closePath();x.restore()}
function bg(t){for(var i=0;i<BG.length;i++){var p=BG[i],s=p.s,h=s*R,ox=p.x+mx*p.z*12,oy=p.y+my*p.z*12;x.globalAlpha=p.a*(.6+.4*Math.sin(t/1600+p.ph));x.fillStyle=p.z>.7?'#363E45':'#252B30';x.beginPath();if(p.u){x.moveTo(ox-s/2,oy-h/3);x.lineTo(ox+s/2,oy-h/3);x.lineTo(ox,oy+2*h/3)}else{x.moveTo(ox-s/2,oy+h/3);x.lineTo(ox+s/2,oy+h/3);x.lineTo(ox,oy-2*h/3)}x.fill()}}
function logo(t){var fade=1-sm((t-5200)/950);if(fade<=0)return;var cC=sm((t-2350)/650);
for(var i=0;i<P.length;i++){var q=P[i],S=t/1000,amp=1-cC*.7,wx=q.x0+q.vx*S+amp*q.ax*Math.sin(q.f*S+q.p),wy=q.y0+q.vy*S+amp*q.ax*Math.cos(q.f*S*.8+q.p),e=eq((t-q.tD)/q.dur),u=1-e,
px=u*u*wx+2*u*e*q.cx+e*e*q.tx,py=u*u*wy+2*u*e*q.cy+e*e*q.ty,th=q.th0+q.w*S;th=L(th,q.thT,cC);var s=L(q.s,q.sT,e),gr=L(q.g,150,cC);gr=L(gr,242,e);
var col='rgb('+(gr|0)+','+((gr+3)|0)+','+((gr+5)|0)+')',al=sm((t-q.in)/1000)*fade*L(q.al,1,Math.max(cC*.5,e))*(1-.55*sm((e-.6)/.4));
var cl=false;tri(px,py,s,th);
if(q.o&&cC<1){x.globalAlpha=al;x.strokeStyle=col;x.lineWidth=1;x.stroke();x.globalAlpha=al*cC;x.fillStyle=col;x.fill()}else{x.globalAlpha=al;x.fillStyle=col;x.fill()}if(cl)x.restore()}}
function halo(t){var a=sm((t-4000)/1800)*(.9+.1*Math.sin(t/2200));if(a<=0||!HX)return;if(!HC){HC=document.createElement('canvas');HC.width=Math.ceil(W*DPR);HC.height=Math.ceil(H*DPR);var hx=HC.getContext('2d');hx.setTransform(DPR,0,0,DPR,0,0);hx.fillStyle=HX;hx.fillRect(0,0,W,H)}x.globalAlpha=a;x.drawImage(HC,0,0,W,H)}
function frame(now){if(!T0)T0=now;var t=now-T0,dt=Math.min(.05,(now-last)/1000||0);last=now;
if(on){for(var i=0;i<BG.length;i++){var p=BG[i];p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10}
x.clearRect(0,0,W,H);x.globalAlpha=sm(t/1000);bg(t);halo(t);if(t<6200)logo(t)}ME.style.opacity=sm((t-4350)/1450).toFixed(3);
if(t>5150&&st<2){st=2;IN.classList.add('mk','show')}if(on||st<2)requestAnimationFrame(frame);else running=false}
function sc(){var p=Math.min(1,scrollY/(H||1));sp.style.setProperty('--p',p.toFixed(3));on=p<1;if(HD)HD.classList.toggle('hide',p<.8);if(on&&!running&&!rm){running=true;requestAnimationFrame(frame)}}
addEventListener('resize',rs);addEventListener('scroll',sc,{passive:true});addEventListener('pointermove',function(e){mx=e.clientX/W-.5;my=e.clientY/H-.5},{passive:true});
rs();running=!rm;sc();if(rm){st=2;ME.style.opacity=1;IN.classList.add('mk','show');x.clearRect(0,0,W,H);bg(0)}else requestAnimationFrame(frame)})();

/* Les animations en boucle s'arrêtent hors de l'écran : moins de calcul, aucun à-coup */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    const s = en.target;
    if (s.pauseAnimations) en.isIntersecting ? s.unpauseAnimations() : s.pauseAnimations();
    const f = s.closest('.cmdf'); if (f) f.classList.toggle('off', !en.isIntersecting);
  }));
  $$('svg').filter(s => s.querySelector('animateMotion') || s.closest('.cmdf')).forEach(s => io.observe(s));
}

const hx = $('.hx');
const heroSeen = new Promise(r => hx ? seen(hx, v => v && r(), .35) : r());
if (hx) (async () => {
  await heroSeen; await wait(120); hx.classList.add('ready');
  const forms = $$('.form', hx);
  await wait(500); forms.forEach(f => f.classList.add('go'));
  if (!RM) forms.forEach(f => $$('animateMotion', f).forEach((a, i) => setTimeout(() => { try { a.beginElement(); } catch (x) {} }, i * 120)));
  await wait(3000); forms.forEach(f => f.classList.add('org'));
  await wait(1100); forms.forEach(f => f.classList.add('idle'));
})();

/* Titres : apparition mot par mot */
$$('.tt').forEach(t => seen(t, v => v && t.classList.add('in'), .4));

/* Schéma 1 : les systèmes séparés, puis reliés par HOLOVA ; un toucher rejoue la scène */
$$('.jxf').forEach(fig => {
  const pulses = () => setTimeout(() => $$('.jx', fig).filter(x => x.getBoundingClientRect().width).flatMap(x => $$('animateMotion', x)).forEach((a, i) => setTimeout(() => { try { a.beginElement(); } catch (x) {} }, i * 30)), 400);
  const play = () => { fig.dataset.state = 'sep'; setTimeout(() => { fig.dataset.state = 'co'; if (!RM) pulses(); }, RM ? 0 : 600); };
  fig.addEventListener('click', play);
  seen(fig, v => v && play(), .08);
});

/* Schéma 2 : les quatre étapes. Sur grand écran, elles s'allument l'une après l'autre ;
   sur téléphone, chacune s'anime d'elle-même en arrivant à l'écran. Un toucher la rejoue. */
$$('.stp').forEach(fig => {
  const li = $$('li', fig); let i = 0, t = null;
  const run = x => { x.classList.remove('on'); void x.offsetWidth; x.classList.add('on'); if (!RM) $$('animateMotion', x).forEach(a => { try { a.beginElement(); } catch (e) {} }); };
  const show = k => { i = k; fig.style.setProperty('--s', k); li.forEach((x, j) => j === k ? run(x) : x.classList.remove('on')); };
  if (RM) { li.forEach(x => x.classList.add('on')); return; }
  if (matchMedia('(max-width: 1000px)').matches) {
    li.forEach(x => { seen(x, v => v && run(x), .5); x.addEventListener('click', () => run(x)); });
    return;
  }
  li.forEach((x, k) => x.addEventListener('click', () => { clearInterval(t); show(k); }));
  seen(fig, v => { clearInterval(t); if (v) { show(i); t = setInterval(() => show((i + 1) % li.length), 2800); } }, .15, false);
});

/* Catalogue : les cadres se tracent */
$$('.cat').forEach(c => seen(c, v => v && c.classList.add('in'), .3));

/* Schéma 3 (accueil) : l'architecture s'étend par vagues */
$$('.ext').forEach(fig => {
  const items = $$('.it, .xa, .xl2', fig);
  const wave = w => items.forEach(it => { if (+it.dataset.w <= w) it.classList.add('on'); });
  if (RM) return wave(9);
  seen(fig, async v => { if (!v) return; for (let w = 0; w <= 4; w++) { wave(w); await wait(w ? 750 : 400); } }, .35);
});

/* Plateforme : schéma central qui se construit, puis les échanges circulent */
$$('.cmdf').forEach(fig => {
  if (RM) return fig.classList.add('in');
  seen(fig, v => { if (!v) return; fig.classList.add('in');
    setTimeout(() => $$('.cmd', fig).filter(x => x.getBoundingClientRect().width).flatMap(x => $$('animateMotion', x)).forEach((a, i) => setTimeout(() => { try { a.beginElement(); } catch (x) {} }, i * 50)), 1500); }, .3);
});

/* Révélations simples : suites numérotées, familles, licence, principes */
$$('.seq, .fas, .lic, .pri, .ofl').forEach(x => RM ? x.classList.add('in') : seen(x, v => v && x.classList.add('in'), .2));
$$('.po .tt').forEach(t => t.classList.add('in'));

/* Passage d'une page à l'autre : le contenu s'efface, la page suivante apparaît */
if (!RM) {
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));
  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[href]');
    if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || a.target) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.protocol === 'mailto:' || (u.pathname === location.pathname && u.hash)) return;
    if (u.href === location.href) return;
    ev.preventDefault(); document.body.classList.add('leaving');
    setTimeout(() => { location.href = u.href; }, 260);
  });
}

/* Formulaire de contact */
const form = $('#contact-form');
if (form) {
  const cfg = JSON.parse(form.dataset.cfg), t0 = Date.now();
  const err = $('.ferr', form), ok = $('.fok', form), btn = $('button[type=submit]', form);
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    err.hidden = true;
    let bad = null;
    $$('[required]', form).forEach(f => {
      const v = f.type === 'checkbox' ? f.checked : f.value.trim();
      const inv = !v || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim()));
      f.setAttribute('aria-invalid', String(inv)); if (inv && !bad) bad = f;
    });
    if (bad) { err.textContent = cfg.erreur; err.hidden = false; bad.focus(); return; }
    if ($('#f-site').value || Date.now() - t0 < 2500) { ok.hidden = false; form.reset(); return; } // anti-spam : envoi ignoré
    const d = Object.fromEntries(new FormData(form)); delete d.site_web;
    if (cfg.endpoint) {
      btn.disabled = true;
      try {
        const r = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) });
        if (!r.ok) throw new Error(r.status);
        ok.classList.remove('mail'); ok.hidden = false; form.reset();
      } catch (x) { err.textContent = cfg.email; err.hidden = false; }
      finally { btn.disabled = false; }
    } else {
      const body = `${d.nom}\n${d.organisation}\n${d.fonction}\n${d.email}\n\n${d.message}`;
      location.href = `mailto:${cfg.email}?subject=${encodeURIComponent(d.objet)}&body=${encodeURIComponent(body)}`;
      ok.classList.add('mail'); ok.hidden = false;
    }
  });
}
}

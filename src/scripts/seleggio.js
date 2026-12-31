// Motor de animación de Seleggio: cuerdas, dibujos y escenas del scroll
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);
const start = () => {
/* ============================================================
   CONFIGURACIÓN CENTRAL — todo lo ajustable del prototipo
   ============================================================ */
const CONFIG = {
  scroll: { desk: 1200, mob: 900 },          // altura total de la intro en vh
  mode: 'fluido',                             // 'fluido' (inercia, elegido) · 'escenas' (completa cada escena al soltar)
  scrub: 1.3,                                 // suavizado del scrub (segundos) en modo escenas
  fluid: { scrub: .4, duration: 1.6, touchLerp: .06 }, // modo fluido: duración de la inercia (s)
  snap: { on: true, min: .5, max: 1.6, delay: .12 }, // al soltar, completa la escena hasta su reposo
  scenes: {                                   // duración relativa de cada escena
    hero: .3, gallery: 1.2, center: .2, header: 1.1, wedding: 1,
    violin: 1.6, bass: 1.6, piano: 1.9, staff: 1.9, religious: 2.4, civil: 2.2, cocktail: 2.2, segovia: 2.8, next: 1.2
  },
  strings: {                                  // gap en unidades = 1% del lado menor
    violin: { gap: 2.4, w: [1.8, 1.4, 1.1, .8], vib: .9, f: 15 },
    bass:   { gap: 7,   w: [5, 4, 3.2, 2.4],   vib: 2.4, f: 6 },
    piano:  { gap: 3.4, w: [3.4, 1.1],         vib: .7, f: 11 },
    staff:  { gap: 2.6, gapMob: 2.9, w: 1.2 },
    thread: { x: 20, gap: 5, w: 1, o: .55 }
  },
  music: { at: .38, length: .5 },             // la partitura se escribe con el scroll: inicio y recorrido (fracción de la escena)
  center: { desk: [.66, .66, .62, .5, .5, .5] }, // eje horizontal de las cuerdas por fase
  widthMul: 1, vibMul: 1,
  markers: false
};
const COL = { bone: '#efebe4', ink: '#15120f', night: '#16120f', steel: '#bdb5a8' }; // acero: el brillo blanco va encima
const LABELS = ['hero','gallery-transition','brand-center','brand-header','wedding-music','violin','double-bass','piano','musical-staff','religious','civil','cocktail','segovia','next-section'];

document.documentElement.classList.add('js');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = s => document.querySelector(s);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const NS = 'http://www.w3.org/2000/svg';
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

/* ============================================================
   GALERÍA — imágenes provisionales dibujadas (sustituir por media real)
   ============================================================ */
const TILE = {
  strings: h => `<rect width="100" height="${h}" fill="#7c3b1a"/><path d="M28 0H72L66 ${h}H34Z" fill="#0d0a08"/><g class="vb" stroke="#e2d9c9">${[.95,.75,.6,.45].map((w,k)=>`<line x1="${39+7.4*k}" y1="0" x2="${42+5.4*k}" y2="${h}" stroke-width="${w}"/>`).join('')}</g>`,
  bass: h => `<rect width="100" height="${h}" fill="#4d2a15"/><path d="M14 0H86L80 ${h}H20Z" fill="#0d0a08"/><g class="vb" stroke="#d8ceba">${[2.6,2.1,1.7,1.3].map((w,k)=>`<line x1="${26+16*k}" y1="0" x2="${30+13.4*k}" y2="${h}" stroke-width="${w}"/>`).join('')}</g><rect x="18" y="${h*.72}" width="64" height="5" fill="#c9a77a"/>`,
  keys: h => { let s = `<rect width="100" height="${h}" fill="#e9e3d6"/><g transform="rotate(-14 50 ${h/2})">`;
    for (let k = 0; k < 11; k++) s += `<rect class="${k===5?'pk':''}" x="${-30+k*14}" y="-20" width="13" height="${h+40}" fill="#f5f1ea" stroke="#cbc1b0" stroke-width=".4"/>`;
    for (let k = 0; k < 10; k++) if ([0,1,3,4,5,7,8].includes(k)) s += `<rect x="${-30+k*14+9.5}" y="-20" width="8" height="${(h+40)*.55}" fill="#12100e"/>`;
    return s + '</g>'; },
  score: h => { let s = `<rect width="100" height="${h}" fill="#ece6da"/>`;
    [h*.28, h*.64].forEach(y0 => {
      for (let l = 0; l < 5; l++) s += `<line x1="6" x2="94" y1="${y0+l*3.4}" y2="${y0+l*3.4}" stroke="#2b2520" stroke-width=".3"/>`;
      for (let j = 0; j < 7; j++) { const st = (rnd()*9)|0, x = 14+j*11.5, y = y0+13.6-st*1.7;
        s += `<ellipse cx="${x}" cy="${y}" rx="1.9" ry="1.35" transform="rotate(-22 ${x} ${y})" fill="#1c1814"/><line x1="${x+1.7}" x2="${x+1.7}" y1="${y}" y2="${y-10}" stroke="#1c1814" stroke-width=".35"/>`; }
      s += `<line x1="54" x2="54" y1="${y0}" y2="${y0+13.6}" stroke="#2b2520" stroke-width=".3"/>`;
    }); return s; },
  bow: h => `<rect width="100" height="${h}" fill="#17120f"/><g transform="rotate(-28 50 ${h/2})"><rect x="-30" y="${h/2}" width="160" height="4.2" fill="#e8e0cf"/>${Array.from({length:9},(_,k)=>`<line x1="-30" x2="130" y1="${h/2+.4+k*.45}" y2="${h/2+.4+k*.45}" stroke="#bfb4a0" stroke-width=".12"/>`).join('')}<path d="M-30 ${h/2-5} Q50 ${h/2-9} 130 ${h/2-4}" stroke="#6a3216" stroke-width="2.4" fill="none"/><rect x="2" y="${h/2-9}" width="16" height="14" fill="#0b0908"/></g>`,
  hammers: h => { let s = `<rect width="100" height="${h}" fill="#1b1612"/>`;
    for (let k = 0; k < 40; k++) s += `<line x1="${-10+k*3}" y1="0" x2="${k*3+10}" y2="${h*.5}" stroke="#b8ab95" stroke-width=".25"/>`;
    s += '<g class="hm">';
    for (let k = 0; k < 9; k++) { const x = 4+k*11; s += `<g><rect x="${x}" y="${h*.46}" width="8.5" height="${h*.13}" rx="2.4" fill="#e2d6c1"/><rect x="${x+3.3}" y="${h*.59}" width="1.9" height="${h*.41}" fill="#8b5b33"/></g>`; }
    return s + '</g>'; },
  wood: h => { let s = `<rect width="100" height="${h}" fill="#8a4521"/>`;
    for (let k = 0; k < 14; k++) { const x = k*7.5 + rnd()*3; s += `<path d="M${x} 0C${x+4} ${h*.3} ${x-4} ${h*.6} ${x+1} ${h}" stroke="#6b3217" stroke-width="${(.3+rnd()*.5).toFixed(2)}" fill="none" opacity=".7"/>`; }
    return s + `<path d="M58 ${h*.2}c-10 8 10 ${h*.15} 0 ${h*.3}s-10 ${h*.15} 0 ${h*.3}" stroke="#120b07" stroke-width="2.4" fill="none"/>`; }
};
// Fotos reales de la galería inicial [archivo, ancho, alto]
const PH = [
[['g01.jpg',600,900],['g02.jpg',600,400],['g23.jpg',600,894],['g03.jpg',600,800],['g24.jpg',600,400],['g04.jpg',600,800],['g05.jpg',600,400],['g27.jpg',600,800],['g06.jpg',600,800],['g07.jpg',600,400]],
[['g08.jpg',600,900],['g21.jpg',600,900],['g09.jpg',600,400],['g10.jpg',600,734],['g25.jpg',600,900],['g11.jpg',600,400],['g12.jpg',600,800],['g13.jpg',600,400]],
[['g14.jpg',600,900],['g15.jpg',600,400],['g20.jpg',600,901],['g16.jpg',600,900],['g22.jpg',600,900],['g17.jpg',600,450],['g18.jpg',600,800],['g26.jpg',600,900],['g19.jpg',600,450]]
];
const GALLERY = [PH[0], PH[1], PH[2], PH[1], PH[0]];
const tileHTML = ([f, w, h], i) => `<figure class="tile"><img src="images/${f}" width="${w}" height="${h}" alt="" decoding="async"${i > 3 ? ' loading="lazy"' : ''}></figure>`;
document.querySelectorAll('.colin').forEach((c, i) => { const h = GALLERY[i].map(tileHTML).join(''); c.innerHTML = h + h; });
// grano de madera de las bandas
document.querySelectorAll('.grain').forEach((g, j) => {
  let s = ''; for (let k = 0; k < 22; k++) { const x = k*4.8 + rnd()*2;
    s += `<path d="M${x} 0C${x+2} 30 ${x-2} 60 ${x+.5} 100" stroke="${j===2?'#2c2420':'#000'}" stroke-opacity="${j===2?.9:.18}" stroke-width=".25" fill="none" vector-effect="non-scaling-stroke"/>`; }
  g.innerHTML = s;
});
// vídeos: solo se animan cuando están visibles
const vio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)));
document.querySelectorAll('.vid').forEach(v => vio.observe(v));

/* ============================================================
   MOTOR DE CUERDAS — estado determinista a partir de una fase p
   p: 0 nace · 1 violín · 2 contrabajo · 3 piano · 4 pentagrama · 5 hilo lateral
   ============================================================ */
const N = 20;
const slotOf = i => i < 4 ? i*5 + 2 : ((i-4) % 4)*5 + [0,1,3,4][(i-4)/4 | 0];
const coreOf = i => i < 4 ? i : (i-4) % 4;
const lineOf = i => i < 5 ? i : i % 5;
const cxFor = (ph, W, desk) => W * (desk ? CONFIG.center.desk[ph] : .5);
function geo(W, H, desk) {
  const u = Math.min(W, H) / 100, S = CONFIG.strings;
  const sg = desk ? clamp(S.staff.gap*u, 12, W*.8/54) : Math.max(10, S.staff.gapMob*u);
  const sl = desk ? W*.8 : Math.max(W*.88, sg*64);
  return { u, pg: Math.min(S.piano.gap*u*(desk?1:1.2), W*.86/(N-1)), keyY: H*(desk?.8:.76),
           sg, sx: W*(desk?.1:.06), sl, sy: H*(desk?.44:.42), pan: Math.max(0, sl - W*(desk?.8:.88)) };
}
function key(ph, i, W, H, desk, G, pan = 0) {
  const S = CONFIG.strings, c = coreOf(i), cx = cxFor(ph, W, desk);
  if (ph <= 1) { const g = S.violin.gap*G.u; return { ax: cx+(c-1.5)*g, ay: H+2, ang: -90, len: ph ? H+4 : 0, w: i<4 ? S.violin.w[i] : 0, o: i<4 ? 1 : 0, v: ph ? S.violin.vib : 0, f: S.violin.f }; }
  if (ph === 2) { const g = S.bass.gap*G.u; return { ax: cx+(c-1.5)*g, ay: H+2, ang: -90, len: H+4, w: i<4 ? S.bass.w[i] : 0, o: i<4 ? 1 : 0, v: S.bass.vib, f: S.bass.f }; }
  if (ph === 3) { const s = slotOf(i), k = s/(N-1); return { ax: cx+(s-(N-1)/2)*G.pg, ay: G.keyY, ang: -90, len: (G.keyY-H*.06)*(1-.68*k), w: lerp(S.piano.w[0], S.piano.w[1], k), o: 1, v: S.piano.vib, f: S.piano.f }; }
  const l = lineOf(i), on = i < 5;
  if (ph === 4) return { ax: G.sx - pan, ay: G.sy+(2-l)*G.sg, ang: 0, len: G.sl, w: on ? S.staff.w : 0, o: on ? 1 : 0, v: 0, f: 1 };
  const dg = desk ? 7 : 6; return { ax: G.sx - pan, ay: G.sy + (l < 2 ? dg : l === 2 ? 0 : -dg), ang: 0, len: G.sl, w: on ? S.staff.w : 0, o: on ? 1 : 0, v: 0, f: 1 };
}
/* Partitura original (Sol mayor, 4/4). Cada evento: [duración en corcheas, alturas o null = silencio, extra]
   Alturas: 0 = primera línea (Mi4), 2 = Sol4, 4 = Si4 (línea central), 8 = Fa5 (quinta línea) */
const SCORE = [
  [[2,[4]], [1,[3],'b1'], [1,[4],'b1'], [2,[6]], [2,[2]]],
  [[6,[3],'dot'], [2,null]],
  [[1,[2],'b2'], [1,[3],'b2'], [1,[4],'b2'], [1,[5],'b2'], [4,[6]]],
  [[8,[2,4,6],'ferm']]
];
function score(G) {
  const sg = G.sg, x0 = G.sx, bot = G.sy + 2*sg, top = G.sy - 2*sg, Y = s => bot - s*sg/2, f = n => n.toFixed(1);
  const out = []; let cur = '';
  const push = () => { if (cur) { out.push(`<g>${cur}</g>`); cur = ''; } };
  const ln = (x1, y1, x2, y2, w, c = 's') => `<line class="${c}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke-width="${f(w)}"/>`;
  const glyph = (ch, x, h, cy) => `<text class="k mus" data-fit="${f(x)},${f(h)},${f(cy)}">${ch}</text>`;
  const sw = Math.max(1, sg*.11);
  // cabecera: barra inicial, clave de sol, armadura (Fa#), compás
  cur += ln(x0, top, x0, bot, sw*1.2);
  cur += glyph('\u{1D11E}', x0 + sg*.45, sg*7, bot - sg*1.9);
  cur += glyph('\u266F', x0 + sg*3.4, sg*2.8, Y(8));
  cur += glyph('\u{1D134}', x0 + sg*5, sg*2, Y(4));
  cur += `<text class="k ex" x="${f(x0)}" y="${f(top - sg*2.4)}" font-size="${f(sg*1.3)}">Andante</text>`;
  push();
  const ms0 = x0 + sg*7.2, mw = (x0 + G.sl - ms0)/SCORE.length, pad = sg*1.5;
  const beam = g => {
    const up = g.reduce((a, e) => a + e.st[0], 0)/g.length < 4, t = sg*.48;
    g.forEach(e => { e.sx = e.x + (up ? sg*.56 : -sg*.56); e.y0 = Y(e.st[0]); e.tip = up ? e.y0 - sg*3.3 : e.y0 + sg*3.3; });
    const a = g[0], b = g[g.length-1], dy = clamp(b.tip - a.tip, -sg*.7, sg*.7);
    const at = x => a.tip + (x - a.sx)/(b.sx - a.sx)*dy;
    let off = 0; g.forEach(e => { off = up ? Math.min(off, e.tip - at(e.sx)) : Math.max(off, e.tip - at(e.sx)); });
    const b1 = a.tip + off, b2 = a.tip + dy + off, th = up ? t : -t;
    g.forEach(e => { cur += ln(e.sx, e.y0, e.sx, at(e.sx) + off + th/2, sw); });
    cur += `<path class="f" d="M${f(a.sx - sw/2)} ${f(b1)}L${f(b.sx + sw/2)} ${f(b2)}L${f(b.sx + sw/2)} ${f(b2 + th)}L${f(a.sx - sw/2)} ${f(b1 + th)}Z"/>`;
    return up;
  };
  SCORE.forEach((m, mi) => {
    const ms = ms0 + mi*mw, wt = d => 1 + Math.log2(d)*.55, tot = m.reduce((a, e) => a + wt(e[0]), 0); let cum = 0; const groups = {};
    m.forEach(([d, st, ex], ei) => {
      const x = m.length === 1 ? ms + mw*.42 : ms + pad + cum/tot*(mw - pad*1.3); cum += wt(d);
      if (mi === 0 && ei === 0) cur += `<text class="ac ex dyn" x="${f(x - sg*.6)}" y="${f(bot + sg*3.6)}" font-size="${f(sg*1.7)}">mp</text>`;
      if (!st) cur += glyph('\u{1D13D}', x - sg*.5, sg*3, Y(4));
      else {
        const open = d >= 4, whole = d >= 8, hi = Math.max(...st), lo = Math.min(...st);
        const up = st.reduce((a, b) => a + b)/st.length < 4;
        st.forEach(s => { cur += `<ellipse class="${open ? 'o' : 'f'}" cx="${f(x)}" cy="${f(Y(s))}" rx="${f(sg*(whole ? .72 : .6))}" ry="${f(sg*.42)}" transform="rotate(-22 ${f(x)} ${f(Y(s))})" stroke-width="${f(sg*.17)}"/>`; });
        if (!whole && !(ex || '').startsWith('b')) { const sx = x + (up ? sg*.56 : -sg*.56);
          cur += ln(sx, up ? Y(lo) : Y(hi), sx, up ? Y(hi) - sg*3.4 : Y(lo) + sg*3.4, sw); }
        if (ex === 'dot') cur += `<circle class="f" cx="${f(x + sg*1.15)}" cy="${f(Y(st[0] % 2 ? st[0] : st[0] + 1))}" r="${f(sg*.17)}"/>`;
        if (ex === 'ferm') { const fy = top - sg*1.2;
          cur += `<path class="s" d="M${f(x - sg*1.1)} ${f(fy)}A${f(sg*1.1)} ${f(sg)} 0 0 1 ${f(x + sg*1.1)} ${f(fy)}" stroke-width="${f(sg*.2)}"/><circle class="f" cx="${f(x)}" cy="${f(fy - sg*.3)}" r="${f(sg*.18)}"/>`; }
        if ((ex || '').startsWith('b')) {
          (groups[ex] = groups[ex] || []).push({ x, st });
          if ((m[ei + 1] || [])[2] !== ex) {
            const g = groups[ex], up2 = beam(g);
            if (ex === 'b2') { // ligadura de expresión y regulador
              const a = g[0], b = g[g.length-1], ya = Y(a.st[0]) + (up2 ? sg*.9 : -sg*.9), yb = Y(b.st[0]) + (up2 ? sg*.9 : -sg*.9), k = up2 ? 1 : -1, mx = (a.x + b.x)/2, my = (ya + yb)/2;
              cur += `<path class="f" d="M${f(a.x)} ${f(ya)}Q${f(mx)} ${f(my + k*sg*1.7)} ${f(b.x)} ${f(yb)}Q${f(mx)} ${f(my + k*sg*1.35)} ${f(a.x)} ${f(ya)}Z"/>`;
              const hy = bot + sg*3.2;
              cur += `<path class="ac s" d="M${f(b.x + sg)} ${f(hy - sg*.6)}L${f(a.x - sg*.4)} ${f(hy)}L${f(b.x + sg)} ${f(hy + sg*.6)}" stroke-width="${f(sw)}"/>`;
            }
          }
        }
      }
      if (ei === m.length - 1) { const bx = ms + mw;
        if (mi === SCORE.length - 1) cur += ln(bx - sg*.75, top, bx - sg*.75, bot, sw) + `<rect class="f" x="${f(bx - sg*.45)}" y="${f(top)}" width="${f(sg*.45)}" height="${f(bot - top)}"/>`;
        else cur += ln(bx, top, bx, bot, sw); }
      push();
    });
  });
  return out.join('');
}
const ctx2d = document.createElement('canvas').getContext('2d');
function fitGlyph(t) {
  const [x, h, cy] = t.dataset.fit.split(',').map(Number);
  ctx2d.font = '100px "Noto Music"';
  const m = ctx2d.measureText(t.textContent), asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
  if (!(asc + desc)) return;
  const k = h/(asc + desc);
  t.setAttribute('font-size', (100*k).toFixed(2));
  t.setAttribute('x', (x + m.actualBoundingBoxLeft*k).toFixed(1));
  t.setAttribute('y', (cy + (asc - desc)/2*k).toFixed(1));
}
function makeEngine(svg) {
  const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const keysG = el('g', { class: 'keys' }), strG = el('g', { class: 'str' }), notesG = el('g', { class: 'notes' });
  // cuerdas reales: sombra sobre la madera, canto oscuro, cuerpo, entorchado y brillo metálico (comparten el mismo trazo)
  const shG = el('g', { class: 's-sh', transform: 'translate(3 1)' }), edG = el('g', { class: 's-ed' }), wdG = el('g', { class: 's-wd' }), hlG = el('g', { class: 's-hl', transform: 'translate(-.45 0)' });
  const glG = el('g', { class: 's-gl' }), kgG = el('g', { class: 's-kg' });
  svg.append(keysG, kgG, glG, shG, edG, strG, wdG, hlG, notesG);
  const paths = Array.from({ length: N }, () => strG.appendChild(el('path')));
  const L = [shG, edG, wdG, hlG].map(g => Array.from({ length: N }, () => g.appendChild(el('path'))));
  const on = new Uint8Array(N);
  // tacto: cada cuerda es un muelle amortiguado (desplazamiento, velocidad, punto donde se pulsó) + brillo del piano
  const glP = Array.from({ length: N }, () => glG.appendChild(el('path'))), kgR = Array.from({ length: N }, () => kgG.appendChild(el('rect')));
  const Yd = new Float32Array(N), Vd = new Float32Array(N), Tp = new Float32Array(N).fill(.5), Gl = new Float32Array(N);
  const seg = Array.from({ length: N }, () => ({ x1: 0, y1: 0, x2: 0, y2: 0, dx: 0, dy: -1, w: 1, f: 5, live: 0 }));
  let PH = 0;
  let W = 1, H = 1, desk = true, G, notes = [];
  return {
    get G() { return G; },
    layout(w, h, d) {
      W = w; H = h; desk = d; G = geo(W, H, desk);
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const kw = G.pg, cx = cxFor(3, W, desk); let s = '';
      for (let i = 0; i < N; i++) { const x = cx + (i-(N-1)/2)*kw;
        s += `<rect x="${x-kw/2+1}" y="${G.keyY+6}" width="${kw-2}" height="${H*.12}" fill="#ebe5da"/>`;
        s += `<rect x="${x-kw*.32}" y="${G.keyY-H*.05}" width="${kw*.64}" height="${H*.035}" rx="${kw*.2}" fill="#d9cdb6"/>`; }
      for (let i = 0; i < N-1; i++) if ([0,1,3,4,5].includes(i % 7)) { const x = cx + (i-(N-1)/2+.5)*kw;
        s += `<rect x="${x-kw*.3}" y="${G.keyY+6}" width="${kw*.6}" height="${H*.075}" fill="#0f0c0a"/>`; }
      keysG.innerHTML = s;
      for (let i = 0; i < N; i++) { const x = cx + (slotOf(i) - (N-1)/2)*kw;
        Object.entries({ x: x - kw/2 + 1, y: G.keyY + 6, width: kw - 2, height: H*.12, fill: '#ffe2b0', opacity: 0 }).forEach(([k, v]) => kgR[i].setAttribute(k, v)); }
      notesG.innerHTML = score(G); notes = [...notesG.children];
      notesG.querySelectorAll('[data-fit]').forEach(fitGlyph);
    },
    // un paso de física: tensión, amortiguación y apagado del brillo
    step(dt) { const h = Math.min(dt, 1/30)/2;
      for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const s = seg[i];
        const w = 2*Math.PI*s.f, z = s.w > 2.5 ? .05 : .035, lim = 4 + s.w*2.6;
        Vd[i] += (-w*w*Yd[i] - 2*z*w*Vd[i])*h; Yd[i] += Vd[i]*h;
        if (Yd[i] > lim) { Yd[i] = lim; Vd[i] *= -.4; } else if (Yd[i] < -lim) { Yd[i] = -lim; Vd[i] *= -.4; } }
      for (let i = 0; i < N; i++) Gl[i] *= Math.exp(-dt*1.6);
    },
    hit(i, u, v) { const s = seg[i]; Tp[i] = clamp(u, .22, .78); Vd[i] += clamp(v, -1300, 1300)/(.7 + s.w*.22); Gl[i] = 1; },
    // el dedo cruza una o varias cuerdas
    swipe(x0, y0, x1, y1, vx, vy) { let n = 0;
      for (let i = 0; i < N; i++) { const s = seg[i]; if (!s.live) continue;
        const ex = s.x2 - s.x1, ey = s.y2 - s.y1, qx = x1 - x0, qy = y1 - y0, den = ex*qy - ey*qx; if (Math.abs(den) < 1e-6) continue;
        const u = ((x0 - s.x1)*qy - (y0 - s.y1)*qx)/den, v = ((x0 - s.x1)*ey - (y0 - s.y1)*ex)/den;
        if (u > .02 && u < .98 && v >= 0 && v <= 1) { this.hit(i, u, (vx*(-s.dy) + vy*s.dx)*.7); n++; } }
      return n; },
    // un toque: la cuerda más cercana o, en el piano, la tecla que se pulsa
    tap(x, y) { let best = -1, bd = 16;
      for (let i = 0; i < N; i++) { const s = seg[i]; if (!s.live) continue;
        const ex = s.x2 - s.x1, ey = s.y2 - s.y1, L2 = ex*ex + ey*ey, u = ((x - s.x1)*ex + (y - s.y1)*ey)/L2; if (u < 0 || u > 1) continue;
        const d = Math.hypot(s.x1 + ex*u - x, s.y1 + ey*u - y); if (d < bd) { bd = d; best = i; } }
      if (best < 0 && PH > 2.6 && PH < 3.4 && y > G.keyY && y < G.keyY + 6 + H*.12) {
        for (let i = 0; i < N; i++) { const kx = cxFor(3, W, desk) + (slotOf(i) - (N-1)/2)*G.pg; if (Math.abs(x - kx) < G.pg/2) best = i; } }
      if (best >= 0) { const s = seg[best], u = best >= 0 && y > G.keyY ? .5 : ((x - s.x1)*(s.x2 - s.x1) + (y - s.y1)*(s.y2 - s.y1))/((s.x2 - s.x1)**2 + (s.y2 - s.y1)**2);
        this.hit(best, u, (best % 2 ? 1 : -1)*520); }
      return best >= 0; },
    draw(p, np, time, kick, kp = 1) { if (!G) return; PH = p;
      const a = Math.min(Math.floor(p), 4), t = smooth(clamp(p - a, 0, 1)), pan = smooth(clamp(np, 0, 1))*G.pan;
      for (let i = 0; i < N; i++) {
        const k0 = key(a, i, W, H, desk, G, pan), k1 = key(a+1, i, W, H, desk, G, pan);
        const ax = lerp(k0.ax, k1.ax, t), ay = lerp(k0.ay, k1.ay, t), ang = lerp(k0.ang, k1.ang, t) * Math.PI/180;
        const len = lerp(k0.len, k1.len, t), w = lerp(k0.w, k1.w, t) * CONFIG.widthMul, o = lerp(k0.o, k1.o, t);
        const pa = paths[i];
        if (len < 1 || w * o < .02) { pa.setAttribute('d', ''); if (on[i]) { L.forEach(l => l[i].setAttribute('d', '')); on[i] = 0; } continue; }
        const dx = Math.cos(ang), dy = Math.sin(ang), x2 = ax + dx*len, y2 = ay + dy*len;
        const amp = time == null ? 0 : lerp(k0.v, k1.v, t) * CONFIG.vibMul * (1 + kick*2.5) * Math.sin(time * lerp(k0.f, k1.f, t) + i*1.9);
        Object.assign(seg[i], { x1: ax, y1: ay, x2, y2, dx, dy, w, f: lerp(k0.f, k1.f, t)/2, live: time != null && p > .6 && p < 3.6 ? 1 : 0 });
        const yd = time == null ? 0 : Yd[i], tp = Tp[i];
        const ox = -dy*(amp*1.5 + yd*1.33), oy = dx*(amp*1.5 + yd*1.33);
        const c1x = ax + dx*len*(tp - .2) + ox, c1y = ay + dy*len*(tp - .2) + oy, c2x = ax + dx*len*(tp + .2) + ox, c2y = ay + dy*len*(tp + .2) + oy;
        pa.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)}C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
        const g = time == null ? 0 : Gl[i]*clamp(1 - Math.abs(p - 3)*2, 0, 1);
        if (g > .01) { glP[i].setAttribute('d', pa.getAttribute('d')); glP[i].setAttribute('stroke-width', (w*7 + 4).toFixed(1)); glP[i].setAttribute('opacity', (g*.38).toFixed(3)); kgR[i].setAttribute('opacity', (g*.85).toFixed(3)); }
        else if (glP[i].getAttribute('d')) { glP[i].setAttribute('d', ''); kgR[i].setAttribute('opacity', 0); }
        pa.setAttribute('stroke-width', w.toFixed(2)); pa.setAttribute('opacity', o.toFixed(3));
        const mat = (time == null ? (p <= 3 ? 1 : 0) : clamp(3.4 - p, 0, 1)) * o;
        if (mat > .02) { const d = pa.getAttribute('d'), [sh, ed, wd, hl] = L.map(l => l[i]), wound = w >= 1.1;
          sh.setAttribute('d', d); sh.setAttribute('stroke-width', (w + 1).toFixed(2)); sh.setAttribute('opacity', (mat*.32).toFixed(3));
          ed.setAttribute('d', d); ed.setAttribute('stroke-width', (w + 1.1).toFixed(2)); ed.setAttribute('opacity', (mat*.7).toFixed(3));
          wd.setAttribute('d', wound ? d : ''); wd.setAttribute('stroke-width', (w*.92).toFixed(2)); wd.setAttribute('stroke-dasharray', `${Math.max(.45, w*.2).toFixed(2)} ${Math.max(.7, w*.36).toFixed(2)}`); wd.setAttribute('opacity', (mat*.42).toFixed(3));
          hl.setAttribute('d', d); hl.setAttribute('stroke-width', Math.max(.35, w*.26).toFixed(2)); hl.setAttribute('opacity', (mat*.8).toFixed(3)); on[i] = 1;
        } else if (on[i]) { L.forEach(l => l[i].setAttribute('d', '')); on[i] = 0; }
      }
      const pw = clamp(kp, 0, 1) * (p <= 3 ? smooth(clamp((p - 2.6)/.4, 0, 1)) : clamp(1 - (p - 3)*1.5, 0, 1));
      kgG.setAttribute('transform', keysG.getAttribute('transform') || ''); keysG.setAttribute('opacity', pw.toFixed(3)); keysG.setAttribute('transform', `translate(0 ${((1-pw)*H*.05).toFixed(1)})`);
      const fade = p <= 4 ? 1 : clamp(1 - (p-4)*2.5, 0, 1);
      notesG.setAttribute('opacity', fade.toFixed(3));
      notesG.setAttribute('transform', `translate(${(-pan).toFixed(1)} 0)`);
      const M = notes.length;
      notes.forEach((n, j) => { const v = smooth(clamp(np*M - j, 0, 1));
        n.setAttribute('opacity', v.toFixed(3)); n.setAttribute('transform', `translate(0 ${((1-v)*G.sg*.8).toFixed(1)})`); });
    }
  };
}

/* ============================================================
   ESCENA PRINCIPAL
   ============================================================ */
const stage = $('#stage'), logo = $('#logo'), topEl = $('#top'), media = $('#media'), svgEl = $('#strings'), bg = $('#bg'), gal = $('#gallery');
const eng = makeEngine(svgEl);
const E = { p: 0, n: 0, k: 0, d: 0, cam: 0, kick: 0, active: true, W: 1, H: 1 };

/* ============================================================
   DIBUJO — la línea del pentagrama baja en diagonal, se vuelve suelo
   y dibuja lo que ofrece Seleggio: iglesia, ceremonia civil y cóctel
   ============================================================ */
const drawG = document.createElementNS(NS, 'g'); drawG.setAttribute('class', 'drw');
const D = { pens: [], camK: [0], tips: [], last: -1, m: 20, vg: 7 };
window.SELEGGIO = { D, E }; // para depurar
svgEl.append(drawG);
/* Dos plumillas: A dibuja la estructura, B el suelo doble y los detalles.
   El progreso E.d va de 0 a 7 por tramos: 0 llegada · 1 iglesia · 2 llegada · 3 civil · 4 llegada · 5 cóctel · 6 salida al margen */
function buildDrawing(W, H, desk, G) {
  const f = n => n.toFixed(1), dg = desk ? 7 : 6, vg = D.vg, m = D.m = desk ? 20 : 12;
  const sy = G.sy, gy = H*(desk ? .62 : .6), gB = gy + dg, gC = gy + 2*dg;
  const s = Math.min((gy - 130)/5.2, W*.16), gap = Math.max(W*(desk ? .75 : .95), s*8.5);
  const xs = G.sx + G.sl - G.pan, cx1 = xs + gap*.65, cx2 = cx1 + gap, cx3 = cx2 + gap, x0 = cx3 + gap*.8, skyW = 11.5*s, xe = x0 + skyW + gap*.5;
  const P = [[], [], [], []].map(() => Array.from({ length: 9 }, () => []));
  const A = (sg, d, tr, w, id) => P[0][sg].push({ d, tr, w, id }), B = (sg, d, tr, id) => P[1][sg].push({ d, tr, id }), C = (sg, d, tr, id) => P[2][sg].push({ d, tr, id });
  const thick = desk ? 2.4 : 2.1, vw = desk ? [2.1, 1.6, 1.2, .9] : [1.9, 1.45, 1.1, .8];
  const circ = (x, y, r) => `M${f(x+r)} ${f(y)}A${f(r)} ${f(r)} 0 1 0 ${f(x-r)} ${f(y)}A${f(r)} ${f(r)} 0 1 0 ${f(x+r)} ${f(y)}`;
  const arch = (x1, x2, yb, yt) => { const r = (x2 - x1)/2; return `M${f(x1)} ${f(yb)}V${f(yt)}A${f(r)} ${f(r)} 0 0 1 ${f(x2)} ${f(yt)}V${f(yb)}`; };
  const cypress = (x, h) => `M${f(x)} ${f(gy)}V${f(gy-.35*s)}C${f(x-.5*s)} ${f(gy-h*.35)} ${f(x-.2*s)} ${f(gy-h*.8)} ${f(x)} ${f(gy-h)}C${f(x+.2*s)} ${f(gy-h*.8)} ${f(x+.5*s)} ${f(gy-h*.35)} ${f(x)} ${f(gy-.35*s)}`;
  // 0 · llegada: dos líneas bajan en diagonal desde el pentagrama
  const dia = (y0, y1, x1) => `M${f(xs)} ${f(y0)}C${f(xs+gap*.14)} ${f(y0)} ${f(xs+gap*.12)} ${f(y1)} ${f(xs+gap*.3)} ${f(y1)}L${f(x1)} ${f(y1)}`;
  A(0, dia(sy - dg, gy, cx1 - 1.8*s)); B(0, dia(sy, gB, cx1 - 1.8*s)); C(0, dia(sy + dg, gC, cx1 - 1.8*s));
  // 1 · iglesia
  const bulbs = [];
  let c = cx1;
  A(1, `M${f(c-1.8*s)} ${f(gy)}V${f(gy-3.3*s)}L${f(c-1.25*s)} ${f(gy-4.7*s)}L${f(c-.7*s)} ${f(gy-3.3*s)}V${f(gy-1.9*s)}L${f(c+.7*s)} ${f(gy-2.9*s)}L${f(c+2.1*s)} ${f(gy-1.9*s)}V${f(gy)}`);
  A(1, `M${f(c-1.92*s)} ${f(gy-3.3*s)}H${f(c-.58*s)}`);
  A(1, `M${f(c-1.25*s)} ${f(gy-4.7*s)}V${f(gy-5.25*s)}M${f(c-1.43*s)} ${f(gy-5.03*s)}H${f(c-1.07*s)}`);
  A(1, arch(c+.35*s, c+1.05*s, gy, gy-.85*s));
  A(1, `M${f(c-1.8*s)} ${f(gy)}H${f(c+2.1*s)}`);
  B(1, `M${f(c-1.8*s)} ${f(gB)}H${f(c+2.1*s)}`); C(1, `M${f(c-1.8*s)} ${f(gC)}H${f(c+2.1*s)}`);
  B(1, [1,2,3,4].map(k => `M${f(c-1.8*s)} ${f(gy-k*.42*s)}H${f(c-.7*s)}`).join(''));
  B(1, arch(c-1.47*s, c-1.03*s, gy-2.35*s, gy-2.75*s));
  B(1, `M${f(c-1.36*s)} ${f(gy-2.42*s)}Q${f(c-1.36*s)} ${f(gy-2.78*s)} ${f(c-1.25*s)} ${f(gy-2.78*s)}Q${f(c-1.14*s)} ${f(gy-2.78*s)} ${f(c-1.14*s)} ${f(gy-2.42*s)}Z` + circ(c-1.25*s, gy-2.37*s, .04*s), null, 'bell');
  B(1, `M${f(c-1.25*s)} ${f(gy-4.7*s)}L${f(c-1.05*s)} ${f(gy-3.3*s)}M${f(c-1.25*s)} ${f(gy-4.7*s)}L${f(c-1.45*s)} ${f(gy-3.3*s)}`);
  B(1, `M${f(c-.7*s)} ${f(gy-2.06*s)}L${f(c+.7*s)} ${f(gy-3.06*s)}L${f(c+2.1*s)} ${f(gy-2.06*s)}`);
  { const rx = c+.7*s, ry = gy-2.05*s, rr = .3*s; let sp = circ(rx, ry, rr) + circ(rx, ry, .07*s);
    for (let k = 0; k < 6; k++) { const t = k*Math.PI/3; sp += `M${f(rx+Math.cos(t)*.07*s)} ${f(ry+Math.sin(t)*.07*s)}L${f(rx+Math.cos(t)*rr)} ${f(ry+Math.sin(t)*rr)}`; }
    C(1, sp); }
  C(1, arch(c-.35*s, c-.08*s, gy-.85*s, gy-1.25*s) + arch(c+1.48*s, c+1.75*s, gy-.85*s, gy-1.25*s));
  C(1, arch(c+.47*s, c+.93*s, gy, gy-.85*s) + `M${f(c+.7*s)} ${f(gy)}V${f(gy-1.08*s)}`);
  // 2 · llegada a la civil
  A(2, `M${f(c+2.1*s)} ${f(gy)}H${f(cx2-3.6*s)}`); B(2, `M${f(c+2.1*s)} ${f(gB)}H${f(cx2-3.6*s)}`); C(2, `M${f(c+2.1*s)} ${f(gC)}H${f(cx2-3.6*s)}`);
  // 3 · ceremonia civil: pérgola de jardín con enredadera, guirnalda de luces y sillas
  c = cx2; const ph = 2.6*s, pt = gy - ph;
  A(3, `M${f(c-3.6*s)} ${f(gy)}H${f(c+3.8*s)}`);
  A(3, `M${f(c-1.6*s)} ${f(gy)}V${f(pt)}M${f(c-1.4*s)} ${f(gy)}V${f(pt)}M${f(c+1.4*s)} ${f(gy)}V${f(pt)}M${f(c+1.6*s)} ${f(gy)}V${f(pt)}`);
  A(3, `M${f(c-2.1*s)} ${f(pt)}H${f(c+2.1*s)}M${f(c-2.1*s)} ${f(pt-.22*s)}H${f(c+2.1*s)}M${f(c-2.1*s)} ${f(pt)}V${f(pt-.22*s)}M${f(c+2.1*s)} ${f(pt)}V${f(pt-.22*s)}`);
  const chair = (x, dir) => `M${f(x)} ${f(gy)}V${f(gy-.5*s)}H${f(x+dir*.38*s)}V${f(gy)}M${f(x)} ${f(gy-.5*s)}V${f(gy-1.05*s)}M${f(x+dir*.38*s)} ${f(gy-.5*s)}V${f(gy-.25*s)}`;
  A(3, chair(c-2.05*s, 1) + chair(c-2.65*s, 1) + chair(c+2.05*s, -1) + chair(c+2.65*s, -1));
  B(3, `M${f(c-3.6*s)} ${f(gB)}H${f(c+3.8*s)}`); C(3, `M${f(c-3.6*s)} ${f(gC)}H${f(c+3.8*s)}`);
  B(3, Array.from({ length: 9 }, (_, k) => { const x = c - 1.9*s + k*.475*s; return `M${f(x)} ${f(pt-.22*s)}V${f(pt-.42*s)}`; }).join(''));
  { let v = `M${f(c-1.5*s)} ${f(pt)}`; for (let k = 0; k < 4; k++) { const x0v = c - 1.5*s + k*.75*s; v += `Q${f(x0v+.375*s)} ${f(pt+.55*s)} ${f(x0v+.75*s)} ${f(pt)}`; }
    let lv = ''; for (let k = 0; k < 4; k++) { const x = c - 1.125*s + k*.75*s, y = pt + .3*s; lv += circ(x-.12*s, y, .07*s) + circ(x+.12*s, y, .07*s); }
    let dr = ''; [c-1.5*s, c+1.5*s].forEach(x => { dr += `M${f(x)} ${f(pt)}C${f(x-.25*s)} ${f(pt+.6*s)} ${f(x+.25*s)} ${f(pt+1.1*s)} ${f(x)} ${f(pt+1.6*s)}`; });
    B(3, v + lv + dr); }
  { let li = `M${f(c-1.4*s)} ${f(pt+.95*s)}Q${f(c)} ${f(pt+1.7*s)} ${f(c+1.4*s)} ${f(pt+.95*s)}`;
    for (let k = 1; k < 6; k++) { const t = k/6, x = (1-t)*(1-t)*(c-1.4*s) + 2*(1-t)*t*c + t*t*(c+1.4*s), y = (1-t)*(1-t)*(pt+.95*s) + 2*(1-t)*t*(pt+1.7*s) + t*t*(pt+.95*s);
      li += `M${f(x)} ${f(y)}V${f(y+.1*s)}` + circ(x, y + .17*s, .07*s); bulbs.push({ x, y: y + .17*s }); }
    C(3, li, null, 'lights'); }
  // 4 · llegada al cóctel
  A(4, `M${f(c+3.8*s)} ${f(gy)}H${f(cx3-2.3*s)}`); B(4, `M${f(c+3.8*s)} ${f(gB)}H${f(cx3-2.3*s)}`); C(4, `M${f(c+3.8*s)} ${f(gC)}H${f(cx3-2.3*s)}`);
  // 5 · cóctel: dos copas brindando y una botella
  c = cx3; const gx = [c-.95*s, c+.75*s], rot = [`rotate(10 ${f(gx[0])} ${f(gy)})`, `rotate(-10 ${f(gx[1])} ${f(gy)})`];
  A(5, `M${f(c-2.3*s)} ${f(gy)}H${f(c+2.6*s)}`);
  gx.forEach((x, k) => A(5, `M${f(x-.45*s)} ${f(gy)}H${f(x+.45*s)}M${f(x)} ${f(gy)}V${f(gy-1.1*s)}M${f(x-.78*s)} ${f(gy-1.95*s)}Q${f(x-.72*s)} ${f(gy-1.1*s)} ${f(x)} ${f(gy-1.1*s)}Q${f(x+.72*s)} ${f(gy-1.1*s)} ${f(x+.78*s)} ${f(gy-1.95*s)}Z`, rot[k], null, `gA${k}`));
  { const x = c + 2*s; A(5, `M${f(x-.32*s)} ${f(gy)}V${f(gy-1.5*s)}Q${f(x-.32*s)} ${f(gy-1.85*s)} ${f(x-.12*s)} ${f(gy-2*s)}V${f(gy-2.6*s)}H${f(x+.12*s)}V${f(gy-2*s)}Q${f(x+.32*s)} ${f(gy-1.85*s)} ${f(x+.32*s)} ${f(gy-1.5*s)}V${f(gy)}`);
    B(5, `M${f(c-2.3*s)} ${f(gB)}H${f(c+2.6*s)}`); C(5, `M${f(c-2.3*s)} ${f(gC)}H${f(c+2.6*s)}`);
    gx.forEach((gxx, k) => B(5, `M${f(gxx-.6*s)} ${f(gy-1.72*s)}H${f(gxx+.6*s)}` + circ(gxx-.2*s, gy-1.45*s, .05*s) + circ(gxx+.12*s, gy-1.33*s, .04*s) + circ(gxx+.28*s, gy-1.55*s, .035*s), rot[k], `gB${k}`));
    C(5, `M${f(x-.32*s)} ${f(gy-.55*s)}H${f(x+.32*s)}M${f(x-.32*s)} ${f(gy-1.2*s)}H${f(x+.32*s)}M${f(x-.12*s)} ${f(gy-2.3*s)}H${f(x+.12*s)}`);
    C(5, `M${f(c-.1*s)} ${f(gy-2.45*s)}V${f(gy-2.95*s)}M${f(c-.55*s)} ${f(gy-2.35*s)}L${f(c-.85*s)} ${f(gy-2.75*s)}M${f(c+.35*s)} ${f(gy-2.35*s)}L${f(c+.65*s)} ${f(gy-2.75*s)}` + circ(x, gy-2.95*s, .06*s) + circ(x+.15*s, gy-3.2*s, .045*s)); }
  // 6 · las tres líneas convergen en un mismo punto: el inicio del perfil de Segovia
  const xm = x0 - gap*.22;
  A(6, `M${f(c+2.6*s)} ${f(gy)}H${f(x0)}`);
  B(6, `M${f(c+2.6*s)} ${f(gB)}H${f(xm)}C${f(xm + gap*.12)} ${f(gB)} ${f(x0 - gap*.07)} ${f(gy)} ${f(x0)} ${f(gy)}`);
  C(6, `M${f(c+2.6*s)} ${f(gC)}H${f(xm)}C${f(xm + gap*.13)} ${f(gC)} ${f(x0 - gap*.06)} ${f(gy)} ${f(x0)} ${f(gy)}`);
  // 7 · perfil de Segovia con una sola línea: Alcázar, Catedral y Acueducto
  const X = k => f(x0 + k*s), Y = k => f(gy - k*s);
  let al = `M${X(0)} ${Y(0)}L${X(.5)} ${Y(.6)}V${Y(2.6)}`;
  for (let k = 0; k < 4; k++) al += `H${X(.5 + k*.225 + .11)}V${Y(2.78)}H${X(.5 + (k+1)*.225)}V${Y(2.6)}`;
  al += `V${Y(1.5)}H${X(2)}V${Y(2.3)}L${X(2.2)} ${Y(3.3)}L${X(2.4)} ${Y(2.3)}V${Y(1.6)}H${X(2.7)}V${Y(1.9)}L${X(2.85)} ${Y(2.8)}L${X(3)} ${Y(1.9)}V${Y(.6)}L${X(3.3)} ${Y(0)}`;
  A(7, al, null, thick);
  A(7, `M${X(.75)} ${Y(1.9)}V${Y(2.2)}M${X(1.15)} ${Y(1.9)}V${Y(2.2)}M${X(1.6)} ${Y(1.1)}V${Y(1.3)}M${X(1.85)} ${Y(1.1)}V${Y(1.3)}`, null, thick);
  A(7, `M${X(3.3)} ${Y(0)}H${X(4)}`, null, thick);
  A(7, `M${X(4)} ${Y(0)}V${Y(1.4)}L${X(4.15)} ${Y(1.75)}L${X(4.3)} ${Y(1.4)}H${X(4.8)}L${X(4.95)} ${Y(1.75)}L${X(5.1)} ${Y(1.4)}H${X(5.5)}V${Y(3.2)}Q${X(5.5)} ${Y(3.85)} ${X(5.85)} ${Y(3.9)}V${Y(4.35)}H${X(5.95)}V${Y(3.9)}Q${X(6.3)} ${Y(3.85)} ${X(6.3)} ${Y(3.2)}V${Y(1.4)}H${X(6.55)}L${X(6.7)} ${Y(1.75)}L${X(6.85)} ${Y(1.4)}V${Y(0)}`, null, thick);
  A(7, `M${X(5.5)} ${Y(3.2)}H${X(6.3)}M${X(5.75)} ${Y(2.3)}V${Y(2.75)}M${X(6.05)} ${Y(2.3)}V${Y(2.75)}`, null, thick);
  A(7, `M${X(6.85)} ${Y(0)}H${X(7.8)}`, null, thick);
  { let aq = `M${X(7.8)} ${Y(0)}V${Y(2.6)}H${X(11.5)}V${Y(0)}`;
    const wq = 3.7/5; for (let k = 0; k < 5; k++) { const a1 = 7.8 + k*wq + .1, a2 = 7.8 + (k+1)*wq - .1; aq += `M${X(a1)} ${Y(0)}V${Y(1.3)}A${f((a2-a1)/2*s)} ${f((a2-a1)/2*s)} 0 0 1 ${X(a2)} ${Y(1.3)}V${Y(0)}`; }
    aq += `M${X(7.8)} ${Y(1.78)}H${X(11.5)}`;
    const wu = 3.7/9; for (let k = 0; k < 9; k++) { const a1 = 7.8 + k*wu + .07, a2 = 7.8 + (k+1)*wu - .07; aq += `M${X(a1)} ${Y(1.78)}V${Y(2.05)}A${f((a2-a1)/2*s)} ${f((a2-a1)/2*s)} 0 0 1 ${X(a2)} ${Y(2.05)}V${Y(1.78)}`; }
    aq += `M${X(7.8)} ${Y(2.42)}H${X(11.5)}`;
    A(7, aq, null, thick, 'aq'); }
  // 8 · la línea baja en vertical y se abre en cuatro junto al texto
  const r = 12, xa = x0 + skyW;
  const aP = `M${f(xa)} ${f(gy)}H${f(xe-r)}Q${f(xe)} ${f(gy)} ${f(xe)} ${f(gy+r)}`;
  const y1 = gy + (desk ? 60 : 48), br = (x, y) => `V${f(y)}C${f(x)} ${f(y+18)} ${f(x+vg)} ${f(y+12)} ${f(x+vg)} ${f(y+30)}`;
  A(8, aP + `V${f(H+40)}`, null, vw[0]);
  P[1][8].push({ d: aP + br(xe, y1) + `V${f(H+40)}`, w: vw[1] });
  P[2][8].push({ d: aP + br(xe, y1) + br(xe+vg, y1+45) + `V${f(H+40)}`, w: vw[2] });
  P[3][8].push({ d: aP + br(xe, y1) + br(xe+vg, y1+45) + br(xe+2*vg, y1+90) + `V${f(H+40)}`, w: vw[3] });
  const skC = x0 + skyW/2, fits = skyW <= W*.86;
  // zonas que se pueden tocar (coordenadas del paisaje) y el tramo dibujado que necesitan
  D.s = s; D.gy = gy; D.bulbs = bulbs; D.bellP = [cx1 - 1.25*s, gy - 2.78*s]; D.glass = gx.map(x => [x, gy]); D.clinkP = [cx3 - .1*s, gy - 2.05*s];
  D.sky = { x: x0 + 9.6*s, y: gy - 4.9*s, r: .5*s, x0, x1: x0 + skyW,
    stars: [[.6, 4.6, 1], [2.9, 4.3, .8], [4.6, 5.1, 1.1], [7.1, 4.7, .9], [8.4, 3.4, .8], [10.9, 4.1, 1], [11.6, 3.2, .7]].map(([a, b, k]) => [x0 + a*s, gy - b*s, k]) };
  D.zones = [{ k: 'star', x0, x1: x0 + skyW, y0: 60, y1: gy - 3*s, el: 'moon' },
             { k: 'moon', x0: x0 + 7.6*s, x1: x0 + 11.7*s, y0: gy - 3.2*s, y1: gy + 20, el: 'aq' },
             { k: 'bell', x0: cx1 - 2.1*s, x1: cx1 + 2.3*s, y0: gy - 5.4*s, y1: gy + 20, el: 'bell' },
             { k: 'confetti', x0: cx2 - 3.6*s, x1: cx2 + 3.8*s, y0: gy - 3.2*s, y1: gy + 20, el: 'lights' },
             { k: 'clink', x0: cx3 - 2.3*s, x1: cx3 + 2.6*s, y0: gy - 3.4*s, y1: gy + 20, el: 'gA0' }];
  D.camK = [0, cx1 - W/2, cx1 - W/2, cx2 - W/2, cx2 - W/2, cx3 - W/2, cx3 - W/2,
            fits ? skC - W/2 : x0 - W*.07, fits ? skC - W/2 : x0 + skyW - W*.93, xe - m];
  // DOM
  const sw = desk ? 1.5 : 1.3; let html = '';
  P.forEach((segs, pi) => segs.forEach(list => list.forEach(o => { html += `<path data-p="${pi}"${o.id ? ` data-id="${o.id}"` : ''} d="${o.d}"${o.tr ? ` transform="${o.tr}"` : ''} stroke-width="${o.w || sw}"/>`; })));
  drawG.innerHTML = html + [0,1,2,3].map(() => `<circle class="tip" r="${desk ? 3.2 : 2.8}" opacity="0"/>`).join('');
  const els = [...drawG.querySelectorAll('path')]; let n = 0;
  D.pens = P.map(segs => segs.map(list => list.map(o => { const el = els[n++], len = el.getTotalLength();
    el.style.strokeDasharray = `${len} ${len}`; el.style.strokeDashoffset = len; el.style.visibility = 'hidden'; return { el, len }; })));
  D.tips = [...drawG.querySelectorAll('.tip')]; D.last = -1;
  D.el = {}; drawG.querySelectorAll('[data-id]').forEach(e => { D.el[e.dataset.id] = e; });
  D.fxG = document.createElementNS(NS, 'g'); D.fxG.setAttribute('class', 'fx'); drawG.append(D.fxG);
  D.fx = { bell: -1, clink: -1, moon: -1, conf: [] };
}
/* Toques sobre los dibujos: la campana se balancea y suena, las luces sueltan confeti, las copas brindan */
const CONF = ['#8a4521', '#c9a77a', '#15120f', '#b5541c', '#e2cfa8'];
function drawTap(x, y) {
  if (!E.active || E.d <= 0 || !D.zones) return false;
  const ready = z => z.el === 'moon' ? D.fx.moon >= 0 : D.el[z.el] && D.el[z.el].style.visibility === 'visible';
  const wx = x + (D.cam || 0), z = D.zones.find(z => ready(z) && wx > z.x0 && wx < z.x1 && y > z.y0 && y < z.y1);
  if (!z) return false;
  const now = gsap.ticker.time;
  if (z.k === 'bell') D.fx.bell = now;
  if (z.k === 'moon') { if (D.fx.moon < 0) D.fx.moon = now; else D.fx.star = { t: now, x: D.sky.x0 + (Math.random()*.5 + .2)*(D.sky.x1 - D.sky.x0), y: D.sky.y - D.s*.6 + Math.random()*D.s*.8 }; }
  if (z.k === 'star') D.fx.star = { t: now, x: D.sky.x0 + (Math.random()*.5 + .2)*(D.sky.x1 - D.sky.x0), y: D.sky.y - D.s*.6 + Math.random()*D.s*.8 };
  if (z.k === 'clink') D.fx.clink = now;
  if (z.k === 'confetti') D.bulbs.forEach(b => { for (let k = 0; k < 12; k++) { const a = -Math.PI/2 + (Math.random() - .5)*2.4, v = 180 + Math.random()*320;
    D.fx.conf.push({ x: b.x, y: b.y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, r: Math.random()*360, vr: (Math.random() - .5)*900, c: CONF[(Math.random()*CONF.length)|0], w: 5 + Math.random()*5, t: now }); } });
  return true;
}
function fxTick(time, dt) {
  const F = D.fx; if (!F) return; const s = D.s; let h = '';
  // campana: péndulo amortiguado + ondas de sonido
  const ba = F.bell >= 0 ? time - F.bell : 99, bell = D.el.bell;
  if (bell) { const [px, py] = D.bellP, ang = ba < 3 ? 28*Math.sin(ba*7.5)*Math.exp(-ba*1.2) : 0; bell.setAttribute('transform', ang ? `rotate(${ang.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})` : ''); }
  if (ba < 2.2) for (let k = 0; k < 3; k++) { const a = ba - k*.22; if (a < 0) continue; const o = clamp(1 - a/1.3, 0, 1); if (!o) continue;
    const r = s*(.5 + a*1.3), [cx, cy] = [D.bellP[0], D.bellP[1] + .2*s], dx = Math.cos(.6)*r, dy = Math.sin(.6)*r;
    h += `<path d="M${(cx+dx).toFixed(1)} ${(cy-dy).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx+dx).toFixed(1)} ${(cy+dy).toFixed(1)}M${(cx-dx).toFixed(1)} ${(cy-dy).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(cx-dx).toFixed(1)} ${(cy+dy).toFixed(1)}" stroke-width="1.4" opacity="${o.toFixed(2)}"/>`; }
  // copas: se acercan, chocan y rebotan; destello en el punto de contacto
  const ca = F.clink >= 0 ? time - F.clink : 99, e = ca < 2 ? 12*Math.exp(-ca*4.2)*Math.sin(ca*15) : 0;
  [0, 1].forEach(k => { const [gx, gy] = D.glass[k], base = k ? -10 : 10, r = base + (k ? -e : e);
    ['gA', 'gB'].forEach(n => { const el = D.el[n + k]; if (el) el.setAttribute('transform', `rotate(${r.toFixed(2)} ${gx.toFixed(1)} ${gy.toFixed(1)})`); }); });
  if (ca > .08 && ca < .75) { const a = (ca - .08)/.67, [cx, cy] = D.clinkP;
    for (let k = 0; k < 8; k++) { const t = k*Math.PI/4 + .3, r0 = s*(.15 + a*.5), r1 = r0 + s*.25*(1 - a);
      h += `<path d="M${(cx + Math.cos(t)*r0).toFixed(1)} ${(cy + Math.sin(t)*r0).toFixed(1)}L${(cx + Math.cos(t)*r1).toFixed(1)} ${(cy + Math.sin(t)*r1).toFixed(1)}" stroke-width="1.5" opacity="${(1 - a).toFixed(2)}"/>`; } }
  // luna creciente que sube sobre Segovia, estrellas que titilan y estrella fugaz al tocar
  if (F.moon >= 0 && (E.d < 6.9 || E.d >= 9)) F.moon = -1;
  const m = F.moon >= 0 ? clamp((time - F.moon)/.9, 0, 1)*clamp((9 - E.d)/.7, 0, 1) : 0;
  if (m > .01 && D.sky) { const K = D.sky, my = K.y + (1 - smooth(m))*s*.9, r = K.r;
    h += `<circle cx="${K.x.toFixed(1)}" cy="${my.toFixed(1)}" r="${(r*2.4).toFixed(1)}" fill="#e9cf9c" opacity="${(m*.12).toFixed(3)}" stroke="none"/><circle cx="${K.x.toFixed(1)}" cy="${my.toFixed(1)}" r="${(r*1.55).toFixed(1)}" fill="#e9cf9c" opacity="${(m*.16).toFixed(3)}" stroke="none"/>`;
    h += `<path class="moon" d="M${(K.x + r*.2).toFixed(1)} ${(my - r).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(K.x + r*.2).toFixed(1)} ${(my + r).toFixed(1)}A${(r*.78).toFixed(1)} ${(r*.78).toFixed(1)} 0 1 1 ${(K.x + r*.2).toFixed(1)} ${(my - r).toFixed(1)}Z" opacity="${m.toFixed(3)}"/>`;
    K.stars.forEach(([x, y, k], j) => { const o = m*(.55 + .45*Math.sin(time*(1.3 + j*.4) + j*2)), a = s*.09*k;
      h += `<path class="star" d="M${(x - a).toFixed(1)} ${y.toFixed(1)}H${(x + a).toFixed(1)}M${x.toFixed(1)} ${(y - a).toFixed(1)}V${(y + a).toFixed(1)}" opacity="${o.toFixed(2)}"/>`; });
    const st = D.fx.star; if (st && time - st.t < 1.1) { const a = (time - st.t)/1.1, L = s*2.2, x = st.x + a*s*3, y = st.y + a*s*1.2;
      h += `<path class="star" d="M${x.toFixed(1)} ${y.toFixed(1)}L${(x - L*(1 - a*.5)).toFixed(1)} ${(y - L*.4*(1 - a*.5)).toFixed(1)}" stroke-width="1.6" opacity="${(Math.sin(a*Math.PI)).toFixed(2)}"/>`; } }
  // confeti: gravedad, rozamiento y giro
  if (F.conf.length) { F.conf = F.conf.filter(c => time - c.t < 3 && c.y < D.gy + 30);
    F.conf.forEach(c => { c.vy += 700*dt; c.vx *= Math.exp(-1.8*dt); c.vy *= Math.exp(-.9*dt); c.x += c.vx*dt; c.y += c.vy*dt; c.r += c.vr*dt;
      h += `<rect x="${(c.x - c.w/2).toFixed(1)}" y="${(c.y - c.w/4).toFixed(1)}" width="${c.w.toFixed(1)}" height="${(c.w/2).toFixed(1)}" fill="${c.c}" transform="rotate(${c.r.toFixed(0)} ${c.x.toFixed(1)} ${c.y.toFixed(1)})" opacity="${clamp(3 - (time - c.t), 0, 1).toFixed(2)}"/>`; }); }
  if (h || D.fxG.childElementCount) D.fxG.innerHTML = h;
}
function renderDrawing() {
  if (D.last === E.d) return; D.last = E.d;
  const d = clamp(E.d, 0, 9), si = Math.min(Math.floor(d), 8), fr = d - si;
  D.pens.forEach((segs, pi) => { let head = null;
    segs.forEach((list, sg) => { const tot = list.reduce((a, o) => a + o.len, 0); let L = sg < si ? tot : sg > si ? 0 : fr*tot;
      list.forEach(o => { const sh = clamp(L, 0, o.len); L -= o.len;
        o.el.style.visibility = sh > .5 ? 'visible' : 'hidden'; o.el.style.strokeDashoffset = o.len - sh;
        if (sh > .5 && sh < o.len - .5) head = [o.el, sh]; }); });
    const tip = D.tips[pi];
    if (head && d < 9) { let pt = head[0].getPointAtLength(head[1]); const t = head[0].transform.baseVal.consolidate(); if (t) pt = pt.matrixTransform(t.matrix);
      tip.setAttribute('cx', pt.x); tip.setAttribute('cy', pt.y); tip.setAttribute('opacity', 1); } else tip.setAttribute('opacity', 0);
  });
  const K = D.camK, cam = D.cam = d > 0 ? lerp(K[si], K[si+1], smooth(fr)) : 0;
  svgEl.style.transform = cam ? `translate3d(${(-cam).toFixed(1)}px,0,0)` : '';
}
const P = {}; let desk = true, TL = null, DBG = null;

function layout() {
  const W = stage.clientWidth, H = stage.clientHeight;
  desk = matchMedia('(min-width: 900px)').matches; E.W = W; E.H = H;
  eng.layout(W, H, desk);
  buildDrawing(W, H, desk, eng.G);
  const lw = logo.offsetWidth, lh = logo.offsetHeight, sl = $('#slot');
  sl.style.aspectRatio = `${lw} / ${lh}`;
  const r = stage.getBoundingClientRect(), hr = sl.getBoundingClientRect();
  P.home = { x: hr.left - r.left, y: hr.top - r.top, s: hr.width / lw };
  const cw = desk ? Math.min(W*.6, 1040) : W*.84;
  P.center = { x: (W - cw)/2, y: H*.5 - lh*cw/lw/2, s: cw/lw };
  const pad = desk ? 28 : 18, hw = desk ? 150 : 112;
  P.head = { x: pad, y: pad + (44 - lh*hw/lw)/2, s: hw/lw };
  const u = Math.min(W, H)/100, S = CONFIG.strings;
  media.style.setProperty('--bv', `${S.violin.gap*u*4.6}px`);
  media.style.setProperty('--bb', `${S.bass.gap*u*4.1}px`);
}
const bandW = ph => { const u = Math.min(E.W, E.H)/100, S = CONFIG.strings;
  return ph === 1 ? S.violin.gap*u*10 + u*10 : ph === 2 ? S.bass.gap*u*5.7 + u*8 : E.W; };
const bandX = ph => ph === 3 ? 0 : cxFor(ph, E.W, desk) - bandW(ph)/2;

function build(isDesk) {
  const S = CONFIG.scenes;
  $('#intro').style.height = (isDesk ? CONFIG.scroll.desk : CONFIG.scroll.mob) + 'vh';
  layout();
  const cols = gsap.utils.toArray('.col');
  const wm = gsap.utils.toArray('.wm .ln>span');
  const inst = k => $(`.inst[data-k="${k}"]`), tex = k => $(`.tex[data-k="${k}"]`);

  gsap.set(wm, { yPercent: 110 });
  gsap.set('.inst h3>span', { yPercent: 110, autoAlpha: 0 });
  gsap.set('.inst p, .inst small', { autoAlpha: 0 });
  gsap.set(media, { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set(gal, { clipPath: 'inset(0% 0% 0% 0%)' });
  gsap.set('.tex', { autoAlpha: 0 });

  const drift = cols.map((c, i) => gsap.fromTo(c.firstElementChild, { yPercent: -25 },
    { yPercent: -25 + (i % 2 ? 1 : -1) * 8, duration: 14 + i*3, ease: 'sine.inOut', repeat: -1, yoyo: true }));

  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    trigger: '#intro', start: 'top top', end: 'bottom bottom', scrub: CONFIG.mode === 'fluido' ? CONFIG.fluid.scrub : CONFIG.scrub,
    invalidateOnRefresh: true, markers: CONFIG.markers,
    snap: CONFIG.snap.on && CONFIG.mode === 'escenas' ? {
      snapTo: (v, self) => {
        const pts = [0, ...Object.keys(tl.labels).filter(l => l.startsWith('rest-')).map(l => tl.labels[l]/tl.duration()), 1];
        return ScrollTrigger.snapDirectional(pts)(v, self.direction);
      },
      duration: { min: CONFIG.snap.min, max: CONFIG.snap.max }, delay: CONFIG.snap.delay, ease: 'power2.inOut', inertia: false
    } : false,
    onUpdate: self => {
      E.kick = Math.max(E.kick, Math.min(1, Math.abs(self.getVelocity())/2600));
      const inHero = tl.time() < tl.labels['brand-center'];
      gal.classList.toggle('rest', !inHero); drift.forEach(d => inHero ? d.resume() : d.pause());
      if (DBG) DBG(tl, self.progress);
    } } });
  const ft = (t, f, to, pos) => tl.fromTo(t, f, { ...to, immediateRender: false }, pos);
  const hold = (l, d) => { tl.addLabel(l); tl.to({}, { duration: d }, l); };
  const instIn = (k, pos, D) => { tl.to(inst(k).querySelector('h3>span'), { yPercent: 0, autoAlpha: 1, duration: D*.3, ease: 'power3.out' }, pos);
    tl.to(inst(k).querySelectorAll('p,small'), { autoAlpha: 1, duration: D*.2 }, `<+=${D*.1}`); };
  const instOut = (k, pos, D) => { tl.to(inst(k).querySelector('h3>span'), { yPercent: -110, autoAlpha: 0, duration: D*.2, ease: 'power2.in' }, pos);
    tl.to(inst(k).querySelectorAll('p,small'), { autoAlpha: 0, duration: D*.15 }, '<'); };

  hold('hero', S.hero);

  // Galería → marca
  const d = S.gallery; hold('gallery-transition', d);
  tl.fromTo(logo, { x: () => P.home.x, y: () => P.home.y, scale: () => P.home.s },
    { x: () => P.center.x, y: () => P.center.y, scale: () => P.center.s, duration: d, ease: 'power2.inOut' }, 'gallery-transition');
  const mid = 1;
  cols.forEach((c, i) => tl.to(c, { y: () => innerHeight * (i % 2 ? .22 : -.28) * (isDesk ? 1 : 1.3), x: (i - mid) * (isDesk ? 50 : 30), duration: d, ease: 'power1.in' }, 'gallery-transition'));
  tl.to(gal, { clipPath: isDesk ? 'inset(0% 0% 0% 100%)' : 'inset(0% 0% 100% 0%)', duration: d*.85, ease: 'power2.inOut' }, `gallery-transition+=${d*.15}`);

  hold('brand-center', S.center);
  tl.set('.hero', { autoAlpha: 0 }, 'brand-center');
  hold('brand-header', S.header);
  ft(logo, { y: () => P.center.y, autoAlpha: 1 }, { y: () => P.center.y - innerHeight*.32, autoAlpha: 0, duration: S.header*.8, ease: 'power2.in' }, 'brand-header');
  // las cuerdas nacen desde abajo mientras el logo sube a la cabecera
  ft(E, { p: 0 }, { p: 1, duration: S.header*1.3, ease: 'power2.out' }, 'brand-header');

  // Música para tu boda + nacen las cuerdas
  const W1 = S.wedding; hold('wedding-music', W1);
  tl.to(wm, { yPercent: 0, duration: W1*.4, stagger: W1*.1, ease: 'power3.out' }, 'wedding-music-=' + S.header*.15);
  tl.set(media, { width: () => bandW(1), x: () => bandX(1) }, 'wedding-music');
  tl.addLabel('rest-wedding', `wedding-music+=${W1*.6}`);

  // Violín
  const V = S.violin; hold('violin', V);
  tl.to(wm, { yPercent: -110, autoAlpha: 0, duration: V*.3, stagger: V*.05, ease: 'power2.in' }, 'violin');
  tl.to(bg, { backgroundColor: COL.night, duration: V*.35 }, `violin+=${V*.1}`);
  tl.to(svgEl, { '--sc': COL.steel, duration: V*.35 }, '<');
  tl.to(topEl, { '--lc': COL.bone, '--hb': COL.night, duration: V*.35 }, '<');
  tl.to(tex(1), { autoAlpha: 1, duration: .01 }, 'violin');
  tl.to(media, { clipPath: 'inset(0% 0% 0% 0%)', duration: V*.45, ease: 'power2.inOut' }, `violin+=${V*.15}`);
  instIn(1, `violin+=${V*.35}`, V);
  tl.addLabel('rest-violin', `violin+=${V*.8}`);

  // Contrabajo
  const B = S.bass; hold('double-bass', B);
  instOut(1, 'double-bass', B);
  ft(E, { p: 1 }, { p: 2, duration: B*.55, ease: 'power2.inOut' }, `double-bass+=${B*.05}`);
  ft(media, { width: () => bandW(1), x: () => bandX(1) }, { width: () => bandW(2), x: () => bandX(2), duration: B*.55, ease: 'power2.inOut' }, '<');
  tl.to(tex(2), { autoAlpha: 1, duration: B*.3 }, `<+=${B*.1}`);
  instIn(2, `double-bass+=${B*.4}`, B);
  tl.addLabel('rest-bass', `double-bass+=${B*.8}`);

  // Piano
  const Pd = S.piano; hold('piano', Pd);
  instOut(2, 'piano', Pd);
  // 1) las cuatro cuerdas se multiplican, todavía sin piano
  ft(E, { p: 2 }, { p: 3, duration: Pd*.45, ease: 'power2.inOut' }, `piano+=${Pd*.05}`);
  tl.to(media, { autoAlpha: 0, duration: Pd*.2 }, `piano+=${Pd*.05}`);
  // 2) después aparece el piano: teclado, martillos, madera y nombre
  ft(E, { k: 0 }, { k: 1, duration: Pd*.25, ease: 'power2.out' }, `piano+=${Pd*.55}`);
  tl.set(media, { width: () => bandW(3), x: 0 }, `piano+=${Pd*.5}`);
  tl.set(tex(1), { autoAlpha: 0 }, `piano+=${Pd*.5}`);
  tl.set(tex(2), { autoAlpha: 0 }, `piano+=${Pd*.5}`);
  tl.to(tex(3), { autoAlpha: 1, duration: .01 }, `piano+=${Pd*.5}`);
  tl.to(media, { autoAlpha: 1, duration: Pd*.25 }, `piano+=${Pd*.55}`);
  instIn(3, `piano+=${Pd*.62}`, Pd);
  tl.addLabel('rest-piano', `piano+=${Pd*.95}`);

  // Pentagrama
  const St = S.staff; hold('musical-staff', St);
  instOut(3, 'musical-staff', St);
  tl.to(media, { clipPath: 'inset(0% 0% 100% 0%)', duration: St*.35, ease: 'power2.inOut' }, `musical-staff+=${St*.05}`);
  tl.to(bg, { backgroundColor: COL.bone, duration: St*.3 }, '<');
  tl.to(svgEl, { '--sc': COL.ink, duration: St*.3 }, '<');
  tl.to(topEl, { '--lc': COL.ink, '--hb': COL.bone, duration: St*.3 }, '<');
  ft(E, { p: 3 }, { p: 4, duration: St*.35, ease: 'power2.inOut' }, `musical-staff+=${St*.05}`);
  // la música se escribe nota a nota con el scroll
  tl.addLabel('music-start', `musical-staff+=${St*CONFIG.music.at}`);
  ft(E, { n: 0 }, { n: 1, duration: St*CONFIG.music.length, ease: 'none' }, 'music-start');
  instIn(4, `musical-staff+=${St*CONFIG.music.at}`, St*.5);
  tl.addLabel('rest-staff', `musical-staff+=${St*.95}`);

  // Hilo conductor hacia el resto de la web
  // Ceremonia religiosa: el pentagrama se recoge en dos líneas, bajan en diagonal y dibujan la iglesia
  const R = S.religious; hold('religious', R);
  instOut(4, 'religious', R*.6);
  ft(E, { p: 4 }, { p: 5, duration: R*.22, ease: 'power2.inOut' }, 'religious');
  ft(E, { d: 0 }, { d: 1, duration: R*.3, ease: 'none' }, `religious+=${R*.18}`);
  ft(E, { d: 1 }, { d: 2, duration: R*.42, ease: 'none' }, `religious+=${R*.48}`);
  instIn(5, `religious+=${R*.6}`, R*.6);
  // Ceremonia civil
  const C = S.civil; hold('civil', C);
  instOut(5, 'civil', C*.6);
  ft(E, { d: 2 }, { d: 3, duration: C*.32, ease: 'none' }, 'civil');
  ft(E, { d: 3 }, { d: 4, duration: C*.45, ease: 'none' }, `civil+=${C*.32}`);
  instIn(6, `civil+=${C*.45}`, C*.6);
  // Cóctel
  const K = S.cocktail; hold('cocktail', K);
  instOut(6, 'cocktail', K*.6);
  ft(E, { d: 4 }, { d: 5, duration: K*.32, ease: 'none' }, 'cocktail');
  ft(E, { d: 5 }, { d: 6, duration: K*.45, ease: 'none' }, `cocktail+=${K*.32}`);
  instIn(7, `cocktail+=${K*.45}`, K*.6);
  // Desde Segovia: dos líneas se funden en una y dibujan el perfil de la ciudad
  const Sg = S.segovia; hold('segovia', Sg);
  instOut(7, 'segovia', Sg*.5);
  ft(E, { d: 6 }, { d: 7, duration: Sg*.3, ease: 'none' }, 'segovia');
  ft(E, { d: 7 }, { d: 8, duration: Sg*.55, ease: 'none' }, `segovia+=${Sg*.3}`);
  instIn(8, `segovia+=${Sg*.45}`, Sg*.6);
  // Salida: la línea baja, se abre en cuatro y acompaña al texto
  const Nx = S.next; hold('next-section', Nx);
  instOut(8, 'next-section', Nx*.5);
  ft(E, { d: 8 }, { d: 9, duration: Nx, ease: 'none' }, 'next-section');

  // resto de la página: aparece con suavidad al entrar
  gsap.utils.toArray('svg.fig').forEach(svg => { const o = { q: 0 };
    gsap.to(o, { q: 1, ease: 'none', onUpdate: () => setFig(svg, o.q),
      scrollTrigger: { trigger: svg, start: 'top 72%', end: 'bottom 40%', scrub: true } }); });
  // trío: las tres filas a la vez; al bajar, cada foto se descubre de abajo arriba y su texto entra después
  gsap.utils.toArray('.rw .row').forEach(row => { const px = row.querySelector('.pfx'), img = px.querySelector('img'), txt = row.querySelectorAll(':scope > h3, :scope > div:not(.pf)');
    gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } })
      .fromTo(px, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'power3.out' })
      .fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.3, ease: 'power2.out' }, 0)
      .fromTo(txt, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .08, ease: 'power2.out' }, .35); });
  gsap.utils.toArray('.nx > h2, .nx > p, .nx > small, .end > *').forEach(el => gsap.from(el, { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
  eng.draw(E.p, E.n, 0, 0, E.k);
  return tl;
}

/* ============================================================
   Versión reduced-motion: estática y completa
   ============================================================ */
function buildStatic() {
  const box = $('#rmv'); if (box.dataset.done) return; box.dataset.done = '1';
  const tiles = PH.flat().slice(0, 8).map(t => tileHTML(t, 0)).join('');
  const txt = k => $(`.inst[data-k="${k}"] p`)?.textContent ?? "";
  const names = ['Violín', 'Contrabajo', 'Piano', 'Una sola música.'];
  box.innerHTML = `<div class="rmg">${tiles}</div><h2>Música para tu boda.</h2><div class="rmf">${names.map((n, i) =>
    `<figure><svg style="--sc:${i < 3 ? COL.steel : COL.ink}" class="strings" aria-hidden="true"></svg><h3>${n}</h3><p>${txt(i+1)}</p></figure>`).join('')}</div>`;
  box.querySelectorAll('svg.strings').forEach((s, i) => { s.style.position = 'static';
    const e = makeEngine(s); e.layout(400, 520, false); e.draw(i + 1, i === 3 ? 1 : 0, null, 0, 1); });
}

/* ============================================================
   matchMedia: timelines separadas y limpieza al cambiar
   ============================================================ */
/* Trío: ilustración clara del instrumento → la foto se abre en franjas desde cada cuerda */
function halftone(W, H, k) { // foto genérica provisional en semitono
  let c = ''; const cell = 7.5;
  for (let y = cell/2; y < H; y += cell) for (let x = cell/2 + ((y/cell|0)%2)*cell/2; x < W; x += cell) {
    const nx = x/W, ny = y/H, ox = [0, .06, -.05][k];
    let I = .12 + .25*ny + .55*Math.exp(-((nx-.52-ox)**2/.035 + (ny-.36)**2/.022)) + .5*Math.exp(-((nx-.5-ox)**2/.11 + (ny-.9)**2/.05)) - .1*nx;
    I = clamp(I, 0, 1); const r = cell*.55*Math.sqrt(I); if (r > .35) c += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`; }
  return c;
}
const PHOTOS = { 1: 'images/marina-alba.jpg', 2: 'images/marina-cuerdo.jpg', 3: 'images/andrea-garcia.jpg' };
function instFigure(svg) {
  const ph = +svg.dataset.ph, W = 300, H = 400, u = Math.min(W, H)/100, S = CONFIG.strings, BG = '#16120f';
  let bg = `<rect width="${W}" height="${H}" fill="${BG}"/>`;
  if (ph < 3) { const g = (ph === 1 ? S.violin.gap : S.bass.gap)*u, bw = ph === 1 ? g*10 + u*10 : g*5.7 + u*8, bd = ph === 1 ? g*4.6 : g*4.1;
    bg += `<rect x="${W/2 - bw/2}" width="${bw}" height="${H}" fill="${ph === 1 ? '#8a4521' : '#57301a'}"/><rect x="${W/2 - bd/2}" width="${bd}" height="${H}" fill="#0d0a08"/>`; }
  else bg += `<rect width="${W}" height="${H}" fill="#1f1915"/>`;
  const e = makeEngine(svg); e.layout(W, H, false); e.draw(ph, 0, null, 0, 1);
  const g0 = document.createElementNS(NS, 'g'); g0.innerHTML = bg; svg.prepend(g0);
  // posiciones de las cuerdas → franjas
  const G = e.G, xs = ph === 3 ? Array.from({ length: N }, (_, i) => W/2 + (i - (N-1)/2)*G.pg) : [0,1,2,3].map(i => key(ph, i, W, H, false, G).ax);
  const edges = xs.map((x, i) => [i ? (xs[i-1] + x)/2 : 0, i < xs.length - 1 ? (x + xs[i+1])/2 : W]);
  const id = `fc${ph}`;
  const ph_ = document.createElementNS(NS, 'g'); ph_.setAttribute('class', 'ph');
  ph_.innerHTML = `<defs><clipPath id="${id}">${xs.map(x => `<rect x="${x}" y="0" width="0" height="${H}"/>`).join('')}</clipPath></defs>
    <g clip-path="url(#${id})"><rect width="${W}" height="${H}" fill="${BG}"/>${PHOTOS[ph]
      ? `<image href="${PHOTOS[ph]}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`
      : `${halftone(W, H, ph - 1)}<rect x="10" y="${H-30}" width="118" height="20" fill="#e7e0d3"/><text x="18" y="${H-16}">Fotografía pendiente</text>`}</g>`;
  svg.append(ph_);
  const over = svg.querySelector('.str').cloneNode(true); svg.append(over);
  svg._fig = { rects: [...ph_.querySelectorAll('clipPath rect')].map((el, i) => ({ el, c: xs[i], L: edges[i][0], R: edges[i][1] })), over };
  setFig(svg, 0);
}
function setFig(svg, q) {
  const F = svg._fig; if (!F) return; const t = smooth(clamp(q/.75, 0, 1));
  F.rects.forEach(o => { o.el.setAttribute('x', lerp(o.c, o.L, t).toFixed(2)); o.el.setAttribute('width', (t*(o.R - o.L)).toFixed(2)); });
  F.over.setAttribute('opacity', (1 - clamp((q - .6)/.4, 0, 1)).toFixed(3));
}
document.querySelectorAll('svg.fig').forEach(instFigure);

let mm;
function setup() {
  mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899.98px)', rm: '(prefers-reduced-motion: reduce)' }, ctx => {
    const { desk: isDesk, rm } = ctx.conditions;
    if (rm) { buildStatic(); document.querySelectorAll('svg.fig').forEach(f => setFig(f, 1)); return; }
    TL = build(isDesk);
    ScrollTrigger.addEventListener('refreshInit', layout);
    return () => { ScrollTrigger.removeEventListener('refreshInit', layout); E.p = 0; E.n = 0; E.k = 0; E.d = 0; D.last = -1; svgEl.style.transform = ''; };
  });
}
setup();

let lenis = null;
gsap.ticker.add(t => { if (lenis) lenis.raf(t*1000); });
gsap.ticker.lagSmoothing(0);
const rebuild = () => { const y = scrollY; mm.revert(); setup(); ScrollTrigger.refresh(); window.scrollTo(0, y); };
const scrollToY = y => lenis ? lenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo(0, y);
function setMode(m, rebuildNow = true) {
  CONFIG.mode = m;
  if (m === 'fluido' && !lenis) {
    const F = CONFIG.fluid;
    lenis = new Lenis({ duration: F.duration, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
  } else if (m !== 'fluido' && lenis) { lenis.destroy(); lenis = null; }
  if (rebuildNow) rebuild();
}
setMode(CONFIG.mode, CONFIG.mode === 'fluido');

new IntersectionObserver(es => { E.active = es[0].isIntersecting; }).observe($('#intro'));
{ const mini = $('#mini'); let last = scrollY;
  const after = () => { const st = TL && TL.scrollTrigger; return st ? st.start + (st.end - st.start)*TL.labels['wedding-music']/TL.duration() : innerHeight*1.5; };
  addEventListener('scroll', () => { const y = scrollY, dy = y - last; if (Math.abs(dy) < 4) return; last = y;
    mini.classList.toggle('on', dy < 0 && y > after()); }, { passive: true });
  mini.addEventListener('focusin', () => mini.classList.add('on')); }
const TOUCH = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, t: 0, moved: false, down: null, last: 0 };
{ const T = TOUCH;
  const at = (x, y) => { const now = performance.now(), dt = Math.max(8, now - T.t)/1000; T.vx = (x - T.x)/dt; T.vy = (y - T.y)/dt; T.px = T.x; T.py = T.y; T.x = x; T.y = y; T.t = now; T.moved = true; };
  const start = (x, y) => { T.x = T.px = x; T.y = T.py = y; T.t = performance.now(); T.down = { x, y, t: T.t }; };
  const end = (x, y) => { const d = T.down; T.down = null; if (d && performance.now() - d.t < 280 && Math.hypot(x - d.x, y - d.y) < 10 && ((canPlay() && eng.tap(x, y)) || drawTap(x, y))) buzz(); };
  addEventListener('touchstart', e => { const t = e.touches[0]; start(t.clientX, t.clientY); }, { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; at(t.clientX, t.clientY); }, { passive: true });
  addEventListener('touchend', e => { const t = e.changedTouches[0]; end(t.clientX, t.clientY); }, { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') at(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') start(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse') end(e.clientX, e.clientY); }, { passive: true }); }
const canPlay = () => E.active && E.d === 0 && E.p > .6 && E.p < 3.6 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = () => { const now = performance.now(); if (now - TOUCH.last > 70) { TOUCH.last = now; try { navigator.vibrate && navigator.vibrate(6); } catch (e) {} } };
let lastT = 0;
gsap.ticker.add(time => { if (!E.active) return; E.kick *= .93;
  const T = TOUCH; if (T.moved && canPlay() && eng.swipe(T.px, T.py, T.x, T.y, T.vx, T.vy)) buzz(); T.moved = false;
  eng.step(Math.min(.05, time - lastT || 1/60)); lastT = time;
  eng.draw(E.p, E.n, time, E.kick, E.k); renderDrawing(); fxTick(time, Math.min(.05, gsap.ticker.deltaRatio()/60)); });
document.fonts && Promise.all([document.fonts.ready, document.fonts.load('40px "Noto Music"', '\u{1D11E}'), document.fonts.load('800 100px "Archivo Variable"', 'seleggio')]).then(() => ScrollTrigger.refresh());

/* ============================================================
   Modo debug: añade #debug a la URL (no aparece en producción)
   ============================================================ */
if (location.hash === '#debug') {
  const d = document.createElement('div'); d.className = 'dbg';
  d.innerHTML = `<div class="dbg-row"><b id="dbL">hero</b><span id="dbP">0%</span></div><div class="dbg-bar"><i id="dbB"></i></div>
  <div class="dbg-btns">${LABELS.map(l => `<button data-l="${l}">${l}</button>`).join('')}</div>
  <div class="dbg-btns"><button id="dbR">Reiniciar</button><button id="dbM">Markers</button></div>
  <label>Vibración <input id="dbV" type="range" min="0" max="3" step=".1" value="1"></label>
  <label>Grosor <input id="dbW" type="range" min=".3" max="3" step=".1" value="1"></label>
  <label>Scrub <input id="dbS" type="range" min="0" max="3" step=".1" value="${CONFIG.scrub}"></label>`;
  document.body.append(d);
  const go = l => { if (!TL) return; const st = TL.scrollTrigger; scrollToY(st.start + (st.end - st.start) * TL.labels[l] / TL.duration()); };
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l) go(b.dataset.l);
    if (b.id === 'dbR') scrollToY(0);
    if (b.id === 'dbM') { CONFIG.markers = !CONFIG.markers; b.classList.toggle('on', CONFIG.markers); rebuild(); } });
  $('#dbV').addEventListener('input', e => CONFIG.vibMul = +e.target.value);
  $('#dbW').addEventListener('input', e => CONFIG.widthMul = +e.target.value);
  $('#dbS').addEventListener('change', e => { CONFIG.scrub = +e.target.value; rebuild(); });
  DBG = (tl, pr) => { const t = tl.time(); let cur = 'hero';
    for (const l of LABELS) if (tl.labels[l] <= t + 1e-4) cur = l;
    $('#dbL').textContent = cur; $('#dbP').textContent = Math.round(pr*100) + '%'; $('#dbB').style.width = pr*100 + '%';
    d.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === cur)); };
}
};

// Arranca cuando la tipografía del logo está lista (máximo 1,5 s), para medirlo con su ancho real
Promise.race([
  document.fonts ? document.fonts.load('800 100px "Archivo Variable"', 'seleggio') : Promise.resolve(),
  new Promise(r => setTimeout(r, 1500))
]).finally(start);

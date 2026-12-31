// Contacto: las cuatro cuerdas del margen bajan y giran una a una
// para convertirse en las líneas que separan las vías de contacto.
// La más fina (la de la derecha) gira primero; así nunca se cruzan.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const NS = 'http://www.w3.org/2000/svg';
const next = document.querySelector('.next');
const svg = next && next.querySelector('.cuerdas');
const list = next && next.querySelector('.vias');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const mob = matchMedia('(max-width: 899.98px)');

// Mismas posiciones y grosores que las cuerdas del margen (.next::before)
const STRINGS = () => mob.matches
  ? { left: 11, off: [0, 7.2, 14.4, 21.6], w: [1.9, 1.45, 1.1, .8] }
  : { left: 19, off: [0, 7.25, 14.45, 21.6], w: [2.1, 1.6, 1.2, .9] };

let paths = [], lens = [], st = null, prog = 0;

function build() {
  if (!svg || !list) return;
  const items = [...list.children];
  if (!items.length) return;
  const nb = next.getBoundingClientRect(), lb = list.getBoundingClientRect();
  const ys = items.map(li => li.getBoundingClientRect().top - nb.top);
  ys.push(items[items.length - 1].getBoundingClientRect().bottom - nb.top);
  const right = lb.right - nb.left, S = STRINGS();
  const k = Math.min(ys.length, 4);                // separadores que se pueden dibujar
  const y0 = ys[0] - Math.max(48, innerHeight * .08); // donde acaban las cuerdas del margen
  next.style.setProperty('--fin', `${nb.height - y0}px`);
  svg.setAttribute('viewBox', `0 0 ${nb.width} ${nb.height}`);
  svg.replaceChildren();
  paths = []; lens = [];
  for (let s = 3; s >= 0; s--) {                   // de la cuerda derecha a la izquierda
    const j = 3 - s, x = S.left + S.off[s] + S.w[s] / 2, r = 14;
    const p = document.createElementNS(NS, 'path');
    let d;
    if (j < k) { const y = ys[j]; d = `M${x} ${y0 - 4}V${y - r}Q${x} ${y} ${x + r} ${y}H${right}`; }
    else d = `M${x} ${y0 - 4}V${ys[k - 1]}`;            // sin separador: baja y termina con las demás
    p.setAttribute('d', d);
    p.setAttribute('stroke-width', S.w[s]);
    svg.appendChild(p);
    paths.push(p); lens.push(p.getTotalLength());
  }
  render(prog);
}

// Cada cuerda empieza a girar un poco después que la anterior
function render(t) {
  prog = t;
  const n = paths.length, lag = .18;
  paths.forEach((p, i) => {
    const a = i * lag, e = Math.min(1, Math.max(0, (t - a) / (1 - lag * (n - 1))));
    const len = lens[i];
    p.style.strokeDasharray = `${len} ${len + 2}`;
    p.style.strokeDashoffset = `${len * (1 - e)}`;
  });
}

function setup() {
  if (!svg || !list) return;
  next.classList.add('con-cuerdas');
  build();
  if (reduce.matches) { render(1); return; }
  st = ScrollTrigger.create({
    trigger: list, start: 'top bottom', end: 'bottom 62%', scrub: .6,
    onUpdate: self => render(self.progress),
    onRefresh: self => { build(); render(self.progress); },
  });
  // las vías y el pie entran como el resto de textos de la web
  gsap.utils.toArray('.via').forEach((el, i) => gsap.from(el, {
    autoAlpha: 0, y: 14, duration: .7, ease: 'power2.out', delay: i * .06,
    scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  gsap.utils.toArray('.mas, .premios, .pie > *').forEach(el => gsap.from(el, {
    autoAlpha: 0, y: 40, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 94%', once: true } }));
}

setup();
let rt;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 120); });
document.fonts && document.fonts.ready.then(build);
reduce.addEventListener('change', () => location.reload());

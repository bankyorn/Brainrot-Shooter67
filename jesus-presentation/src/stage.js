// Runs the show: moves the light between scenes, brings text in and out, listens to keys, clicker, touch and wheel.
(async () => {
const $ = id => document.getElementById(id), copy = $('copy'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const tall = () => innerWidth < innerHeight * .9;
const light = await window.Light($('light'), window.ART).catch(e => { console.error(e); return null; });
document.body.classList.toggle('flat', !light);
const EASE = {
  soft: t => t * t * t * (t * (6 * t - 15) + 10),
  cut: () => 1,
  roll: t => t < .24 ? .05 * (t / .24) ** 2 : .05 + .95 * (k => k * k * (3 - 2 * k))((t - .24) / .76) // heavy: strains first, then goes
};
const goal = s => ({...BASE, ...s.light, ...(tall() ? s.tallScreen : null)});
let at = -1, now = {...BASE, ...goal(SCENES[0]), lit: 0, ri: 0, wk: 0, yaw: -.30}, legs = [], began = 0, settled = 0, shown = now;

const ticks = $('ticks');
for (let i = 1; i <= TOTAL; i++) ticks.append(document.createElement('i'));

function go(i, instant) {
  i = Math.max(0, Math.min(SCENES.length - 1, i));
  if (i === at) return;
  const forward = i > at, first = at < 0, s = SCENES[i], end = goal(s);
  if (!first) Type.leave(copy);
  at = i;
  // plan the legs from where the light is right now
  legs = [];
  let from = {...shown};
  const add = (ms, to, ease = 'soft') => { legs.push({ms: calm.matches ? Math.min(ms, 250) : ms, from, to, ease: EASE[ease]}); from = to; };
  if (forward && s.path) {
    const begin = {...s.start, ...(tall() ? s.tallStart : null)};
    for (const [ms, step, jump, ease] of s.path) {
      if (step === null) add(ms, end, ease);
      else if (jump) { from = {...from, ...jump, ...begin}; add(ms, {...from, ...step}, 'soft'); }
      else { const to = {...from, ...step}; if (tall()) for (const k in step) if (k in (s.tallScreen || {})) to[k] = end[k]; add(ms, to, ease); }
    }
  } else add(first ? 4600 : forward ? 3800 : 2200, end);
  began = performance.now();
  Type.build(copy, s);
  Type.enter(copy, first ? 2200 : !forward ? 900 : s.textAt || 1900);
  $('label').textContent = s.label || '';
  $('name').textContent = s.name;
  [...ticks.children].forEach((t, k) => t.className = k + 1 === s.id ? 'on' : SCENES.some(x => x.id === k + 1) ? 'has' : '');
  $('prev').disabled = i === 0; $('next').disabled = i === SCENES.length - 1;
  if (instant) finish();
}
const total = () => legs.reduce((a, l) => a + l.ms, 0);
const moving = () => performance.now() - began < Math.max(total(), SCENES[at].textAt || 0) - 150;
function finish() { began = performance.now() - total() - 1; Type.finish(); }
// a press during a move jumps to its end, so the speaker never waits
function next() { if (at >= 0 && moving()) finish(); else go(at + 1); }
function prev() { go(at - 1); }

function frame(t) {
  requestAnimationFrame(frame);
  let e = t - began, l = null;
  for (l of legs) { if (e < l.ms || l === legs[legs.length - 1]) break; e -= l.ms; }
  if (l) {
    const k = l.ease(Math.max(0, Math.min(1, e / l.ms)));
    for (const n in l.to) now[n] = l.from[n] + (l.to[n] - l.from[n]) * k;
  }
  shown = {...now};
  if (light) {
    const s = {...now}, h = t / 1000;
    if (!calm.matches) {
      settled = Math.min(1, Math.max(0, (t - began - total()) / 4000));
      s.yaw += Math.sin(h * .30) * .045; s.pitch += Math.sin(h * .23) * .010;
      s.lk *= 1 + Math.sin(h * .30 + .6) * .10; s.leak *= 1 + Math.sin(h * 1.3) * .05;
      const push = 1 + settled * .010 * (1 - Math.cos(h * .13)); s.bs *= push; s.ps *= push;
    }
    light.draw(s, h % 1000);
  }
}

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { if (e.target.closest?.('button') && (k === ' ' || k === 'Enter')) return; e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') go(0); else if (k === 'End') go(SCENES.length - 1);
  else if (e.code === 'KeyF') full();
});
const full = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {});
$('next').onclick = next; $('prev').onclick = prev; $('full').onclick = full;
let x0 = null, wheel = 0;
const pad = $('light');
pad.addEventListener('pointerdown', e => x0 = e.clientX);
pad.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 45) d < 0 ? next() : prev(); else e.clientX < innerWidth * .25 ? prev() : next(); });
addEventListener('wheel', e => { const t = performance.now(); if (Math.abs(e.deltaY) < 12 || t - wheel < 1200) return; wheel = t; e.deltaY > 0 ? next() : prev(); }, {passive: true});
addEventListener('resize', () => { if (at >= 0) { const end = goal(SCENES[at]); legs = [{ms: 1, from: end, to: end, ease: EASE.cut}]; began = performance.now() - 2; } });
let idle; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 3500); };
for (const n of ['pointermove', 'keydown', 'pointerdown']) addEventListener(n, wake); wake();

await document.fonts?.ready;
document.body.classList.add('ready');
const want = SCENES.findIndex((s, i) => location.hash === '#step-' + (i + 1));
go(want < 0 ? 0 : want, want > 0);
requestAnimationFrame(frame);
})();

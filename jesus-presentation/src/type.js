// Headlines rise letter by letter. Thai is split into whole letter groups, so vowels and tone marks stay on their consonant.
(() => {
const seg = window.Intl?.Segmenter && new Intl.Segmenter('th', {granularity: 'grapheme'});
const letters = s => seg ? [...seg.segment(s)].map(x => x.segment) : s.match(/[\s\S][\u0E31\u0E33-\u0E3A\u0E47-\u0E4E]*/g);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let live = [];

const headline = (tag, lines) => {
  const h = document.createElement(tag);
  h.setAttribute('aria-label', lines.join(' '));
  for (const l of lines) {
    const d = document.createElement('span'); d.className = 'line'; d.ariaHidden = 'true';
    for (const c of letters(l)) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c === ' ' ? '\u00a0' : c; d.append(s); }
    h.append(d);
  }
  return h;
};

window.Type = {
  build(root, scene) {
    root.replaceChildren(); root.className = 'copy ' + (scene.place || '');
    for (const b of scene.copy) {
      const g = document.createElement('div'); g.className = 'group' + (b.kind ? ' ' + b.kind : '');
      if (b.head) g.append(headline(b.main ? 'h1' : 'h2', b.head));
      if (b.text) { const p = document.createElement('p'); p.textContent = b.text; g.append(p); }
      if (b.ref) { const p = document.createElement('p'); p.className = 'ref'; p.textContent = b.ref; g.append(p); }
      root.append(g);
    }
  },
  enter(root, delay) {
    const ease = 'cubic-bezier(.16,.8,.24,1)', on = (el, k, o) => live.push(el.animate(k, {fill: 'backwards', easing: ease, ...o}));
    if (calm.matches) { on(root, [{opacity: 0}, {opacity: 1}], {duration: 300, delay: delay * .2}); return; }
    let t = delay;
    for (const g of root.children) {
      let n = 0;
      for (const line of g.querySelectorAll('.line')) {
        [...line.children].forEach((c, i) => on(c, [{opacity: 0, transform: 'translateY(.85em)'}, {opacity: 1, transform: 'none'}], {duration: 1500, delay: t + n + i * 62}));
        n += 320;
      }
      for (const p of g.querySelectorAll('p')) { on(p, [{opacity: 0, transform: 'translateY(1.1em)', clipPath: 'inset(0 0 100% 0)'}, {opacity: 1, transform: 'none', clipPath: 'inset(-20% 0 -20% 0)'}], {duration: 1500, delay: t + n + 420}); n += 240; }
      t += 480;
    }
  },
  // The old text lifts and fades line by line, the top line first.
  leave(root) {
    live = [];
    const old = root.cloneNode(true); old.classList.add('gone'); old.removeAttribute('id'); old.inert = true; root.after(old);
    const parts = old.querySelectorAll('.line,p'), len = calm.matches ? 200 : 1000;
    parts.forEach((p, i) => p.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: calm.matches ? 'none' : 'translateY(-9vh)'}], {duration: len, delay: calm.matches ? 0 : i * 70, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards'}));
    setTimeout(() => old.remove(), len + parts.length * 70 + 60);
  },
  finish() { live.forEach(a => a.finish()); live = []; }
};
})();

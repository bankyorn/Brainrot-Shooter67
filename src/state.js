// สถานะกลางที่ทุกโมดูลใช้ร่วมกัน
export const G = {
  mode: 'menu', // menu | play | shop | pause | over
  t: 0, player: null, enemies: [], shots: [], foeShots: [], items: [], parts: [], texts: [],
  zones: [], booms: [], cam: { x: 0, y: 0, zoom: 1, w: 0, h: 0 }, shake: 0, banner: null,
};
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function burst(x, y, n, color, speed = 160, size = 5) {
  for (let i = 0; i < n && G.parts.length < 450; i++) {
    const a = rand(Math.PI * 2), s = rand(0.3, 1) * speed, life = rand(0.25, 0.7);
    G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life, color, size: rand(0.5, 1) * size });
  }
}
export function floatText(x, y, text, color = '#fff', size = 16) {
  if (G.texts.length > 70) G.texts.shift();
  G.texts.push({ x: x + rand(-8, 8), y, text, color, size, life: 0.75 });
}
export function banner(text, sub = '', time = 2.2) { G.banner = { text, sub, time, max: time }; }
export function shake(n) { G.shake = Math.min(18, Math.max(G.shake, n)); }

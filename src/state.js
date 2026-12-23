// สถานะกลางที่ทุกโมดูลใช้ร่วมกัน
import { BITS } from './goreart.js';
export const G = {
  most: 620, // เศษเลือดและประกายพร้อมกันได้กี่ชิ้น (โหมดลื่นลดลง)
  fin: null, finAt: null, shades: [], face: null, flick: 0, prints: null, scare: null, hunt: null,
  mode: 'menu', // menu | play | shop | pause | over
  t: 0, map: 'village', freeze: 0, black: 0, train: null, lobs: [], player: null, enemies: [], shots: [], foeShots: [], items: [], parts: [], texts: [],
  zones: [], booms: [], gibs: [], stains: [], stamps: [], seep: [], lens: [], bolt: 0, cam: { x: 0, y: 0, zoom: 1, w: 0, h: 0 }, shake: 0, banner: null,
};
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function burst(x, y, n, color, speed = 160, size = 5) {
  for (let i = 0; i < n && G.parts.length < G.most; i++) {
    const a = rand(Math.PI * 2), s = rand(0.3, 1) * speed, life = rand(0.25, 0.7);
    G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life, color, size: rand(0.5, 1) * size });
  }
}
const BLOOD = ['#7a0314', '#9c081d', '#56010d', '#b30f27'];
// รอยเลือดถาวรบนพื้น (render เป็นคนวาดลงแผ่นเลือด)
export function stain(x, y, r, pool) { if (G.stains.length < 400) G.stains.push({ x, y, r, pool }); }
// แอ่งเลือดค่อย ๆ ซึมกว้างขึ้นใต้ศพ
export function seep(x, y, r) { G.seep.push({ x, y, r, n: 0, t: 0.15 }); if (G.seep.length > 40) G.seep.shift(); }
// เลือดพุ่งจากความสูง z ไปตามทิศที่โดนยิง แล้วตกลงพื้นเป็นรอย
export function bleed(x, y, z, n, dx = 0, dy = 0, power = 1) {
  for (let i = 0; i < n && G.parts.length < G.most; i++) {
    const a = rand(Math.PI * 2), s = rand(20, 150) * power, k = rand(0.2, 1);
    G.parts.push({ x, y: y - z, vx: Math.cos(a) * s + dx * k, vy: Math.sin(a) * s * 0.6 + dy * k - rand(40, 210) * power,
      g: 720, floor: y + rand(-14, 22), life: 1.6, max: 1.6, color: BLOOD[i % 4], size: rand(2, 6) * Math.sqrt(power), blood: true });
  }
}
export const gibGrid = d => [d.boss ? 4 : d.hunter ? 3 : 2, d.boss ? 5 : d.hunter ? 4 : 3];
// ฉีกภาพผีเป็นชิ้น ๆ กระเด็นออกไป
export function gibs(e, power = 1) {
  const d = e.def, [cols, rows] = gibGrid(d);
  if (G.gibs.length > 130) G.gibs.splice(0, 20);
  const n = Math.round((d.boss ? 22 : 6) * Math.min(1.6, power)); // กระดูก ไส้ เนื้อ ลูกตา
  for (let i = 0; i < n; i++) { const a = rand(6.28), s = rand(50, 260) * power; G.gibs.push({ bit: BITS[Math.floor(rand(BITS.length))], n: Math.floor(rand(3)), face: 1, s: rand(0.75, 1.1), x: e.x + rand(-10, 10), y: e.y, z: d.h * rand(0.25, 0.8), vx: Math.cos(a) * s + e.kx * 0.7, vy: Math.sin(a) * s * 0.7 + e.ky * 0.7, vz: rand(120, 380) * Math.min(1.5, power), rot: rand(6), vr: rand(-13, 13), life: rand(3, 6) }); }
  for (let c = 0; c < cols; c++) for (let q = 0; q < rows; q++) {
    const a = rand(Math.PI * 2), s = rand(40, 190) * power;
    G.gibs.push({ sprite: d.sprite, u: c / cols, v: q / rows, uw: 1 / cols, vh: 1 / rows, h: d.h / rows, face: e.face, x: e.x + (c - cols / 2 + 0.5) * 14, y: e.y, z: d.h * (1 - (q + 0.5) / rows),
      vx: Math.cos(a) * s + e.kx * 0.5, vy: Math.sin(a) * s * 0.7 + e.ky * 0.5, vz: rand(90, 300) * power, rot: 0, vr: rand(-10, 10), life: rand(5, 9) });
  }
}
export function lens(n, size) {
  for (let i = 0; i < n; i++) G.lens.push({ x: Math.random(), y: Math.random(), r: rand(0.5, 1) * size, k: Math.floor(rand(6)), a: rand(6.28), life: rand(1.6, 2.8) });
  if (G.lens.length > 12) G.lens.splice(0, G.lens.length - 12);
}
export function floatText(x, y, text, color = '#fff', size = 16) {
  if (G.texts.length > 40) G.texts.shift();
  G.texts.push({ x: x + rand(-8, 8), y, text, color, size, life: 0.75 });
}
export function banner(text, sub = '', time = 2.2) { G.banner = { text, sub, time, max: time }; }
export function shake(n) { G.shake = Math.min(18, Math.max(G.shake, n)); }

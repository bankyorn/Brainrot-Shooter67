import { MAP } from './config.js';
import { G, clamp, rand, dist } from './state.js';

// ผังหมู่บ้าน: [ชนิด, x, y] โดย y คือแนวเท้าของวัตถุ
const LAYOUT = [
  ['house', 480, 480], ['house', 1880, 430], ['house', 520, 1430], ['house', 1900, 1460], ['house', 1200, 330],
  ['tree', 800, 760], ['tree', 1640, 820], ['tree', 220, 940], ['tree', 2200, 980], ['tree', 1080, 1560], ['tree', 1500, 1300],
  ['tree', 180, 240], ['tree', 2230, 220], ['tree', 200, 1690], ['tree', 2240, 1700],
  ['fence', 860, 460], ['fence', 1560, 520], ['fence', 860, 1320], ['fence', 1690, 1130], ['fence', 330, 1160],
  ['jar', 690, 560], ['jar', 1720, 640], ['jar', 740, 1460], ['jar', 2110, 1370], ['jar', 1390, 700], ['jar', 1000, 1130], ['jar', 1980, 720],
];
const KIND = {
  house: { sprite: 'prop_house', h: 235, solids: [[-52, -46, 58], [48, -46, 58]] },
  tree: { sprite: 'prop_tree', h: 250, solids: [[0, -18, 34]] },
  fence: { sprite: 'prop_fence', h: 110, solids: [[-44, -14, 14], [-22, -24, 14], [0, -34, 14], [22, -44, 14], [44, -54, 14]] },
  jar: { sprite: 'prop_jar', h: 66, solids: [[0, -14, 24]] },
};
export const props = LAYOUT.map(([kind, x, y]) => ({ kind, x, y, ...KIND[kind] }));
export const solids = props.flatMap(p => p.solids.map(([dx, dy, r]) => ({ x: p.x + dx, y: p.y + dy, r })));

export function collide(e, r) {
  for (const s of solids) {
    const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy), min = r + s.r;
    if (d >= min) continue;
    const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
    e.x = s.x + nx * min; e.y = s.y + ny * min;
    e.bump = { x: -ny, y: nx }; // ทิศเลี้ยวอ้อมสิ่งกีดขวาง
  }
}
export function bound(e, r) { e.x = clamp(e.x, r + 20, MAP.w - r - 20); e.y = clamp(e.y, r + 50, MAP.h - r - 10); }
export const blocked = (x, y) => solids.some(s => (x - s.x) ** 2 + (y - s.y) ** 2 < (s.r * 0.85) ** 2);
export const outside = p => p.x < 0 || p.y < 0 || p.x > MAP.w || p.y > MAP.h;

export function spawnPoint(h) {
  const { x, y, w, h: vh } = G.cam;
  let best = null, bd = -1;
  for (let i = 0; i < 60; i++) {
    const p = { x: rand(50, MAP.w - 50), y: rand(90, MAP.h - 30) };
    if (blocked(p.x, p.y)) continue;
    const off = p.x < x - 70 || p.x > x + w + 70 || p.y < y - 20 || p.y > y + vh + h + 20;
    const d = dist(p, G.player);
    if (off && d < 1100) return p;
    if (d > bd) { bd = d; best = p; }
  }
  return best;
}
export function resizeCamera(w, h) {
  const c = G.cam;
  c.zoom = Math.sqrt((w * h) / (1200 * 700));
  c.zoom = Math.max(c.zoom, w / MAP.w, h / MAP.h);
  c.w = w / c.zoom; c.h = h / c.zoom;
}
export function follow(dt, snap) {
  const c = G.cam, p = G.player, k = snap ? 1 : 1 - Math.exp(-9 * dt);
  c.x += (clamp(p.x + Math.cos(p.angle) * 50 - c.w / 2, 0, MAP.w - c.w) - c.x) * k;
  c.y += (clamp(p.y - 40 + Math.sin(p.angle) * 40 - c.h / 2, 0, MAP.h - c.h) - c.y) * k;
}

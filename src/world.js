// กริดของด่าน: ผนัง การชน เส้นสายตา และทางเดินของผี ใช้ข้อมูลชุดเดียวกันทั้งหมด
import { MAP } from './config.js';
import { G, clamp } from './state.js';

export const T = 48; // ขนาดช่อง
// ชนิดของ: h ความสูง, solids วงกันชน [dx, dy, r], light แสง [dx, dy, รัศมี, ความแรง]
export const KINDS = {
 hospital: {
  bed: { h: 132, solids: [[-28, -56, 24], [0, -42, 26], [28, -28, 24]] },
  curtain: { h: 160, solids: [[-42, -42, 12], [-21, -34, 12], [0, -26, 12], [21, -18, 12], [42, -10, 12]] },
  operating: { h: 170, solids: [[-28, -30, 28], [14, -38, 30]], light: [-10, -70, 190, 0.9] },
  wheelchair: { h: 92, solids: [[0, -20, 24]] },
  cabinet: { h: 150, solids: [[-14, -26, 26], [20, -34, 24]] },
 },
 village: {
  house: { h: 200, solids: [[-46, -44, 40], [6, -40, 42], [54, -50, 30]], light: [20, -70, 230, 0.85] },
  tree: { h: 205, solids: [[0, -18, 28]] },
  jar: { h: 78, solids: [[0, -18, 25]] },
  fence: { h: 84, solids: [[-30, -18, 12], [-10, -24, 12], [10, -30, 12], [30, -36, 12]] },
 },
 graveyard: {
  chedi: { h: 200, solids: [[-26, -40, 38], [26, -40, 38]] },
  sala: { h: 205, solids: [[-50, -50, 40], [2, -46, 44], [54, -56, 36]] },
  deadtree: { h: 200, solids: [[0, -16, 24]] },
  grave: { h: 112, solids: [[-28, -40, 24], [16, -32, 28]] },
  coffin: { h: 108, solids: [[-28, -28, 22], [6, -36, 24], [36, -48, 18]] },
  candles: { h: 64, solids: [[0, -22, 26]], light: [0, -30, 230, 0.95] },
 },
 carnival: {
  tent: { h: 200, solids: [[-52, -46, 40], [0, -40, 44], [52, -46, 40]] },
  carousel: { h: 190, solids: [[-34, -42, 42], [34, -42, 42]], light: [0, -90, 250, 0.85] },
  ferris: { h: 215, solids: [[-30, -28, 28], [26, -34, 30]], light: [0, -120, 240, 0.7] },
  booth: { h: 150, solids: [[-30, -32, 28], [18, -38, 30]], light: [20, -80, 180, 0.8] },
  cotton: { h: 118, solids: [[-14, -20, 22], [18, -24, 20]] },
  lights: { h: 190, solids: [[0, -8, 12]], light: [0, -130, 240, 0.85] },
 },
 swamp: {
  stilt: { h: 200, solids: [[-32, -34, 34], [0, -40, 32], [36, -44, 32]], light: [24, -90, 170, 0.6] },
  mangrove: { h: 195, solids: [[0, -30, 42]] },
  shrine: { h: 160, solids: [[0, -12, 18]], light: [0, -95, 190, 0.85] },
  boat: { h: 78, solids: [[-36, -22, 20], [0, -34, 22], [38, -46, 18]] },
  lotus: { h: 74, solids: [], flat: true },
 },
};
// solid: 0 ว่าง, 1 ผนัง, 2 ประตูปิด, 3 ประตูล็อก
export const L = { w: 0, h: 0, solid: new Uint8Array(0), nav: new Uint8Array(0), room: new Int16Array(0), seen: new Uint8Array(0), seenV: 0, rooms: [], doors: [], props: [], solids: [], chests: [], view: [], flow: null, flowAt: -1 };

export const wallAt = (x, y) => {
  const c = Math.floor(x / T), r = Math.floor(y / T);
  return c < 0 || r < 0 || c >= L.w || r >= L.h || L.solid[r * L.w + c] > 0;
};
export const roomAt = (x, y) => { const c = Math.floor(x / T), r = Math.floor(y / T); return c < 0 || r < 0 || c >= L.w || r >= L.h ? -1 : L.room[r * L.w + c]; };
const see = i => { if (!L.seen[i]) { L.seen[i] = 1; L.seenV++; } };
const hit = { d: 0, side: -1 };
// ยิงเส้นตรงไปในกริด คืนระยะที่ชนผนัง (side 0 = ผนังแนวตั้ง, 1 = แนวนอน, -1 = ไม่ชน)
export function cast(x, y, dx, dy, max, mark) {
  let c = Math.floor(x / T), r = Math.floor(y / T);
  const ax = Math.abs(dx), ay = Math.abs(dy), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ix = ax > 1e-9 ? T / ax : 1e9, iy = ay > 1e-9 ? T / ay : 1e9;
  let tx = ax > 1e-9 ? (dx > 0 ? (c + 1) * T - x : x - c * T) / ax : 1e9, ty = ay > 1e-9 ? (dy > 0 ? (r + 1) * T - y : y - r * T) / ay : 1e9;
  for (;;) {
    let side;
    if (tx < ty) { hit.d = tx; tx += ix; c += sx; side = 0; } else { hit.d = ty; ty += iy; r += sy; side = 1; }
    if (hit.d >= max) { hit.d = max; hit.side = -1; return hit; }
    if (c < 0 || r < 0 || c >= L.w || r >= L.h) { hit.side = side; return hit; }
    const i = r * L.w + c;
    if (mark) see(i);
    if (L.solid[i]) { if (mark && side && dy < 0) { if (r > 0) see(i - L.w); if (r > 1) see(i - 2 * L.w); } hit.side = side; return hit; }
  }
}
export function los(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  return d < 1 || cast(a.x, a.y, dx / d, dy / d, d).side < 0;
}
// จุดปลายที่ไม่ทะลุผนัง
export function clip(x, y, tx, ty, pad = 22) {
  const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
  if (d < 1) return { x, y };
  const h = cast(x, y, dx / d, dy / d, d), k = h.side < 0 ? d : Math.max(0, h.d - pad);
  return { x: x + dx / d * k, y: y + dy / d * k };
}
const touches = (x, y, r) => {
  for (let a = Math.floor((y - r) / T); a <= Math.floor((y + r) / T); a++) for (let c = Math.floor((x - r) / T); c <= Math.floor((x + r) / T); c++) {
    if (c >= 0 && a >= 0 && c < L.w && a < L.h && !L.solid[a * L.w + c]) continue;
    const nx = clamp(x, c * T, c * T + T), ny = clamp(y, a * T, a * T + T);
    if ((x - nx) ** 2 + (y - ny) ** 2 < r * r) return true;
  }
  return false;
};
export const roomy = (x, y, r) => !touches(x, y, r);
// วาร์ปไปข้างหน้าแบบหยุดก่อนชนผนัง
export function leap(e, tx, ty, r) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), n = Math.ceil(d / 8);
  let x = e.x, y = e.y;
  for (let i = 1; i <= n; i++) { const a = e.x + dx * i / n, b = e.y + dy * i / n; if (touches(a, b, r - 2)) break; x = a; y = b; }
  e.x = x; e.y = y;
}
// ดันออกจากผนัง แล้วดันออกจากของในห้อง (ผีลอยผ่านของได้ แต่ผ่านผนังไม่ได้)
export function collide(e, r, floats) {
  if (!floats) for (const s of L.solids) {
    const dx = e.x - s.x, dy = e.y - s.y, min = r + s.r;
    if (Math.abs(dx) >= min || Math.abs(dy) >= min) continue;
    const d = Math.hypot(dx, dy); if (d >= min) continue;
    const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
    e.x = s.x + nx * min; e.y = s.y + ny * min; e.bump = { x: -ny, y: nx };
  }
  for (let pass = 0; pass < 2; pass++) for (let a = Math.floor((e.y - r) / T); a <= Math.floor((e.y + r) / T); a++) for (let c = Math.floor((e.x - r) / T); c <= Math.floor((e.x + r) / T); c++) {
    if (c >= 0 && a >= 0 && c < L.w && a < L.h && !L.solid[a * L.w + c]) continue;
    const nx = clamp(e.x, c * T, c * T + T), ny = clamp(e.y, a * T, a * T + T), dx = e.x - nx, dy = e.y - ny, d = Math.hypot(dx, dy);
    if (d >= r || d < 1e-6) continue;
    e.x = nx + dx / d * r; e.y = ny + dy / d * r;
  }
  if (wallAt(e.x, e.y)) { if (e.gx !== undefined) { e.x = e.gx; e.y = e.gy; } } else { e.gx = e.x; e.gy = e.y; }
}
export function bound(e, r) { e.x = clamp(e.x, r, MAP.w - r); e.y = clamp(e.y, r, MAP.h - r); }
export const blocked = (x, y) => L.solids.some(s => (x - s.x) ** 2 + (y - s.y) ** 2 < (s.r * 0.85) ** 2);
export const outside = p => p.x < 0 || p.y < 0 || p.x > MAP.w || p.y > MAP.h;
export const inWater = (x, y) => (L.pools || []).some(p => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 < 0.92);

// ระยะเดินจากจุดหนึ่งไปทุกช่อง ผ่านประตูธรรมดาได้ ผ่านประตูล็อกไม่ได้ (all = ผ่านได้ทุกประตู ใช้ตรวจผัง)
const queue = new Int32Array(20000);
export function field(x, y, all) {
  const n = L.w * L.h, f = new Int16Array(n).fill(-1); let a = 0, b = 0;
  const s = Math.floor(y / T) * L.w + Math.floor(x / T); f[s] = 0; queue[b++] = s;
  while (a < b) {
    const i = queue[a++];
    for (const j of [i - 1, i + 1, i - L.w, i + L.w]) {
      if (f[j] !== -1 || j < 0 || j >= n) continue;
      const v = L.solid[j]; if (v === 1 || (v === 3 && !all) || L.nav[j]) continue;
      f[j] = f[i] + 1; queue[b++] = j;
    }
  }
  return f;
}
export function track(p, dt) { // อัปเดตทางเดินของผีเมื่อผู้เล่นย้ายช่อง
  const i = Math.floor(p.y / T) * L.w + Math.floor(p.x / T);
  if (i !== L.flowAt) { L.flowAt = i; L.flow = field(p.x, p.y); }
}
// เดินตรงได้ไหมโดยไม่ชนผนังและไม่ชนของ
function straight(a, b) {
  if (!los(a, b)) return false;
  const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 12), px = -(b.y - a.y) / d * 14, py = (b.x - a.x) / d * 14;
  for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; for (const s of [-1, 1]) { const j = Math.floor((y + py * s) / T) * L.w + Math.floor((x + px * s) / T); if (L.nav[j] || L.solid[j] === 1) return false; } }
  return true;
}
// จุดถัดไปที่ควรเดินไปตาม field โดยมองข้ามไปไกลที่สุดเท่าที่ทางโล่ง
export function wayTo(e, f) {
  let c = Math.floor(e.x / T), r = Math.floor(e.y / T), i = r * L.w + c, best = null;
  if (f[i] < 0) { // ยืนชิดของอยู่ ใช้ช่องข้าง ๆ ที่ใกล้สุด
    let m = 1e9;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const j = i + a * L.w + b, v = f[j], w = (v + 1) * 4 + a * a + b * b; if (v >= 0 && w < m && los(e, { x: (c + b + 0.5) * T, y: (r + a + 0.5) * T })) { m = w; best = j; } }
    if (best === null) return null;
    return { x: (best % L.w + 0.5) * T, y: (Math.floor(best / L.w) + 0.5) * T };
  }
  for (let k = 0; k < 9 && f[i] > 0; k++) {
    let n = i; for (const j of [i - 1, i + 1, i - L.w, i + L.w]) if (f[j] >= 0 && f[j] < f[n]) n = j;
    if (n === i) break; i = n;
    const q = { x: (i % L.w + 0.5) * T, y: (Math.floor(i / L.w) + 0.5) * T };
    if (k && !straight(e, q)) break;
    best = q;
    if (L.solid[i]) break;
  }
  return best;
}
// พื้นที่ที่ผู้เล่นมองเห็นจริง เป็นรูปหลายเหลี่ยมรอบตัว
const RAYS = 400, DIR = Array.from({ length: RAYS }, (_, i) => [Math.cos(i / RAYS * Math.PI * 2), Math.sin(i / RAYS * Math.PI * 2)]);
export function look(p) {
  const v = L.view; see(Math.floor(p.y / T) * L.w + Math.floor(p.x / T));
  for (let i = 0; i < RAYS; i++) {
    const [dx, dy] = DIR[i], h = cast(p.x, p.y, dx, dy, 1000, true);
    v[i * 2] = p.x + dx * h.d + (h.side === 0 ? Math.sign(dx) * 14 : 0);
    v[i * 2 + 1] = p.y + dy * h.d + (h.side === 1 ? (dy < 0 ? -128 : 16) : 0); // ผนังด้านบนเห็นหน้าผนังเต็มความสูง
  }
}
export function resizeCamera(w, h) {
  const c = G.cam;
  c.zoom = Math.sqrt((w * h) / (1200 * 700));
  c.zoom = Math.max(c.zoom, w / MAP.w, h / MAP.h);
  c.w = w / c.zoom; c.h = h / c.zoom;
}
export function follow(dt, snap) {
  const c = G.cam, p = G.player, k = snap ? 1 : 1 - Math.exp(-10 * dt), j = snap ? 1 : 1 - Math.exp(-5 * dt); // มองล่วงหน้าไปทางที่เล็งแบบนุ่ม ๆ
  c.lx = (c.lx || 0) + (Math.cos(p.angle) * 50 - (c.lx || 0)) * j; c.ly = (c.ly || 0) + (Math.sin(p.angle) * 40 - (c.ly || 0)) * j;
  c.x += (clamp(p.x + c.lx - c.w / 2, 0, MAP.w - c.w) - c.x) * k;
  c.y += (clamp(p.y - 40 + c.ly - c.h / 2, 0, MAP.h - c.h) - c.y) * k;
}

// พื้นที่ที่ผู้เล่นยืนได้จริงและเดินถึงจากจุดเริ่ม ตารางละ 8px (นับประตูทุกบานว่าเปิด)
const CELL = 8, BODY = 17; let reach = null, rw = 0, rh = 0;
export function mapReach(x, y) {
  rw = L.w * T / CELL; rh = L.h * T / CELL; reach = new Uint8Array(rw * rh);
  const block = (l, t, r, b, hit) => { for (let j = Math.max(0, Math.floor(t / CELL)); j <= Math.min(rh - 1, Math.floor(b / CELL)); j++) for (let i = Math.max(0, Math.floor(l / CELL)); i <= Math.min(rw - 1, Math.floor(r / CELL)); i++) if (hit((i + 0.5) * CELL, (j + 0.5) * CELL)) reach[j * rw + i] = 1; };
  for (let r = 0; r < L.h; r++) for (let c = 0; c < L.w; c++) if (L.solid[r * L.w + c] === 1) { const l = c * T, t = r * T; block(l - BODY, t - BODY, l + T + BODY, t + T + BODY, (a, b) => Math.hypot(a - clamp(a, l, l + T), b - clamp(b, t, t + T)) < BODY); }
  for (const s of L.solids) { const R = s.r + BODY; block(s.x - R, s.y - R, s.x + R, s.y + R, (a, b) => Math.hypot(a - s.x, b - s.y) < R); }
  const q = [Math.floor(y / CELL) * rw + Math.floor(x / CELL)]; reach[q[0]] = 2;
  for (let a = 0; a < q.length; a++) for (const j of [q[a] - 1, q[a] + 1, q[a] - rw, q[a] + rw]) if (reach[j] === 0) { reach[j] = 2; q.push(j); }
}
// ยืนตรงนี้ได้และเดินถึงไหม / จุดที่ยืนได้ใกล้ที่สุด (ของที่ดรอปหลังเฟอร์นิเจอร์จะได้เก็บได้เสมอ)
export const standable = (x, y) => reach[Math.floor(y / CELL) * rw + Math.floor(x / CELL)] === 2;
export function nearStand(x, y) {
  if (standable(x, y)) return { x, y };
  for (let r = 1; r < 24; r++) { let b = null, m = 1e9; for (let i = -r; i <= r; i++) for (const [a, c] of [[i, -r], [i, r], [-r, i], [r, i]]) { const d = a * a + c * c; if (d < m && standable(x + a * CELL, y + c * CELL)) { m = d; b = { x: x + a * CELL, y: y + c * CELL }; } } if (b) return b; }
  return { x, y };
}
// หลุดเข้าไปในซอกหลังของ (เช่น พุ่งอัดเตียง) ให้กลับไปจุดล่าสุดที่เดินออกได้
export function stayReachable(p) {
  const c = Math.floor(p.x / CELL), r = Math.floor(p.y / CELL);
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (reach[(r + b) * rw + c + a] === 2) { p.safeX = p.x; p.safeY = p.y; return; }
  if (p.safeX !== undefined) { p.x = p.gx = p.safeX; p.y = p.gy = p.safeY; }
}

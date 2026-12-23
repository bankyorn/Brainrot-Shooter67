// แผนที่เล็กมุมซ้ายบนและแผนที่ใหญ่: กระดาษเก่าขอบไหม้ ผังวาดด้วยเส้นหมึก เห็นเฉพาะที่เคยเดินผ่าน
import { T, L } from './world.js';
import { G } from './state.js';
import { MAPS } from './config.js';
import { KEYC, DOORC } from './art.js';
import { tr } from './i18n.js';
const K = 10, INK = '#2b170d', FONT = 'px Mali, sans-serif';
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// ---------- กระดาษ ----------
let sheet = null;
function paper() {
  if (sheet) return sheet;
  const N = 512, c = (sheet = make(N, N)).getContext('2d'), R = (i, k = 1) => hash(i, k * 7.3);
  c.fillStyle = '#b3935f'; c.fillRect(0, 0, N, N);
  for (let i = 0; i < 70; i++) { const x = R(i) * N, y = R(i, 2) * N, r = 30 + R(i, 3) * 90, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 2 ? '#e0c48a30' : '#5a3a1a2c'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 900; i++) { c.fillStyle = i % 3 ? '#4a2f1622' : '#fff2cc26'; c.fillRect(R(i, 4) * N, R(i, 5) * N, 1 + R(i, 6) * 9, 1); }
  for (const f of [0.333, 0.667]) for (const v of [0, 1]) { c.fillStyle = '#4a2f1640'; v ? c.fillRect(N * f, 0, 2, N) : c.fillRect(0, N * f, N, 2); c.fillStyle = '#fff0c830'; v ? c.fillRect(N * f + 2, 0, 2, N) : c.fillRect(0, N * f + 2, N, 2); } // รอยพับ
  c.fillStyle = '#7a0a16'; for (const [x, y, s] of [[438, 70, 1], [60, 458, 0.7]]) { c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y, 30 * s, 0, 7); c.fill(); for (let i = 0; i < 22; i++) { const a = R(i, x) * 6.28, d = (24 + R(i, y) * 62) * s, r = (1.5 + R(i, 9) * 7) * s; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, 7); c.fill(); } } c.globalAlpha = 1;
  return sheet;
}
let burn = null;
function edge() { // ขอบไหม้ วาดทับบนสุด
  if (burn) return burn;
  const N = 512, c = (burn = make(N, N)).getContext('2d'), g = c.createRadialGradient(N / 2, N / 2, N * 0.36, N / 2, N / 2, N * 0.72);
  g.addColorStop(0, '#1a0a0400'); g.addColorStop(1, '#1a0a04d8'); c.fillStyle = g; c.fillRect(0, 0, N, N);
  c.fillStyle = '#120704'; for (let i = 0; i < 128; i++) for (let s = 0; s < 4; s++) { const p = i * 4, d = 3 + hash(i >> 1, s) * 7 + hash(i >> 3, s + 9) * 9; s === 0 ? c.fillRect(p, 0, 4, d) : s === 1 ? c.fillRect(p, N - d, 4, d) : s === 2 ? c.fillRect(0, p, d, 4) : c.fillRect(N - d, p, d, 4); }
  return burn;
}
// ---------- ผังห้อง วาดใหม่เฉพาะตอนเห็นพื้นที่เพิ่มหรือเปลี่ยนห้อง ----------
let plan = null, stamp = '', box = null, owner = null, built = -1;
function layout(here) {
  const id = L.seenV + '/' + here; if (id === stamp && owner === L.seen) return;
  if (owner === L.seen && Math.abs(G.t - built) < 0.35) return; // เปิดพื้นที่รัว ๆ ตอนวิ่ง วาดใหม่ไม่ถี่เกินนี้
  built = G.t; stamp = id; owner = L.seen;
  if (!plan || plan.width !== L.w * K || plan.height !== L.h * K) plan = make(L.w * K, L.h * K);
  const c = plan.getContext('2d'); c.clearRect(0, 0, plan.width, plan.height); box = [999, 999, 0, 0];
  const open = (x, y) => L.solid[y * L.w + x] !== 1, all = new Path2D(), hall = new Path2D(), now = new Path2D(), wall = new Path2D();
  const jx = (x, y) => x * K + (hash(x, y) - 0.5) * 3, jy = (x, y) => y * K + (hash(y, x + 50) - 0.5) * 3, line = (a, b, d, e) => { wall.moveTo(jx(a, b), jy(a, b)); wall.lineTo(jx(d, e), jy(d, e)); };
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const i = y * L.w + x; if (!L.seen[i] || !open(x, y)) continue;
    if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (y < box[1]) box[1] = y; if (y > box[3]) box[3] = y;
    const r = L.room[i]; all.rect(x * K, y * K, K, K); if (r === here && r >= 0) now.rect(x * K, y * K, K, K); else if (r < 0 || L.rooms[r]?.type === 'corridor') hall.rect(x * K, y * K, K, K);
    if (!open(x, y - 1)) line(x, y, x + 1, y); if (!open(x, y + 1)) line(x, y + 1, x + 1, y + 1); if (!open(x - 1, y)) line(x, y, x, y + 1); if (!open(x + 1, y)) line(x + 1, y, x + 1, y + 1);
  }
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = '#d3b682'; c.fill(all); c.fillStyle = '#bb9a66'; c.fill(hall); c.fillStyle = '#fbe9b8'; c.fill(now);
  c.globalCompositeOperation = 'source-atop'; c.strokeStyle = '#6b451f2e'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= L.w; x += 2) { c.moveTo(x * K, 0); c.lineTo(x * K, L.h * K); } for (let y = 0; y <= L.h; y += 2) { c.moveTo(0, y * K); c.lineTo(L.w * K, y * K); } c.stroke();
  c.globalCompositeOperation = 'destination-over'; c.strokeStyle = '#2b170d55'; c.lineWidth = 12; c.stroke(wall); // เงาหมึกรอบกำแพง
  c.globalCompositeOperation = 'source-over'; c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(wall);
}
// ---------- สัญลักษณ์ (ขนาดฐาน 20) ----------
const shape = (c, col, f) => { c.beginPath(); f(); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = col; c.fill(); };
const ICON = {
  chest: (c, col) => { shape(c, col, () => c.roundRect(-9, -7, 18, 14, 3)); c.fillStyle = INK; c.fillRect(-9, -2, 18, 2); c.fillRect(-2, -3, 4, 5); },
  key: (c, col) => { shape(c, col, () => { c.arc(-5, 0, 6, 0, 7); c.rect(0, -2, 11, 4); c.rect(6, 0, 3, 6); }); c.fillStyle = INK; c.beginPath(); c.arc(-5, 0, 2.2, 0, 7); c.fill(); },
  fuse: (c, col) => shape(c, col, () => { c.moveTo(2, -11); c.lineTo(-7, 2); c.lineTo(-1, 2); c.lineTo(-3, 11); c.lineTo(7, -3); c.lineTo(1, -3); c.closePath(); }),
  note: c => { shape(c, '#fff6d8', () => c.rect(-7, -9, 14, 18)); c.fillStyle = '#9b1226'; for (const y of [-5, -1, 3]) c.fillRect(-4, y, 8, 2); },
  skull: c => { shape(c, '#b3122a', () => { c.arc(0, -3, 10, 0, 7); c.rect(-6, 3, 12, 8); }); c.fillStyle = '#fff1d6'; for (const x of [-4, 4]) { c.beginPath(); c.arc(x, -3, 3, 0, 7); c.fill(); } for (const x of [-4, -1, 2]) c.fillRect(x, 6, 2, 4); },
  exit: (c, col) => { shape(c, col, () => { c.moveTo(-8, 10); c.lineTo(-8, -3); c.arc(0, -3, 8, Math.PI, 0); c.lineTo(8, 10); c.closePath(); }); c.fillStyle = INK; c.beginPath(); c.arc(4, 3, 1.8, 0, 7); c.fill(); },
  me: c => { c.beginPath(); c.moveTo(13, 0); c.lineTo(-9, -9); c.lineTo(-4, 0); c.lineTo(-9, 9); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#fff8e6'; c.stroke(); c.fillStyle = '#d10f2c'; c.fill(); },
};
const CHEST = { rare: '#ff4a5e', gun: '#9fc95c' }, WOOD = '#d08a3e';
function compass(c, x, y, r) { c.save(); c.translate(x, y); c.lineWidth = r * 0.08; c.strokeStyle = INK; c.fillStyle = '#e6cc94'; c.beginPath(); c.arc(0, 0, r * 0.72, 0, 7); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); for (const s of [-1, 1]) { c.fillStyle = i === 3 ? (s > 0 ? '#c4102a' : '#7a0a16') : s > 0 ? INK : '#8a6335'; c.beginPath(); c.moveTo(0, -r); c.lineTo(s * r * 0.24, -r * 0.2); c.lineTo(0, 0); c.fill(); } } c.restore(); }
const size = new WeakMap(), eye = new ResizeObserver(l => { for (const e of l) size.set(e.target, e.contentRect.width); });
export function drawMap(cv, p, items) {
  if (!size.has(cv)) { size.set(cv, cv.clientWidth); eye.observe(cv); }
  const big = document.body.classList.contains('big-map'), css = size.get(cv) || 190, N = Math.round(css * Math.min(2, devicePixelRatio || 1)), u = N / css;
  if (cv.width !== N) cv.width = cv.height = N;
  const c = cv.getContext('2d'), tx = Math.floor(p.x / T), ty = Math.floor(p.y / T); layout(L.room[ty * L.w + tx]);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paper(), 0, 0, N, N);
  // แผนที่เล็กตามตัวเรา แผนที่ใหญ่เห็นทุกที่ที่เคยไป
  const top = big ? css * 0.12 : 0, foot = big ? css * 0.17 : 0, hi = css - top - foot;
  const s = big ? Math.min(css * 0.88 / (box[2] - box[0] + 3), hi * 0.96 / (box[3] - box[1] + 3), css / 26) : css / 40;
  // หยุดเลื่อนที่ขอบแมป จะได้ไม่เหลือกระดาษเปล่าเยอะ
  const half = css / s / 2 - 1.5, stop = (v, n) => n <= half * 2 ? n / 2 : Math.max(half, Math.min(n - half, v));
  const ox = css / 2 - (big ? (box[0] + box[2] + 1) / 2 : stop(p.x / T, L.w)) * s, oy = top + hi / 2 - (big ? (box[1] + box[3] + 1) / 2 : stop(p.y / T, L.h)) * s;
  c.setTransform(u, 0, 0, u, 0, 0); c.imageSmoothingQuality = big ? 'high' : 'low'; if (!big) compass(c, css - 21, css - 21, 12); c.drawImage(plan, ox, oy, L.w * s, L.h * s);
  const X = x => ox + x / T * s, Y = y => oy + y / T * s, at = (x, y) => L.seen[Math.floor(y / T) * L.w + Math.floor(x / T)], k0 = big ? Math.max(0.55, Math.min(1.1, s / 13)) : css / 250;
  const put = (n, x, y, col, k = 1, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k0 * k, k0 * k); ICON[n](c, col); c.restore(); };
  // ของสำคัญที่อยู่นอกกรอบแผนที่เล็ก เกาะขอบบอกทิศไว้
  const pin = (n, x, y, col, k) => { const m = 15; let a = X(x), b = Y(y); const out = !big && (a < m || b < m || a > css - m || b > css - m); if (out) { const dx = a - css / 2, dy = b - css / 2, q = (css / 2 - m) / Math.max(Math.abs(dx), Math.abs(dy)); a = css / 2 + dx * q; b = css / 2 + dy * q; } put(n, a, b, col, out ? k * 0.8 : k); };
  for (const d of L.doors) if (!d.open && (at(d.x, d.t + 4) || at(d.x, d.B - 4) || at(d.l - 4, d.y) || at(d.R + 4, d.y))) { const w = Math.max(3.5, X(d.R) - X(d.l)), h = Math.max(3.5, Y(d.B) - Y(d.t)); c.fillStyle = INK; c.fillRect(X(d.l) - 1, Y(d.t) - 1, w + 2, h + 2); c.fillStyle = d.kind === 'door' ? '#9a6a35' : DOORC[d.kind][0]; c.fillRect(X(d.l), Y(d.t), w, h); }
  for (const o of L.chests) if (!o.open && o.look !== 'prop' && at(o.x, o.y)) put('chest', X(o.x), Y(o.y), CHEST[o.kind] || WOOD, o.kind === 'rare' ? 0.95 : 0.75);
  const lair = L.rooms.find(m => m.type === 'boss'); if (lair && !L.exit.open && L.room[ty * L.w + tx] !== lair.id && at(lair.cx, lair.cy)) put('skull', X(lair.cx), Y(lair.cy), 0, 1.15);
  if (L.fuse && at(L.fuse.x, L.fuse.y - 10)) pin('fuse', L.fuse.x, L.fuse.y - 20, KEYC.fuse, 1);
  if (at(L.exit.x, L.exit.y - 10)) pin('exit', L.exit.x, L.exit.y - 30, L.exit.open ? '#3fe07a' : '#5f8a68', 1.1);
  for (const i of items) if ((i.kind === 'key' || i.kind === 'note') && at(i.x, i.y)) pin(i.kind === 'note' ? 'note' : i.key === 'fuse' ? 'fuse' : 'key', i.x, i.y, KEYC[i.key], 1.1);
  if (G.wave) for (const e of G.enemies) if (!e.dead) { const x = X(e.x), y = Y(e.y), r = e.def.boss ? 0 : e.elite ? 4 : 2.8; if (e.def.boss) pin('skull', e.x, e.y, 0, 0.9); else { c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 1.2, 0, 7); c.fill(); c.fillStyle = '#e0142f'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  const px = X(p.x), py = Y(p.y), R = s * 6, g = c.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, '#d10f2c70'); g.addColorStop(1, '#d10f2c00'); c.fillStyle = g; c.beginPath(); c.moveTo(px, py); c.arc(px, py, R, p.angle - 0.5, p.angle + 0.5); c.fill(); // ทิศที่หันไป
  put('me', px, py, 0, 1.05, p.angle);
  c.drawImage(edge(), 0, 0, css, css);
  if (!big) return;
  const f = Math.max(11, css * 0.032); c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = INK; c.font = '700 ' + f * 1.35 + FONT;
  c.fillText(`${tr(MAPS[G.map].name)} · ${G.wave ? tr(['เวฟ', 'Wave']) + ' ' + G.wave : tr(['โซน', 'Zone']) + ' ' + G.floor + '/3'}`, css / 2, css * 0.075); compass(c, css * 0.91, css * 0.09, css * 0.042);
  c.fillStyle = '#e0c48add'; c.fillRect(css * 0.05, css * 0.835, css * 0.9, css * 0.125); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(css * 0.05, css * 0.835, css * 0.9, css * 0.125);
  const say = [['me', ['ตัวเรา', 'You']], ['chest', ['กล่อง', 'Chest'], WOOD], ['chest', ['กล่องหายาก', 'Rare chest'], CHEST.rare], ['key', ['กุญแจ', 'Key'], KEYC.vault], ['skull', ['ห้องบอส', 'Boss room']], ['exit', ['ทางออก', 'Exit'], '#3fe07a']];
  c.textAlign = 'left'; c.font = '700 ' + f + FONT; say.forEach(([n, t, col], i) => { const x = css * (0.1 + (i % 3) * 0.3), y = css * (0.867 + (i > 2 ? 0.062 : 0)); c.save(); c.translate(x, y); c.scale(f / 19, f / 19); ICON[n](c, col); c.restore(); c.fillStyle = INK; c.fillText(tr(t), x + f, y + 1); });
}

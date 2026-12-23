// ภาพที่วาดด้วยโค้ดของโหมดหาทางออก: ผนัง ประตู กล่อง ไอเทม ทางออก ตู้ไฟ
import { L, T } from './world.js';
import { MAP, MAPS, WEAPONS, RARITY } from './config.js';
import { tr } from './i18n.js';
import { paintFace, floorOf, makeDoor, LOOK, COMMON_SIGN } from './theme.js';
import { puddle, smear, hand, scatter, corpse, hanging, scrawl } from './goreart.js';

const R = (a, b) => a + Math.random() * (b - a);
export const KEYC = { exit: '#5dff8f', boss: '#ff4a5e', vault: '#ffd23d', fuse: '#ff9a3c' };
export const DOORC = { door: ['#5d7a7c', '#3b5154'], vault: ['#b98f2c', '#6d5214'], boss: ['#9a1426', '#4d0711'] };

const WORDS = [['หนีไป', 'RUN'], ['ช่วยด้วย', 'HELP ME'], ['มันอยู่ข้างหลัง', 'BEHIND YOU'], ['อย่าหันไป', "DON'T LOOK"], ['ไม่มีทางออก', 'NO EXIT'], ['ตายหมดแล้ว', 'ALL DEAD'], ['67 67 67', '67 67 67']];
const one = a => a[Math.floor(Math.random() * a.length)];
// วงด่างนุ่ม ๆ ของพื้นอีกแบบ (หญ้าบนดิน) หรือบ่อน้ำ
function patch(x, tex, X, Y, rx, ry, soft) {
  const c = Object.assign(document.createElement('canvas'), { width: rx * 2 + 40, height: ry * 2 + 40 }), q = c.getContext('2d'), W = c.width / 2, V = c.height / 2;
  if (soft) { q.save(); q.translate(W, V); q.scale(1, V / W); const g = q.createRadialGradient(0, 0, W * 0.2, 0, 0, W); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(-W, -W, W * 2, W * 2); q.restore(); }
  else { q.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283, k = 1 + Math.sin(a * 3 + X) * 0.05 + Math.sin(a * 5 + Y) * 0.04; q.lineTo(W + Math.cos(a) * rx * k, V + Math.sin(a) * ry * k); } q.fill(); }
  q.globalCompositeOperation = 'source-in'; for (let a = 0; a < c.width; a += 480) for (let b = 0; b < c.height; b += 480) q.drawImage(tex, a, b, 480, 480);
  x.drawImage(c, X - W, Y - V);
}
export function paintLevel(x, img, splats) {
  const w = L.w, K = LOOK[L.place], open = (c, r) => c >= 0 && r >= 0 && c < w && r < L.h && L.solid[r * w + c] !== 1, stage = MAPS[L.place].tile, N = splats.length;
  x.fillStyle = '#0b0a0c'; x.fillRect(0, 0, MAP.w, MAP.h);
  const lay = (l, t, W, H, tone, tile) => { x.save(); x.beginPath(); x.rect(l, t, W, H); x.clip(); for (let a = Math.floor(l / 480) * 480; a < l + W; a += 480) for (let b = Math.floor(t / 480) * 480; b < t + H; b += 480) x.drawImage(tile, a, b, 480, 480); x.globalCompositeOperation = 'multiply'; x.fillStyle = tone; x.fillRect(l, t, W, H); x.restore(); };
  for (const m of L.rooms) {
    const W = m.r - m.l, V = m.b - m.t, area = W * V / 160000, boss = m.type === 'boss', rx = () => R(m.l + 30, m.r - 30), ry = () => R(m.t + 40, m.b - 20), kind = K.floor[m.type];
    lay(m.l, m.t, W, V, K.tone[m.type] || K.tone.corridor, floorOf(img, kind || stage));
    x.save(); x.beginPath(); x.rect(m.l, m.t, W, V); x.clip();
    if (K.mix && !kind) for (let i = 0; i < 4 * area; i++) { x.globalAlpha = 0.75; patch(x, img[K.mix], rx(), ry(), R(70, 170), R(50, 110), true); x.globalAlpha = 1; }
    for (let i = 0; i < 7; i++) { const a = R(m.l, m.r), b = R(m.t, m.b), r = R(60, 200), g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(20,10,6,${R(0.15, 0.45)})`); g.addColorStop(1, 'rgba(20,10,6,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
    for (const p of L.pools || []) if (p.room === m.id) { // บ่อน้ำเลือด ขอบโคลน
      patch(x, floorOf(img, 'plank'), p.x, p.y + 3, p.rx + 9, p.ry + 8); x.globalAlpha = 0.72; x.fillStyle = '#120a06'; x.beginPath(); x.ellipse(p.x, p.y + 3, p.rx + 11, p.ry + 10, 0, 0, 7); x.fill(); x.globalAlpha = 1; patch(x, img.swamp_water, p.x, p.y, p.rx, p.ry);
      x.strokeStyle = 'rgba(255,130,130,.25)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(p.x + R(-0.4, 0.4) * p.rx, p.y + R(-0.4, 0.4) * p.ry, R(14, 40), R(5, 12), 0, R(0, 3), R(3, 6)); x.stroke(); }
    }
    if (m.type === 'corridor' && L.place === 'hospital') { x.globalAlpha = 0.35; x.fillStyle = '#2f6f72'; x.fillRect(m.l, m.t + 26, W, 9); x.fillRect(m.l, m.b - 34, W, 9); x.globalAlpha = 1; }
    if (L.track && L.track.room === m.id) { // รางรถไฟผี
      const y = L.track.y; for (let a = m.l; a < m.r; a += 34) { x.fillStyle = '#140b08'; x.fillRect(a - 1, y - 33, 18, 66); x.fillStyle = ['#4a3020', '#5a3b27', '#3f281a'][Math.floor(a / 34) % 3]; x.fillRect(a, y - 31, 15, 60); }
      for (const o of [-20, 20]) { x.fillStyle = '#120c0c'; x.fillRect(m.l, y + o - 5, W, 11); x.fillStyle = '#6f6a6c'; x.fillRect(m.l, y + o - 3, W, 5); x.fillStyle = '#a9a3a2'; x.fillRect(m.l, y + o - 3, W, 1.5); }
    }
    // ความสยอง: รอยสาด กองเลือด รอยลากศพ ศพ และเศษชิ้นส่วน
    const k = m.type === 'start' ? 0.35 : boss ? 1.4 : 1; // เหลือพื้นว่างให้เห็นทางและผีชัด
    for (let i = 0; i < 2.4 * k * area; i++) { const s = R(60, 170); x.globalAlpha = R(0.35, 0.8); x.save(); x.translate(rx(), ry()); x.scale(1, 0.7); x.rotate(R(0, 6)); x.drawImage(splats[i % N], -s / 2, -s / 2, s, s); x.restore(); } x.globalAlpha = 1;
    for (let i = 0; i < 0.75 * k * area; i++) { const a = rx(), b = ry(); if (Math.random() < 0.5) smear(x, a, b, R(0, 6.28), R(120, 260)); puddle(x, a, b, R(22, 50)); }
    for (let i = 0; i < 0.7 * k * area; i++) scatter(x, rx(), ry(), one(['bone', 'meat', 'guts', 'bone', 'ribs', 'skull', 'eye']), R(0.7, 1));
    if (m.type !== 'start') for (let i = 0; i < Math.round(R(0.1, 0.65) * area); i++) { const n = one(K.body); if (img[n]) corpse(x, rx(), R(m.t + 70, m.b - 50), img[n], 88, splats); }
    for (let i = 0; i < 1.2 * k; i++) hand(x, rx(), ry(), R(13, 17), R(0, 6.28), Math.random() < 0.5 ? R(30, 70) : 0);
    x.restore();
  }
  for (const d of L.doors) lay(d.l, d.t, d.R - d.l, d.B - d.t, K.tone.door, floorOf(img, stage));
  // เงาข้างผนัง
  const grad = (a, b, c, d, l, t, W, H, k) => { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(l, t, W, H); };
  for (let r = 0; r < L.h; r++) for (let c = 0; c < w; c++) if (open(c, r)) {
    const l = c * T, t = r * T;
    if (!open(c, r - 1)) grad(0, t, 0, t + 44, l, t, T, 44, 0.6);
    if (!open(c - 1, r)) grad(l, 0, l + 26, 0, l, t, 26, T, 0.5);
    if (!open(c + 1, r)) grad(l + T, 0, l + T - 26, 0, l + T - 26, t, 26, T, 0.5);
    if (!open(c, r + 1)) grad(0, t + T, 0, t + T - 16, l, t + T - 16, T, 16, 0.45);
  }
  // สันผนัง แล้วหน้าผนังสูง 2 ช่อง
  const face = (c, r) => !open(c, r) && (open(c, r + 1) || (open(c, r + 2) && !open(c, r + 1)));
  x.lineWidth = 4;
  for (let r = 0; r < L.h; r++) for (let c = 0; c < w; c++) if (!open(c, r) && !face(c, r)) {
    const l = c * T, t = r * T, near = [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1], [c - 1, r - 1], [c + 1, r - 1], [c - 1, r + 1], [c + 1, r + 1]].some(([a, b]) => open(a, b) || face(a, b));
    if (!near) continue;
    x.fillStyle = K.ridge[0]; x.fillRect(l, t, T, T); x.fillStyle = K.ridge[1];
    const e = (a, b) => open(a, b) || face(a, b);
    if (e(c, r - 1)) x.fillRect(l, t, T, 4); if (e(c, r + 1)) x.fillRect(l, t + T - 4, T, 4); if (e(c - 1, r)) x.fillRect(l, t, 4, T); if (e(c + 1, r)) x.fillRect(l + T - 4, t, 4, T);
  }
  for (let r = 1; r < L.h - 1; r++) for (let c = 0; c < w; c++) if (!open(c, r) && open(c, r + 1) && !(face(c - 1, r) && open(c - 1, r + 1))) {
    let n = 1; while (!open(c + n, r) && open(c + n, r + 1) && c + n < w) n++;
    (L.place === 'hospital' ? wallFace : (...a) => paintFace(L.place, ...a))(x, c * T, (r - 1) * T, n * T, splats); smirch(x, c * T, (r - 1) * T, n * T, splats, K);
  }
  // ป้ายชื่อห้อง
  const SIGN = { ...COMMON_SIGN, ...K.sign };
  for (const m of L.rooms) if (SIGN[m.type]) {
    const can = []; for (let c = m.x0 + 1; c < m.x1 - 2; c++) if ([0, 1, 2].every(k => !open(c + k, m.y0 - 1)) && (!L.exit || L.exit.room !== m.id || Math.abs(L.exit.x - (c + 1.5) * T) > 150)) can.push((c + 1.5) * T);
    const a = can.find(v => !L.props.some(o => o.h > 145 && o.room === m.id && Math.abs(o.x - v) < 54 + o.h * 0.5 && o.y - o.h < m.t - 50)) ?? can[0], b = m.t - 74; if (!a) continue;
    x.fillStyle = '#0b1113'; x.fillRect(a - 54, b - 13, 108, 26); x.fillStyle = m.type === 'boss' ? '#b01226' : m.type === 'vault' ? '#a77d17' : K.plate; x.fillRect(a - 51, b - 10, 102, 20);
    x.fillStyle = '#e8f3ee'; x.font = '700 14px Mali, sans-serif'; x.textAlign = 'center'; x.fillText(tr(SIGN[m.type]), a, b + 5);
  }
  // แสงไฟมีสีตามสถานที่ อบลงพื้นเลย ไม่กินแรงตอนเล่น
  x.save(); x.globalCompositeOperation = 'lighter';
  const tint = (a, b, r, k) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${K.light},${k})`); g.addColorStop(0.4, `rgba(${K.light},${k * 0.4})`); g.addColorStop(1, `rgba(${K.light},0)`); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
  for (const o of L.props) if (o.light) tint(o.x + o.light[0], o.y - 20, o.light[2] * 0.8, 0.24);
  for (const q of L.lamps) if (q.lit) tint(q.x, q.y, q.r, 0.11);
  x.restore();
}
// เลือดบนผนัง: รอยสาดไหลย้อย รอยมือลาก ตัวหนังสือ และศพแขวน
function smirch(x, l, t, w, splats, K) {
  const H = T * 2, one = a => a[Math.floor(Math.random() * a.length)]; x.save(); x.beginPath(); x.rect(l, t, w, H + 26); x.clip();
  for (let i = 0; i < w / 130; i++) { const a = R(l, l + w), b = t + R(18, 58), s = R(44, 104); x.globalAlpha = R(0.6, 0.95); x.drawImage(splats[i % splats.length], a - s / 2, b - s / 2, s, s); x.fillStyle = one(['#5a0210', '#74061a']); for (let n = 0; n < 5; n++) { const p = a + R(-s, s) * 0.26, h = R(14, 60); x.fillRect(p, b, R(2, 4), Math.min(h, t + H - b)); } }
  x.globalAlpha = 1; for (let i = 0; i < w / 260; i++) hand(x, R(l + 20, l + w - 20), t + R(38, 62), R(12, 16), R(-0.4, 0.4), R(20, 46));
  if (w > 330 && Math.random() < 0.6) scrawl(x, R(l + 230, l + w - 90), t + R(54, 74), tr(one(WORDS)), R(20, 30));
  for (let a = l + R(60, 260); a < l + w - 40; a += R(230, 520)) if (Math.random() < K.hang) { hanging(x, a, t); }
  x.restore();
}
function wallFace(x, l, t, w, splats) {
  const H = T * 2; x.save(); x.beginPath(); x.rect(l, t, w, H); x.clip();
  let g = x.createLinearGradient(0, t, 0, t + H); g.addColorStop(0, '#7d8d86'); g.addColorStop(0.45, '#a3b4ab'); g.addColorStop(1, '#8b9a92'); x.fillStyle = g; x.fillRect(l, t, w, H);
  x.fillStyle = '#3f6a6b'; x.fillRect(l, t + 44, w, H - 44); // กระเบื้องครึ่งล่าง
  for (let a = l; a < l + w; a += 16) for (let b = t + 48; b < t + H - 8; b += 14) { const k = Math.random(); x.fillStyle = k < 0.06 ? '#24393a' : k < 0.5 ? '#5f9392' : k < 0.75 ? '#578786' : '#6b9f9c'; x.fillRect(a + 1, b + 1, 14, 12); }
  x.fillStyle = '#22383a'; x.fillRect(l, t + 42, w, 5); x.fillStyle = '#10191b'; x.fillRect(l, t + H - 8, w, 8); x.fillStyle = '#a9b8b0'; x.fillRect(l, t, w, 3);
  for (let i = 0; i < w / 90; i++) { // คราบน้ำไหล รอยแตก และเลือด
    const a = R(l, l + w), k = Math.random();
    if (k < 0.55) { g = x.createLinearGradient(0, t, 0, t + R(50, H)); g.addColorStop(0, 'rgba(28,20,8,.55)'); g.addColorStop(1, 'rgba(28,20,8,0)'); x.fillStyle = g; x.fillRect(a, t, R(8, 34), H); }
    else if (k < 0.8) { x.strokeStyle = '#1c2624'; x.lineWidth = 2; x.beginPath(); x.moveTo(a, t); let p = a, q = t; for (let n = 0; n < 5; n++) x.lineTo(p += R(-12, 12), q += R(6, 14)); x.stroke(); }
    else { const s = R(40, 84); x.globalAlpha = 0.8; x.drawImage(splats[i % splats.length], a - s / 2, t + R(0, 40) - 10, s, s); x.fillStyle = '#7c0216'; for (let n = 0; n < 3; n++) x.fillRect(a + R(-16, 16), t + 40, 3, R(14, 50)); x.globalAlpha = 1; }
  }
  g = x.createLinearGradient(l, 0, l + w, 0); const e = Math.min(0.2, 30 / w); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(e, 'rgba(0,0,0,0)'); g.addColorStop(1 - e, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = g; x.fillRect(l, t, w, H);
  x.restore();
}
const box = (c, x, y, w, h, r, fill, line = '#120b08', lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
// ภาพประตู: วงกบอยู่กับที่ บานเลื่อนออกสองข้าง
const FX = 0.075, FT = 0.065;
function leaves(c, m, l, t, W, H, s) {
  const iw = m.width, ih = m.height, sw = iw * (0.5 - FX), sh = ih * (0.985 - FT);
  c.save(); c.beginPath(); c.rect(l, t, W * 2, H); c.clip();
  c.drawImage(m, iw * FX, ih * FT, sw, sh, l - s, t, W, H); c.drawImage(m, iw / 2, ih * FT, sw, sh, l + W + s, t, W, H); c.restore();
}
function frame(c, m, l, t, W, H) {
  const iw = m.width, ih = m.height, f = 8;
  c.drawImage(m, 0, 0, iw * FX, ih, l - f, t - f, f, H + f); c.drawImage(m, iw * (1 - FX), 0, iw * FX, ih, l + W * 2, t - f, f, H + f); c.drawImage(m, 0, 0, iw, ih * FT, l - f, t - f, W * 2 + f * 2, f);
}
const made = {};
function doorArt(img, kind) {
  if (L.place === 'hospital') return img[{ boss: 'hospital_door_boss', vault: 'hospital_door_vault', exit: 'hospital_exit' }[kind] || 'hospital_door'];
  return made[L.place + kind] || (made[L.place + kind] = makeDoor(L.place, kind));
}
export function drawDoor(c, d, img) {
  const [a, b] = DOORC[d.kind], lock = d.kind !== 'door';
  if (d.vert) { // มองจากด้านข้าง เห็นเป็นแผ่นบาง
    const h = (d.B - d.t) * (1 - d.o); c.fillStyle = '#0d1416'; c.fillRect(d.x - 13, d.t, 26, 5); c.fillRect(d.x - 13, d.B - 5, 26, 5);
    if (d.o > 0.97) return; c.fillStyle = '#0a0f11'; c.fillRect(d.x - 10, d.t, 20, h); c.fillStyle = a; c.fillRect(d.x - 7, d.t, 14, h - 3); c.fillStyle = b; c.fillRect(d.x - 7, d.t + h * 0.62, 14, h * 0.38 - 3);
    if (lock) lamp(c, d.x, d.y - 8, a); return;
  }
  const W = (d.R - d.l) / 2, H = T * 2, t = d.B - H, s = W * d.o;
  const m = doorArt(img, d.kind);
  if (d.o < 0.98) leaves(c, m, d.l, t, W, H, s); frame(c, m, d.l, t, W, H);
  if (d.kind === 'vault' && !d.open) lamp(c, d.x, t + H * 0.55, a);
}
function lamp(c, x, y, col) { box(c, x - 11, y - 9, 22, 19, 4, col, '#120b08', 3); c.strokeStyle = '#120b08'; c.beginPath(); c.arc(x, y - 9, 6, Math.PI, 0); c.stroke(); c.fillStyle = '#120b08'; c.fillRect(x - 2, y - 3, 4, 8); }
export function drawExit(c, e, t, img) {
  const l = e.x - T, y = e.y - T * 2, g = e.open;
  c.fillStyle = '#0a0f10'; c.fillRect(l - 6, y - 6, T * 2 + 12, T * 2 + 6);
  if (g) { const a = c.createLinearGradient(0, y, 0, e.y); a.addColorStop(0, '#0c3a22'); a.addColorStop(1, '#8dffb8'); c.fillStyle = a; c.fillRect(l, y, T * 2, T * 2); c.fillStyle = '#d8ffe6'; c.globalAlpha = 0.5 + Math.sin(t * 4) * 0.2; c.beginPath(); c.moveTo(e.x - 20, y); c.lineTo(e.x + 20, y); c.lineTo(e.x + T, e.y); c.lineTo(e.x - T, e.y); c.fill(); c.globalAlpha = 1; }
  else leaves(c, doorArt(img, 'exit'), l, y, T, T * 2, 0);
  frame(c, doorArt(img, 'exit'), l, y, T, T * 2);
  if (g) c.drawImage(img.hospital_exit_sign, e.x - 52, y - 40, 104, 32); else box(c, e.x - 50, y - 32, 100, 25, 4, g ? '#0f9d4c' : '#4a1016', '#08100b', 3); c.fillStyle = g ? '#0b4a22' : '#ff8a94'; c.font = '700 16px Mali, sans-serif'; c.textAlign = 'center'; c.fillText(tr(['ทางออก', 'EXIT']), e.x, y - (g ? 18 : 14));
}
export function drawFuse(c, f, t) {
  const y = f.y - 84; box(c, f.x - 22, y, 44, 60, 4, '#6b6f63', '#14100b', 3); c.fillStyle = '#1a1c18'; c.fillRect(f.x - 16, y + 8, 32, 34);
  for (const i of [0, 1]) { const x = f.x - 9 + i * 18; if (i < f.n) { c.fillStyle = '#ff9a3c'; c.fillRect(x - 5, y + 13, 10, 24); c.fillStyle = '#ffe9b0'; c.fillRect(x - 5, y + 21, 10, 7); } else { c.strokeStyle = '#6b6f63'; c.lineWidth = 2; c.strokeRect(x - 5, y + 13, 10, 24); } }
  c.fillStyle = f.n > 1 ? '#5dff8f' : Math.sin(t * 6) > 0 ? '#ff3b4e' : '#5a1218'; c.beginPath(); c.arc(f.x, y + 51, 5, 0, 7); c.fill();
}
const CHESTW = { box: 62, gun: 78, rare: 74 };
export const ART = ['hospital_door', 'hospital_door_vault', 'hospital_door_boss', 'hospital_exit', 'hospital_exit_sign', ...['box', 'gun', 'rare'].flatMap(k => ['chest_' + k, `chest_${k}_open`]), ...['bandage', 'medkit', 'armor', 'coffee', 'energy', 'yantra', 'whetstone', 'rapid', 'key_boss', 'key_vault', 'fuse', 'charm_dmg', 'charm_speed', 'charm_hp', 'charm_cd'].map(k => 'item_' + k)];
export function drawChest(c, o, t, img, bake) {
  const m = img[`chest_${o.look}${o.open ? '_open' : ''}`], w = CHESTW[o.look], h = w * m.height / m.width;
  c.drawImage(bake(m, h), o.x - w / 2, o.y + 3 - h, w, h);
  if (o.look === 'rare' && !o.open) { const r = 15 + Math.sin(t * 5) * 5, y = o.y + 3 - h * 0.5, g = c.createRadialGradient(o.x, y, 0, o.x, y, r); g.addColorStop(0, '#ff5a6ecc'); g.addColorStop(1, '#ff2a4400'); c.fillStyle = g; c.fillRect(o.x - r, y - r, r * 2, r * 2); }
}
// ระดับของไอเทมที่ไม่ใช่อาวุธ กุญแจกับฟิวส์ใช้สีของประตูแทน
const TIER = { bandage: 0, ammo: 0, coffee: 0, medkit: 1, armor: 1, energy: 1, rapid: 1, stone: 2, charm: 2, yantra: 3 };
export const tierOf = i => i.kind === 'key' || i.kind === 'coin' || i.kind === 'note' ? -1 : i.kind === 'gun' ? i.ammo?.r || 0 : TIER[i.kind];
export const ITEMC = i => i.kind === 'note' ? '#f6e3b4' : i.kind === 'key' ? KEYC[i.key] : RARITY[tierOf(i)].color;
const ITEMH = { bandage: 34, medkit: 38, armor: 42, coffee: 46, energy: 46, yantra: 46, stone: 34, rapid: 46, charm: 42, key: 42 };
export function drawItemArt(c, i, img, bake) { // จุดกลางไอเทมอยู่ที่ (0, 0)
  const k = i.kind;
  if (k === 'note') { c.rotate(-0.16); c.fillStyle = '#0009'; c.fillRect(-13, -17, 30, 38); c.fillStyle = '#e9d9b0'; c.fillRect(-15, -20, 30, 38); c.fillStyle = '#6b5a3c'; for (let y = -13; y < 12; y += 6) c.fillRect(-10, y, y > 4 ? 11 : 20, 2); c.fillStyle = '#8f061b'; c.beginPath(); c.ellipse(8, 11, 8, 6, 0.4, 0, 7); c.fill(); }
  if (ITEMH[k]) { const m = img['item_' + (k === 'stone' ? 'whetstone' : k === 'charm' ? 'charm_' + i.up : k === 'key' ? (i.key === 'fuse' ? 'fuse' : 'key_' + i.key) : k)], h = ITEMH[k], w = h * m.width / m.height; c.drawImage(bake(m, h), -w / 2, -h / 2 - 2, w, h); }
  if (k === 'ammo') { const m = img.item_ammo, h = 32; c.drawImage(m, -h * m.width / m.height / 2, -h / 2, h * m.width / m.height, h); }
  if (k === 'gun') { const g = WEAPONS[i.gun], m = img[g.sprite], h = g.w * m.height / m.width; c.rotate(-0.25); c.drawImage(bake(m, h), -g.w / 2, -h / 2, g.w, h); }
}

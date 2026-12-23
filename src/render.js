import { MAP, MAPS, HEROES, ENEMIES, WEAPONS, GRIP, PLACES, RARITY } from './config.js';
import { G, clamp, rand, gibGrid } from './state.js';
import { L, T, KINDS } from './world.js';
import { LOOK } from './theme.js';
import { bit, hand, BITS } from './goreart.js';
import { CAR, CARS } from './stage.js';
import { weak } from './finisher.js';
import { paintLevel, drawDoor, drawExit, drawFuse, drawChest, drawItemArt, ITEMC, tierOf, KEYC, ART } from './art.js';
import { tr } from './i18n.js';
import { save } from './save.js';
import { input } from './input.js';
import { aimShape } from './skills.js';
import { dimming } from './scares.js';
import { RIG, handOf, gripOf, faceOf, tilt } from './rig.js';

const CORE = ['weapon_bat', 'projectile_slipper', 'item_ammo', ...ART, ...Object.values(WEAPONS).map(w => w.sprite)];
const img = {}, white = {};
// ตำแหน่งตาในภาพ [x1, x2, y, สี] ใช้วาดตาเรืองแสงในความมืด
const EYES = { ghost: [0.53, 0.685, 0.22, '#ff1f3d'], kuman: [0.43, 0.725, 0.35, '#ffd23d'], krasue: [0.61, 0.845, 0.235, '#ff5a1f'], jiangshi: [0.36, 0.55, 0.17, '#ff1f3d'],
  pret: [0.64, 0.81, 0.125, '#ffe27a'], phitakhon: [0.45, 0.63, 0.29, '#ff1f3d'], king: [0.49, 0.635, 0.29, '#4ff4ff'],
  headnurse: [0.552, 0.552, 0.15, '#ff1f2a'], stitched: [0.635, 0.694, 0.136, '#ffd21f'], pob: [0.596, 0.685, 0.153, '#ff1f1f'], dancer: [0.449, 0.522, 0.266, '#ffffff'], maenak: [0.53, 0.571, 0.112, '#ff2038'], crawler: [0.714, 0.714, 0.19, '#ffc53d'], surgeon: [0.624, 0.693, 0.206, '#ff2a1f'],
  clown: [0.471, 0.578, 0.228, '#ff5a4a'], doll: [0.536, 0.685, 0.345, '#e8e0ff'], ringmaster: [0.481, 0.541, 0.177, '#ff2a1f'], prai: [0.564, 0.655, 0.158, '#8ff5ff'], krahang: [0.615, 0.658, 0.138, '#ffae1f'], naga: [0.733, 0.817, 0.256, '#ff2a1f'] };
Object.assign(EYES, { magistrate: [0.425, 0.484, 0.134, '#8dff4a'], elder: [0.662, 0.731, 0.112, '#d8ff3d'], mistress: [0.515, 0.562, 0.208, '#ffffff'], puppet: [0.624, 0.624, 0.125, '#ff8a2e'], giggles: [0.59, 0.658, 0.283, '#ff8a1f'],
  flyer: [0.627, 0.665, 0.326, '#ff8a1f'], drowned: [0.559, 0.559, 0.112, '#5ff2ff'], leech: [0.613, 0.677, 0.124, '#b6ff3d'] }); // ผู้ล่าใส่หน้ากากไม่มีตาเรืองแสง เห็นยากในความมืด
const FACE = { mask: [0.42, 0.42, 0.1], quiet: [0.53, 0.53, 0.09] };
let cv, ctx, ground, dark, dctx, light, dpr = 1, gore = [], fog, vign, warm = false;
const splats = [], heroArt = {};
let scale = 1, full = 1, size = '', red; // scale = พิกเซลต่อหน่วยโลกของภาพที่เตรียมไว้ คิดจากความละเอียดเต็มเสมอ ลดความละเอียดกลางเกมจึงไม่ต้องเตรียมภาพใหม่
let baked = new WeakMap(), dots = {}, words = new Map();
// ย่อภาพไว้ล่วงหน้าให้พอดีขนาดบนจอ ไม่ต้องย่อภาพใหญ่ใหม่ทุกเฟรม
function bake(src, h) {
  let m = baked.get(src); if (!m) baked.set(src, m = new Map());
  let c = m.get(h);
  if (!c) {
    const H = Math.ceil(h * scale);
    if (H >= src.height) c = src;
    else { c = make(Math.max(1, Math.round(src.width * H / src.height)), H); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, H); }
    m.set(h, c);
  }
  return c;
}
// วงกลมสีเดียววาดครั้งเดียวแล้วใช้ซ้ำ
function dot(color) {
  let c = dots[color];
  if (!c) { c = dots[color] = make(48, 48); const x = c.getContext('2d'); x.fillStyle = color; x.beginPath(); x.arc(24, 24, 23, 0, 7); x.fill(); }
  return c;
}
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export async function loadArt(canvas) {
  cv = canvas; ctx = cv.getContext('2d', { alpha: false });
  await Promise.all(CORE.map(load));
  light = make(256, 256);
  let x = light.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 12; i++) splats.push(makeSplat(i));
  ground = make(4, 4); veil = make(4, 4);
  img.weapon_bat = bloody(img.weapon_bat, 4, 0, 0.55);
  makeFog();
  dark = make(4, 4); dctx = dark.getContext('2d');
}
const load = n => img[n] ? null : new Promise((ok, bad) => {
  // ถอดภาพให้เสร็จก่อน จะได้ไม่สะดุดตอนโผล่ครั้งแรก
  const i = new Image(); i.onload = () => { const done = () => { img[n] = i; ok(); }; i.decode ? i.decode().then(done, done) : done(); }; i.onerror = () => bad(new Error('โหลดภาพไม่ได้: ' + n)); i.src = `assets/${n}.webp`;
});
function whiten(n) { // เงาขาวสำหรับกระพริบตอนโดนยิง
  const c = make(img[n].width, img[n].height), x = c.getContext('2d');
  x.drawImage(img[n], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); white[n] = c;
}
// โหลดเฉพาะภาพที่แมปและตัวละครนี้ใช้
export async function loadStage(map, hero) {
  const M = MAPS[map], P = PLACES[map], kinds = [...new Set([...P.floors.flatMap(f => f.foes.map(f => f[0])), ...P.lurk, ...P.boss, 'mask', 'quiet', ...(P.hunter ? [P.hunter] : [])])], foes = new Set(kinds.flatMap(k => [k, ENEMIES[k].minion]).filter(Boolean).map(k => ENEMIES[k].sprite)), h = 'hero_' + hero, parts = [h, h + '_near', ...(RIG[hero].far && !RIG[hero].far.copy ? [h + '_far'] : [])];
  await Promise.all([...foes, ...parts, ...Object.keys(KINDS[map]).map(k => `${map}_${k}`), M.tile, ...(M.extra || []), ...LOOK[map].body].map(load));
  for (const n of foes) if (!white[n]) { whiten(n); if (n !== 'enemy_kuman' && n !== 'enemy_doll') img[n] = bloody(img[n], n.startsWith('hunter') ? 4 : 7, 0.4); }
  // ฮีโร่เปื้อนเลือดมากขึ้นตามจำนวนผีที่ฆ่า
  for (const n of parts) if (!heroArt[n]) { whiten(n); const body = n === h, a = bloody(img[n], body ? 5 : 1, 0.3); heroArt[n] = [img[n], a, bloody(a, body ? 9 : 2, 0.15)]; }
  heroArt[h].names = parts;
}
let veil, veilV = -1, lampK = 1;
const fire = ['255,214,120|255,120,20', '255,150,40|220,50,8', '190,50,14|90,12,6'].map(v => {
  const c = make(96, 96), x = c.getContext('2d'), [a, b] = v.split('|');
  for (let i = 0; i < 9; i++) { // ลิ้นไฟหลายก้อนซ้อนกันให้ขอบไม่เป็นวงกลม
    const u = i * 0.7, d = i ? 20 : 0, X = 48 + Math.cos(u) * d, Y = 48 + Math.sin(u) * d, r = i ? 16 + i % 3 * 5 : 32, g = x.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, `rgba(${a},${i ? 0.4 : 0.9})`); g.addColorStop(0.5, `rgba(${b},${i ? 0.25 : 0.5})`); g.addColorStop(1, `rgba(${b},0)`); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  }
  return c;
});
// รอยเลือดสาด: ก้อนหนา ขอบคล้ำ แฉกยาวไม่เท่ากัน หยดกระเซ็นไกล และคราบเปียกสะท้อนแสง
function makeSplat(i) {
  const c = make(200, 200), x = c.getContext('2d'); x.translate(100, 100); const long = i % 3 === 0, aim = rand(6.28);
  const blobs = [[0, 0, 26]]; for (let k = 0; k < 12; k++) { const a = rand(6.28), d = rand(12, 34); blobs.push([Math.cos(a) * d, Math.sin(a) * d, rand(7, 18)]); }
  const rays = Array.from({ length: 13 }, () => [long ? aim + rand(-0.6, 0.6) : rand(6.28), rand(40, long ? 94 : 76), rand(1.5, 5), rand(0.06, 0.16)]);
  const drops = Array.from({ length: 26 }, () => { const a = long && Math.random() < 0.7 ? aim + rand(-0.7, 0.7) : rand(6.28), d = rand(46, 96); return [Math.cos(a) * d, Math.sin(a) * d, rand(0.8, 4.2)]; });
  for (const [g, col] of [[2.5, '#260006'], [0, ['#560210', '#660415', '#45010b'][i % 3]]]) {
    x.fillStyle = col; const dot = (a, b, r) => { x.beginPath(); x.arc(a, b, r + g, 0, 7); x.fill(); };
    for (const q of blobs) dot(...q);
    for (const [a, l, r, w] of rays) { x.beginPath(); x.moveTo(Math.cos(a - w - g * 0.02) * 24, Math.sin(a - w - g * 0.02) * 24); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.lineTo(Math.cos(a + w + g * 0.02) * 24, Math.sin(a + w + g * 0.02) * 24); x.fill(); dot(Math.cos(a) * l, Math.sin(a) * l, r); }
    if (!g) for (const q of drops) dot(...q);
  }
  x.fillStyle = 'rgba(135,10,30,.55)'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(rand(-22, 22), rand(-22, 22), rand(5, 13), rand(3, 8), rand(3), 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,140,155,.2)'; x.beginPath(); x.ellipse(-13, -15, 12, 4, -0.6, 0, 7); x.fill(); x.beginPath(); x.ellipse(12, 8, 5, 2, -0.6, 0, 7); x.fill();
  return c;
}
function bloody(src, n, top, left = 0) {
  const c = make(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < n; i++) {
    const s = rand(0.2, 0.42) * Math.min(260, Math.max(c.width, c.height)), px = rand(left, 1) * c.width, py = rand(top, 1) * c.height;
    x.globalAlpha = 0.88; x.save(); x.translate(px, py); x.rotate(rand(6.28)); x.drawImage(splats[i % splats.length], -s / 2, -s / 2, s, s); x.restore();
    x.fillStyle = '#7c0216'; x.fillRect(px - 2, py, 4, rand(15, 50)); // เลือดไหลย้อย
  }
  return c;
}
function makeFog() {
  fog = make(512, 512); const x = fog.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const r = rand(60, 130), a = rand(512), b = rand(512);
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { // วนขอบให้ต่อกันสนิท
      if (a + ox + r < 0 || a + ox - r > 512 || b + oy + r < 0 || b + oy - r > 512) continue;
      const g = x.createRadialGradient(a + ox, b + oy, 0, a + ox, b + oy, r); g.addColorStop(0, 'rgba(190,170,190,.16)'); g.addColorStop(1, 'rgba(190,170,190,0)');
      x.fillStyle = g; x.fillRect(a + ox - r, b + oy - r, r * 2, r * 2);
    }
  }
}
let ponds = null;
function pond() { // แอ่งเลือดซึม ขอบเรียบกว่ารอยสาด
  ponds ||= Array.from({ length: 4 }, () => { const c = make(160, 160), x = c.getContext('2d'); x.translate(80, 80); const b = Array.from({ length: 9 }, (_, i) => { const a = i * 0.7, d = i ? rand(18, 34) : 0; return [Math.cos(a) * d, Math.sin(a) * d, i ? rand(14, 26) : 40]; }); for (const [g, k] of [[3, '#1f0005'], [0, '#45010b'], [-9, '#5a0411']]) { x.fillStyle = k; for (const [p, q, r] of b) { x.beginPath(); x.arc(p, q, Math.max(1, r + g), 0, 7); x.fill(); } } x.fillStyle = 'rgba(255,150,160,.14)'; x.beginPath(); x.ellipse(-16, -18, 18, 5, -0.4, 0, 7); x.fill(); return c; });
  return ponds[Math.floor(rand(4))];
}
const CH = 256; // แผ่นเลือดแบ่งเป็นช่อง ๆ (เหลื่อมกัน 1px กันรอยต่อ) เปื้อนช่องไหนแก้แค่ช่องนั้น
let soakN = false;
function soak() {
  const relay = a => { for (const q of gore) { q.g.globalAlpha = a; q.g.drawImage(ground, -q.x, -q.y); q.g.globalAlpha = 1; } };
  if (G.wipe) { relay(1); G.wipe = false; }
  if (G.dry) { relay(0.3); G.dry = false; }
  if ((soakN = !soakN) && G.stains.length < 60) return; const until = performance.now() + 1.6;
  for (const s of G.stamps.splice(0, 4)) for (const q of gore) if (s.x + (s.R || 50) > q.x && s.x - (s.R || 50) < q.x + CH + 2 && s.y + (s.R || 50) > q.y && s.y - (s.R || 50) < q.y + CH + 2) { q.g.save(); q.g.translate(-q.x, -q.y); layGib(q.g, s); q.g.restore(); } // เศษซากฝังลงพื้น
  const cap = (c, r) => L.solid[r * L.w + c] === 1 && L.solid[(r + 1) * L.w + c] === 1 && L.solid[(r + 2) * L.w + c] === 1;
  for (let m = 0; m < 20 && G.stains.length && performance.now() < until; m++) { const s = G.stains.shift(); if (s.hand !== undefined) { for (const q of gore) if (s.x + 40 > q.x && s.x - 40 < q.x + CH && s.y + 40 > q.y && s.y - 40 < q.y + CH) { q.g.save(); q.g.translate(-q.x, -q.y); hand(q.g, s.x, s.y, s.r, s.hand, 0, '#a30a22'); q.g.restore(); } continue; } // ที่เหลือทำเฟรมถัดไป
    const r = s.r * 1.6, t = rand(6.28), k = s.pool ? pond() : splats[Math.floor(rand(splats.length))], R = r * 1.42;
    for (const q of gore) {
      if (s.x + R < q.x || s.y + R < q.y || s.x - R > q.x + CH + 2 || s.y - R > q.y + CH + 2) continue;
      const g = q.g; g.save(); g.translate(-q.x, -q.y); g.save(); g.globalAlpha = 0.85; g.translate(s.x, s.y); if (!s.drip) g.scale(1, 0.72); g.rotate(s.drip ? 0 : s.pool ? s.x : t); g.drawImage(k, -r, -r, r * 2, r * 2); g.restore();
      if (s.drip) { g.fillStyle = '#6b0315'; for (let n = 0; n < 4; n++) g.fillRect(s.x + Math.sin(s.x + n * 2) * r * 0.5, s.y, 1.5 + n % 3, r * (0.4 + (n * 0.37 % 1) * 0.9)); }
      for (let b = Math.floor((s.y - r) / T); b <= (s.y + r) / T; b++) for (let a = Math.floor((s.x - r) / T); a <= (s.x + r) / T; a++) if (a >= 0 && b >= 0 && a < L.w && b < L.h - 2 && cap(a, b)) g.drawImage(ground, a * T, b * T, T, T, a * T, b * T, T, T); // เลือดไม่เปื้อนสันผนัง
      g.restore();
    }
  }
}
const pieces = new Map();
function layGib(g, q) {
  if (q.bit) { const c = bit(q.bit, q.n), S = 80 * q.s; g.save(); g.translate(q.x, q.y - q.z - 4); g.rotate(q.rot); g.drawImage(c, -S / 2, -S / 2, S, S); g.restore(); return; }
  if (!q.c) return; const R = q.R; g.save(); g.translate(q.x, q.y - 5); g.rotate(q.rot); g.scale(q.face, 1); g.drawImage(q.c, -R, -R, R * 2, R * 2); g.restore();
}
// ชิ้นส่วนของผีหนึ่งแบบ ตัดครั้งเดียวแล้วใช้ซ้ำ
function piece(q) {
  const i = img[q.sprite], w = q.uw * i.width, h = q.vh * i.height, k = q.h / h; q.R = q.half !== undefined ? Math.hypot(w, h) * k * 0.5 + 3 : Math.max(w, h) * k * 0.56 + 3;
  const id = [q.sprite, q.u, q.v, q.h, q.half].join(); q.c = pieces.get(id); if (!q.c) pieces.set(id, q.c = cutGib(q, i, w, h, k, q.R));
}
function drawGib(q) {
  if (q.bit) { if (q.z > 3) shadow(q.x, q.y, 8, 0.3); layGib(ctx, q); return; }
  if (!q.c) piece(q); const R = q.R;
  if (q.z > 3) shadow(q.x, q.y, 9, 0.3);
  ctx.save(); ctx.translate(q.x, q.y - q.z - 5); ctx.rotate(q.rot); ctx.scale(q.face, 1); ctx.drawImage(q.c, -R, -R, R * 2, R * 2); ctx.restore();
}
function cutGib(q, i, w, h, k, R) {
  const c = make(Math.ceil(R * 2 * scale), Math.ceil(R * 2 * scale)), ctx = c.getContext('2d'); ctx.scale(c.width / R / 2, c.width / R / 2); ctx.translate(R, R);
  if (q.half !== undefined) { // ครึ่งตัวจากท่าปิดฉาก: รอยตัดหยักเปื้อนเลือด เห็นเนื้อกับกระดูก
    const W = w * k, H = h * k, s = q.half, up = s === 'b' || s === 't', N = 12, L = up ? W : H, F = clamp((up ? H : W) / 85, 0.22, 1), e = i => (i % 2 ? 5 * F : 0) + Math.abs(Math.sin(i * 5.1 + q.h)) * 6 * F, pt = (i, d) => { const a = -L / 2 + L * i / N, m = (up ? H : W) / 2 - d; return s === 'b' ? [a, m] : s === 't' ? [a, -m] : s === 'r' ? [m, a] : [-m, a]; };
    ctx.drawImage(i, q.u * i.width, q.v * i.height, w, h, -W / 2, -H / 2, W, H); if (!s) return c;
    ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.moveTo(...pt(0, -4)); for (let n = 0; n <= N; n++) ctx.lineTo(...pt(n, e(n))); ctx.lineTo(...pt(N, -4)); ctx.fill();
    ctx.globalCompositeOperation = 'source-atop'; for (const [d, col] of [[22, '#4d000caa'], [15, '#a30c22'], [6, '#e0485a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(...pt(0, -4)); for (let n = 0; n <= N; n++) ctx.lineTo(...pt(n, e(n) + F * d * (0.6 + 0.5 * Math.abs(Math.sin(n * 2.3))))); ctx.lineTo(...pt(N, -4)); ctx.fill(); }
    ctx.fillStyle = '#e8dcc0'; for (const n of [N * 0.42, N * 0.55]) { const [x, y] = pt(n, 9 * F); ctx.beginPath(); ctx.ellipse(x, y, 4.5 * F, 4.5 * F, 0, 0, 7); ctx.fill(); } return c;
  }
  // ตัดเป็นก้อนขอบขรุขระ แล้วให้รอยแผลเป็นสีเลือด
  const W = w * k / 2, H = h * k / 2; ctx.beginPath();
  for (let n = 0; n < 9; n++) { const a = n / 9 * 6.283, m = 0.78 + 0.3 * Math.abs(Math.sin(n * 2.4 + q.u * 9 + q.v * 5)); ctx.lineTo(Math.cos(a) * W * m, Math.sin(a) * H * m); }
  ctx.closePath(); ctx.fillStyle = '#8f061b'; ctx.fill(); ctx.strokeStyle = '#4d000c'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
  ctx.drawImage(i, q.u * i.width, q.v * i.height, w, h, -W, -H, W * 2, H * 2); return c;
}
export function buildGround() {
  ground.width = MAP.w; ground.height = MAP.h; warm = true; pieces.clear();
  gore = []; for (let y = 0; y < MAP.h; y += CH) for (let x = 0; x < MAP.w; x += CH) { const c = make(CH + 2, CH + 2); gore.push({ c, x: x - 1, y: y - 1, g: c.getContext('2d', { alpha: false }) }); }
  L.lamps = L.rooms.flatMap(m => { if (m.type === 'arena') return Array.from({ length: 15 }, (_, i) => ({ x: m.l + (m.r - m.l) * (i % 5 + 0.5) / 5, y: m.t + (m.b - m.t) * (Math.floor(i / 5) + 0.5) / 3, r: 440, start: false, lit: i === 7 ? 1 : i % 4 === 1 ? 2 : 1 })); const n = Math.max(1, Math.round((m.r - m.l) / 620)); return Array.from({ length: n }, (_, i) => ({ x: m.l + (m.r - m.l) * (i + 0.5) / n, y: m.cy, r: Math.max(380, (m.b - m.t) * 0.95), start: m.type === 'start', lit: n > 1 && m.lit === 1 && i % 3 === 1 ? 2 : m.lit })); });
  paintLevel(ground.getContext('2d'), img, splats); G.wipe = true; veil.width = L.w; veil.height = L.h; veilV = -1;
}
function drawStatic() { drawExit(ctx, L.exit, G.t, img); if (L.fuse) drawFuse(ctx, L.fuse, G.t); }
export function resizeCanvas(w, h, k = 1) {
  full = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(2.8e6 / (w * h)))); dpr = Math.max(0.55, full * k); // จอละเอียดมากไม่วาดเกิน ~2.8 ล้านพิกเซล
  cv.width = w * dpr; cv.height = h * dpr;
  const id = [w, h, full].join(); if (id === size) return; size = id; // เปลี่ยนแค่ความละเอียด ภาพที่เตรียมไว้ยังใช้ได้
  baked = new WeakMap(); words.clear(); digits.clear(); pieces.clear(); warm = true;
  vign = make(Math.ceil(w / 4), Math.ceil(h / 4));
  const x = vign.getContext('2d'), a = vign.width, b = vign.height, g = x.createRadialGradient(a / 2, b / 2, Math.min(a, b) * 0.35, a / 2, b / 2, Math.hypot(a, b) * 0.55);
  g.addColorStop(0, 'rgba(10,0,6,0)'); g.addColorStop(1, 'rgba(10,0,6,.8)'); x.fillStyle = g; x.fillRect(0, 0, a, b);
  red = make(a, b); const y = red.getContext('2d'), v = y.createRadialGradient(a / 2, b / 2, Math.min(a, b) * 0.35, a / 2, b / 2, Math.max(a, b) * 0.65);
  v.addColorStop(0, 'rgba(200,0,20,0)'); v.addColorStop(1, 'rgb(200,0,20)'); y.fillStyle = v; y.fillRect(0, 0, a, b);
  dark.width = Math.ceil(w / 4); dark.height = Math.ceil(h / 4);
}
function shadow(x, y, r, a = 0.35) { const o = ctx.globalAlpha; ctx.globalAlpha = o * a; ctx.drawImage(dot('#000'), x - r, y - r * 0.38, r * 2, r * 0.76); ctx.globalAlpha = o; }
function sprite(name, x, y, h, { face = 1, rot = 0, sx = 1, sy = 1, flash = false, alpha = 1 } = {}) {
  const i = img[name], w = i.width * h / i.height;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(face * sx, sy);
  ctx.drawImage(bake(i, h), -w / 2, -h, w, h);
  if (flash) { ctx.globalAlpha *= 0.75; ctx.drawImage(bake(white[name], h), -w / 2, -h, w, h); }
  ctx.restore();
}
const shade = n => { const k = 'dark:' + n; if (!img[k]) { const c = make(img[n].width, img[n].height), x = c.getContext('2d'); x.drawImage(img[n], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#050308'; x.fillRect(0, 0, c.width, c.height); img[k] = c; } return k; };
function drawShade(s) { // เงาหลอน
  const k = s.t / s.life, a = Math.min(1, k * 8, (1 - k) * 4), h = s.h * (1 + (s.grow || 0) * k); s.a = a; if (s.wait > 0) return;
  sprite(s.dark ? shade(s.sprite) : s.sprite, s.x, s.y - (s.run ? Math.abs(Math.sin(s.t * 16)) * 9 : 0), h, { face: s.face, rot: s.run ? 0.16 * s.face : 0, alpha: a * 0.94 });
}
function drawEnemy(e) {
  const d = e.def;
  if (e.under) { // อยู่ใต้น้ำ เห็นแค่วงคลื่น
    for (let i = 0; i < 3; i++) { const k = (e.t * 0.9 + i / 3) % 1; ctx.strokeStyle = `rgba(255,90,110,${0.7 * (1 - k)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, e.y, 10 + k * 42, 4 + k * 16, 0, 0, 7); ctx.stroke(); }
    return;
  }
  let y = e.y, rot = 0, sx = 1, sy = 1;
  if (d.floats) { y -= 10 + Math.sin(e.t * 3) * 6; rot = Math.sin(e.t * 2) * 0.06; }
  else if (e.type === 'jiangshi') { const k = Math.sin((1 - e.hop / 0.42) * Math.PI); if (e.hop > 0) { y -= k * 42; sy = 1.06; } else { sy = 0.96; sx = 1.04; } }
  else if (e.moving) { const s = e.t * (e.type === 'pret' ? 4 : e.type === 'kuman' ? 14 : 8); y -= Math.abs(Math.sin(s)) * d.h * 0.05; rot = Math.sin(s) * 0.07; }
  if (e.stare > 0.3 && !e.moving) rot = 0.09; if (e.sway) rot += e.sway; if (e.squash) { sy *= e.squash; sx *= 1 + (1 - e.squash) * 0.7; } if (e.reel && e.root > 0 && !G.fin) rot += Math.sin(G.t * 9) * 0.1;
  if (e.act) { const k = Math.sin(G.t * 45) * 2; sx *= 1.05; ctx.translate(k, 0); }
  const h = d.h * (e.big || 1); e.ey = y; shadow(e.x, e.y, e.r * 1.1 * (e.big || 1));
  if (e.elite) { ctx.save(); ctx.globalAlpha = (0.5 + Math.sin(e.t * 5) * 0.15) * e.vis; ctx.strokeStyle = '#ffb52e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r * 1.7, e.r * 0.75, 0, 0, 7); ctx.stroke(); ctx.globalAlpha *= 0.35; ctx.fillStyle = '#ff3b2e'; ctx.fill(); ctx.restore(); }
  sprite(d.sprite, e.x, y, h, { face: e.face, rot, sx, sy, flash: e.flash > 0, alpha: Math.min(1, 0.2 + e.born * 2) * e.vis });
  if (e.char) sprite(shade(d.sprite), e.x, y, h, { face: e.face, rot, sx, sy, alpha: e.char * 0.85 });
  if (e.holds) { ctx.save(); ctx.translate(e.x, y - d.h - 30 + Math.sin(G.t * 4) * 3); ctx.scale(0.8, 0.8); drawItemArt(ctx, { kind: 'key', key: e.holds }, img, bake); ctx.restore(); }
  if (e.root > 0) { ctx.strokeStyle = '#4a321e'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(e.x + i * e.r * 0.6, e.y + 6); ctx.quadraticCurveTo(e.x + i * e.r * 0.9, e.y - d.h * 0.25, e.x - i * e.r * 0.3, e.y - d.h * 0.45); ctx.stroke(); } }
  if (e.hp < e.maxHp && !d.boss) {
    const w = d.hunter ? 96 : d.h > 150 ? 70 : e.elite ? 56 : 40, b = y - h - 9;
    ctx.fillStyle = '#0009'; ctx.fillRect(e.x - w / 2 - 1, b - 1, w + 2, 6);
    ctx.fillStyle = e.elite ? '#ffb52e' : '#ff5d5d'; ctx.fillRect(e.x - w / 2, b, w * Math.max(0, e.hp / e.maxHp), 4);
  }
  if (e.act) ctx.setTransform(ctx._base);
}
const mapTo = (x, y, a, u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
// แขนหนึ่งข้าง: หมุนรอบไหล่ให้มือไปถึง (tx, ty) ถ้าส่ง r มาจะวาดเฉพาะมือ (กำทับด้าม)
function limb(name, A, sx, sy, tx, ty, flash, r) {
  const i = img[name], h = A.h, w = h * i.width / i.height, dx = tx - sx, dy = ty - sy, k = clamp(Math.hypot(dx, dy) / Math.hypot(A.to[0], A.to[1]), 0.25, 1.55);
  ctx.save(); if (r) { ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.clip(); }
  ctx.translate(sx, sy); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(k, 1); ctx.rotate(-Math.atan2(A.to[1], A.to[0]));
  ctx.drawImage(bake(i, h), -A.px[0], -A.px[1], w, h);
  if (flash) { ctx.globalAlpha *= 0.75; ctx.drawImage(bake(white[name], h), -A.px[0], -A.px[1], w, h); }
  ctx.restore();
}
function drawPlayer(p) {
  const face = faceOf(p), bob = Math.abs(Math.sin(p.walk)) * 6, fast = p.dash > 0 || p.rush > 0, R = RIG[p.key], id = 'hero_' + p.key, solo = !R.far;
  shadow(p.x, p.y, 27);
  if (p.six7 > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + Math.sin(G.t * 20) * 0.2; ctx.drawImage(light, p.x - 90, p.y - 140, 180, 180); ctx.restore(); }
  if (p.hide > 0) ctx.globalAlpha = 0.28; else if (p.spin <= 0 && p.inv > 0 && !G.fin && Math.sin(G.t * 40) > 0.3) ctx.globalAlpha = 0.45;
  for (const n of heroArt[id].names) img[n] = heroArt[n][G.kills > 90 ? 2 : G.kills > 20 ? 1 : 0];
  const flash = p.hurt > 0.18, rot = fast ? 0.25 : Math.sin(p.walk) * 0.05 * face, k = p.spin > 0 ? null : p.weapon, w = k && WEAPONS[k], bat = p.swing > 0 || p.slams > 0;
  // จากนี้วาดในกรอบที่ตัวละครหันขวาเสมอ
  ctx.save(); ctx.translate(p.x, p.y - bob); ctx.scale(face * (p.spin > 0 ? Math.cos(G.t * 26) : 1), 1);
  const at = A => { const [x, z] = A.at; return [x * Math.cos(rot) + z * Math.sin(rot), x * Math.sin(rot) - z * Math.cos(rot)]; };
  const N = at(R.near), F = solo ? null : at(R.far), sway = Math.sin(p.walk) * 5;
  let near = [N[0] + R.near.to[0] + sway, N[1] + R.near.to[1]], far = F && [F[0] + R.far.to[0] - sway, F[1] + R.far.to[1]], arms = () => {}, one = false;
  const f = tilt(p.angle, face);
  if (bat) {
    const a = f + (1 - p.swing / 0.24) * Math.PI * 2, C = [R.chest[0], -R.chest[1]], i = img.weapon_bat, h = 105 * i.height / i.width;
    near = mapTo(...C, a, 12, 0); far = mapTo(...C, a, 22, 0); arms = () => { ctx.save(); ctx.translate(...near); ctx.rotate(a); ctx.drawImage(i, -10, -h / 2, 105, h); ctx.restore(); };
  } else if (w && w.blade === 'punch') {
    const s = p.sw, q = s ? Math.sin((1 - s.t / s.dur) * Math.PI) * 34 : 0, C = solo ? [N[0] + 15, N[1] + 4] : [R.chest[0], -R.chest[1]], i = img[w.sprite], W = 36, h = W * i.height / i.width, r = p.ammo[k].r || 0;
    near = mapTo(...C, f, 17 + (s && s.dir > 0 ? q : 0), 5); far = mapTo(...C, f, 25 + (s && s.dir < 0 ? q : 0), -7);
    const glove = t => { ctx.save(); ctx.translate(...t); ctx.rotate(f); arm(i, -W * 0.3, -h / 2, W, h, r); ctx.restore(); }; const b = far; if (solo) near = mapTo(...C, f, 17, 0); const a1 = mapTo(...C, f, 17 + (s && s.dir > 0 ? q : 0), 5); arms = part => glove(part ? a1 : b); arms.pair = true;
  } else if (w) {
    const hand = handOf(p), i = img[w.sprite], h = w.w * i.height / i.width, [g, o] = gripOf(k), r = p.ammo[k].r || 0, shakes = (w.melee || w.flame) && !w.blade ? (p.revving > 0 ? 2.2 : 0.6) : 0;
    const bash = !w.blade && p.sw ? Math.sin((1 - p.sw.t / p.sw.dur) * Math.PI) * 1.3 : 0, a = w.blade ? hand.a : tilt(p.gunA ?? p.angle, face) + bash + (p.reload > 0 ? Math.sin(p.reload / w.reload * Math.PI) * 0.7 : 0);
    const X = hand.x - Math.cos(a) * p.recoil * 6 + rand(-1, 1) * shakes, Y = hand.y - Math.sin(a) * p.recoil * 6 + rand(-1, 1) * shakes;
    one = !o; const fore = o && mapTo(X, Y, a, w.w * (o[0] - g[0]), h * (o[1] - g[1]));
    if (solo) near = [X, Y]; else if (one) far = [X, Y]; else { near = [X, Y]; far = fore; }
    arms = () => {
      ctx.save(); ctx.translate(X, Y); ctx.rotate(a); arm(i, -w.w * g[0], -h * g[1], w.w, h, r);
      if (p.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffd76a'; const m = w.w * (1 - g[0]) - 4, n = h * (GRIP[k][2] - g[1]); ctx.beginPath(); ctx.moveTo(m, n - 8); ctx.lineTo(m + rand(24, 38), n); ctx.lineTo(m, n + 8); ctx.fill(); }
      ctx.restore();
    };
  }
  // แขนไกล -> ตัว -> อาวุธ -> แขนใกล้ (มือกำทับด้าม)
  const farArm = r => F && limb(R.far.copy ? id + '_near' : id + '_far', R.far, ...F, ...far, flash, r), nearArm = r => limb(id + '_near', R.near, ...N, ...near, flash, r);
  farArm(); ctx.save(); sprite(id, 0, 0, p.hero.h, { rot, flash, sy: 1 + Math.sin(G.t * 4) * 0.012 }); ctx.restore();
  if (one && !solo) { nearArm(); arms(); farArm(8); }
  else if (arms.pair) { if (!solo) { arms(0); } nearArm(); arms(1); if (solo) arms(0); }
  else { arms(); if (w?.blade || bat) farArm(6.5); nearArm(); }
  ctx.restore();
  if (p.spin > 0) { ctx.strokeStyle = '#ff4a60'; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = G.t * 22 + i * 2.1; ctx.lineWidth = 10; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(p.x, p.y - 34, 215 - i * 42, 118 - i * 24, 0, a, a + 1.5); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (p.shield > 0) { ctx.strokeStyle = '#c99a5b'; ctx.fillStyle = '#c99a5b33'; ctx.lineWidth = 4; ctx.globalAlpha = Math.min(1, p.shield * 2); ctx.beginPath(); ctx.ellipse(p.x, p.y - p.hero.h * 0.45, 50, p.hero.h * 0.62, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.globalAlpha = 1;
}
// วาดอาวุธพร้อมแสงระดับ แสงอบไว้ในภาพครั้งเดียว (เบลอสดทุกเฟรมกินเครื่องมาก)
function arm(i, x, y, w, h, r) {
  if (!r) { ctx.drawImage(bake(i, h), x, y, w, h); return; }
  let m = baked.get(i); if (!m) baked.set(i, m = new Map());
  const id = 'glow' + r + h, pad = 8 + r * 6; let c = m.get(id);
  if (!c) { c = make(Math.ceil((w + pad * 2) * scale), Math.ceil((h + pad * 2) * scale)); const g = c.getContext('2d'); g.shadowColor = RARITY[r].color; g.shadowBlur = (4 + r * 4) * scale; g.imageSmoothingQuality = 'high'; g.drawImage(i, pad * scale, pad * scale, w * scale, h * scale); m.set(id, c); }
  ctx.drawImage(c, x - pad, y - pad, w + pad * 2, h + pad * 2);
}
// ย่อภาพผีและของในด่านไว้ก่อนตั้งแต่เฟรมแรก
function preBake() {
  warm = false; const P = PLACES[G.map]; if (!P) return;
  for (const k of new Set([...P.floors.flatMap(f => f.foes.map(f => f[0])), ...P.lurk, ...P.boss, 'mask', 'quiet', ...(P.hunter ? [P.hunter] : [])])) for (const n of [k, ENEMIES[k].minion]) { const d = ENEMIES[n]; if (d && img[d.sprite]) { bake(img[d.sprite], d.h); if (white[d.sprite]) bake(white[d.sprite], d.h); const [a, b] = gibGrid(d); for (let u = 0; u < a; u++) for (let v = 0; v < b; v++) piece({ sprite: d.sprite, u: u / a, v: v / b, uw: 1 / a, vh: 1 / b, h: d.h / b }); } }
  for (const k of BITS) for (let n = 0; n < 3; n++) bit(k, n);
  for (const o of L.props) if (img[o.sprite]) bake(img[o.sprite], o.h);
}
const beams = {};
function beam(col) { // ลำแสงนุ่ม ๆ เก็บไว้ใช้ซ้ำ
  if (beams[col]) return beams[col];
  const c = make(32, 128), x = c.getContext('2d'); let g = x.createLinearGradient(0, 0, 32, 0); g.addColorStop(0, col + '00'); g.addColorStop(0.5, col); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 32, 128);
  g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, 32, 128);
  return beams[col] = c;
}
const halos = {};
function halo(col) { // วงแสงขอบฟุ้งบนพื้น
  if (halos[col]) return halos[col];
  const c = make(96, 96), x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, col); g.addColorStop(0.45, col + '88'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return halos[col] = c;
}
function bolt(x, y, X, Y, a) { // สายฟ้าหยัก
  const n = Math.max(4, Math.round(Math.hypot(X - x, Y - y) / 26)), p = [[x, y]]; for (let i = 1; i < n; i++) p.push([x + (X - x) * i / n + rand(-11, 11), y + (Y - y) * i / n + rand(-11, 11)]); p.push([X, Y]);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; for (const [w, c] of [[11, '#2a8cff66'], [5, '#7fd4ff'], [2, '#ffffff']]) { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const q of p) ctx.lineTo(...q); ctx.stroke(); } ctx.restore();
}
function drawItem(i) {
  if (i.kind === 'coin') { const w = 8 * Math.abs(Math.cos(i.t * 4 + i.x)) + 1.5, y = i.y - 9 - Math.abs(Math.sin(i.t * 4)) * 4; ctx.fillStyle = '#0007'; ctx.fillRect(i.x - 7, i.y - 1, 14, 3); ctx.fillStyle = '#8a5600'; ctx.beginPath(); ctx.ellipse(i.x, y, w + 1.5, 9.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.ellipse(i.x, y, w, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff0b0'; ctx.fillRect(i.x - w * 0.4, y - 5, w * 0.35, 9); return; }
  const gun = i.kind === 'gun', y = i.y - 14 - (gun ? 0 : Math.abs(Math.sin(i.t * 3)) * 5), col = ITEMC(i);
  // แสงบอกระดับ: เทา ฟ้า ม่วง ทอง ยิ่งหายากยิ่งสูงและสว่าง อาวุธสว่างกว่าไอเทมทั่วไป
  const q = tierOf(i), t = Math.max(0, q), puls = Math.sin(i.t * 3) * 0.08;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = (gun ? 40 : 26) + t * 7;
  ctx.globalAlpha = 0.45 + t * 0.12 + puls; ctx.drawImage(halo(col), i.x - R, i.y - R * 0.45, R * 2, R * 0.9);
  if (gun || q > 1) { const H = (gun ? 70 : 24) + t * 30, w = gun ? 13 + t * 2 : 9; ctx.globalAlpha = 0.5 + t * 0.12 + puls; ctx.drawImage(beam(col), i.x - w, i.y - H, w * 2, H); }
  if (t > 1) { ctx.fillStyle = col; for (let n = 0; n < t * 2; n++) { const k = (i.t * 0.5 + n / (t * 2)) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.fillRect(i.x + Math.sin(n * 2.4 + i.t) * (12 + t * 3) - 1.5, i.y - k * (40 + t * 22), 3, 3); } }
  ctx.restore();
  shadow(i.x, i.y, 13, 0.3); ctx.save(); ctx.translate(i.x, y); drawItemArt(ctx, i, img, bake); ctx.restore();
}
// กระสุนของสกิล
const poly = (c, ...q) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.fill(); };
const SHOT = {
  bat: () => { ctx.rotate(G.t * 24); const i = img.weapon_bat, h = 92 * i.height / i.width; ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffd08a'; ctx.beginPath(); ctx.arc(0, 0, 48, 0, 4.2); ctx.fill(); ctx.globalAlpha = 1; ctx.drawImage(i, -46, -h / 2, 92, h); },
  wave: s => { ctx.rotate(s.a); ctx.globalAlpha = Math.min(1, s.life * 3); poly('#2f8fd0', -26, -40, 6, -30, 18, 0, 6, 30, -26, 40, -8, 0); poly('#d9f4ff', 4, -30, 20, 0, 4, 30, 12, 0); },
  cres: s => { ctx.rotate(s.a); ctx.globalAlpha = Math.min(1, s.life * 4); poly('#ffb52ecc', -20, -38, 4, -28, 18, 0, 4, 28, -20, 38, 2, 0); poly('#fff3c9', 2, -24, 18, 0, 2, 24, 10, 0); },
  slug: s => { ctx.rotate(s.a); poly('#ff9a3c88', -46, -3, 0, -5, 0, 5, -46, 3); poly('#ffe9a8', -8, -5, 9, 0, -8, 5); },
  saucer: s => { ctx.rotate(G.t * 18); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#a3142a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 8, 4, 0, 0, 7); ctx.stroke(); },
  needle: s => { ctx.rotate(s.a); poly('#d9ff9a', -16, -2.5, 14, 0, -16, 2.5); },
  rocket: s => { ctx.rotate(s.a); poly('#ff7a1f99', -30, -9, -78 - Math.sin(G.t * 60) * 14, 0, -30, 9); poly('#ffe27a', -30, -5, -52, 0, -30, 5); poly('#4a5a34', -30, -8, 14, -8, 14, 8, -30, 8); poly('#c8372b', 14, -10, 36, 0, 14, 10); poly('#2b3520', -34, -14, -20, -6, -20, 6, -34, 14); },
  star: s => { ctx.rotate(G.t * 26); poly('#1b1622', 20, 0, 5, 5, 0, 20, -5, 5, -20, 0, -5, -5, 0, -20, 5, -5); poly('#d9c7ff', 14, 0, 3, 3, 0, 14, -3, 3, -14, 0, -3, -3, 0, -14, 3, -3); },
};
function drawLob(l) {
  const k = Math.min(1, l.t / l.T), x = l.x0 + (l.x1 - l.x0) * k, y = l.y0 + (l.y1 - l.y0) * k, z = 40 * (1 - k) + Math.sin(k * Math.PI) * 130;
  shadow(x, y, 12, 0.4); ctx.save(); ctx.translate(x, y - z); ctx.rotate(l.t * 11); ctx.lineWidth = 3; ctx.strokeStyle = '#1a0d08';
  if (l.kind === 'banana') { ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(0, 0, 15, 0.2, 2.9); ctx.quadraticCurveTo(0, 6, 14.7, 3); ctx.closePath(); }
  else if (l.kind === 'pestle') { ctx.fillStyle = '#9a6a3c'; ctx.beginPath(); ctx.roundRect(-22, -5, 30, 10, 4); ctx.roundRect(4, -9, 20, 18, 7); }
  else { ctx.fillStyle = '#2a2a31'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); }
  ctx.fill(); ctx.stroke(); if (l.kind === 'bomb') glow(9, -11, 5, '#ffb52e'); ctx.restore();
}
function drawZone(z) {
  const k = 1 - z.time / z.max; ctx.save(); ctx.translate(z.x, z.y); ctx.fillStyle = `rgba(255,50,50,${0.14 + k * 0.22})`; ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 3;
  if (z.len) { ctx.rotate(z.a); ctx.fillRect(0, -z.w / 2, z.len * k, z.w); ctx.strokeRect(0, -z.w / 2, z.len, z.w); }
  else { ctx.beginPath(); ctx.arc(0, 0, z.r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, z.r * k, 0, 7); ctx.fill(); }
  ctx.restore();
}
function glow(x, y, r, color) {
  if (r < 24) { ctx.drawImage(dot(color), x - r, y - r, r * 2, r * 2); return; }
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
// ตัวเลขดาเมจ: วาดเลข 0-9 ไว้แผ่นเดียวต่อสี ไม่ต้องสร้างภาพใหม่ทุกค่า (ต้นเหตุหนึ่งของอาการสะดุดตอนยิงรัว)
const digits = new Map(), DIG = '0123456789+-';
function number(s, x, y, size, color) {
  const id = size + color; let d = digits.get(id);
  if (!d) {
    ctx.font = `700 ${size}px Mali, system-ui, sans-serif`; const adv = [...DIG].map(q => ctx.measureText(q).width), cell = Math.ceil(Math.max(...adv) + 8), h = Math.ceil(size * 1.6), c = make(Math.ceil(cell * DIG.length * scale), Math.ceil(h * 2 * scale)), q = c.getContext('2d');
    q.scale(scale, scale); q.font = ctx.font; q.textAlign = 'center'; q.lineJoin = 'round'; q.lineWidth = 4; q.strokeStyle = '#2b0412'; q.fillStyle = color;
    for (let i = 0; i < DIG.length; i++) { const X = (i + 0.5) * cell; q.strokeText(DIG[i], X, size * 1.2); q.fillText(DIG[i], X, h + size * 1.2); }
    digits.set(id, d = { c, adv, cell, h });
  }
  let W = 0; for (const q of s) W += d.adv[DIG.indexOf(q)];
  for (const row of [0, 1]) { let a = x - W / 2; for (const q of s) { const i = DIG.indexOf(q), m = d.adv[i]; ctx.drawImage(d.c, i * d.cell * scale, row * d.h * scale, d.cell * scale, d.h * scale, a + m / 2 - d.cell / 2, y - size * 1.2, d.cell, d.h); a += m; } }
}
const NUM = /^[-+\d]+$/;
function text(s, x, y, size, color, w = 5, k = scale) { // เก็บภาพข้อความไว้ใช้ซ้ำ
  const id = [s, size, color, w, k].join('|'); let c = words.get(id);
  if (!c) {
    if (words.size > 160) { let n = 40; for (const k of words.keys()) { if (!n--) break; words.delete(k); } }
    ctx.font = `700 ${size}px Mali, system-ui, sans-serif`;
    c = make(Math.ceil((ctx.measureText(s).width + w * 2 + 8) * k), Math.ceil(size * 2.4 * k)); const q = c.getContext('2d');
    q.scale(k, k); inkText(q, s, c.width / k / 2, size * 1.6, size, color, w); words.set(id, c);
  }
  ctx.drawImage(c, x - c.width / k / 2, y - size * 1.6, c.width / k, c.height / k);
}
function inkText(ctx, s, x, y, size, color, w) {
  ctx.font = `700 ${size}px Mali, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = w; ctx.strokeStyle = '#2b0412'; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y);
}
// รถไฟผีของงานวัด
function drawTrain(t) {
  ctx.save(); ctx.beginPath(); ctx.rect(t.l, t.y - 200, t.r - t.l, 300); ctx.clip();
  for (let i = CARS - 1; i >= 0; i--) {
    const x = t.x - t.dir * (i + 0.5) * CAR, j = Math.sin(G.t * 40 + i) * 1.5, w = CAR - 14;
    ctx.save(); ctx.translate(x, t.y + 26 + j); ctx.scale(t.dir, 1); ctx.lineWidth = 4; ctx.strokeStyle = '#120507';
    ctx.fillStyle = '#0009'; ctx.fillRect(-w / 2, -6, w, 14);
    ctx.fillStyle = '#241317'; ctx.beginPath(); ctx.roundRect(-w / 2, -108, w, 98, i ? 10 : [10, 46, 14, 10]); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#7c0f1c'; for (let k = -w; k < w; k += 34) { ctx.beginPath(); ctx.moveTo(k, -10); ctx.lineTo(k + 17, -10); ctx.lineTo(k + 40, -108); ctx.lineTo(k + 23, -108); ctx.fill(); } ctx.fillStyle = '#0006'; ctx.fillRect(-w, -34, w * 2, 26); const s = splats[i * 2]; ctx.drawImage(s, -70, -80, 110, 110); if (!i) ctx.drawImage(splats[5], 0, -70, 100, 100); ctx.restore();
    for (const u of i ? [-42, 0, 42] : [-42, -4]) { ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.roundRect(u - 14, -88, 28, 32, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a0508'; ctx.beginPath(); ctx.arc(u, -68, 8, 0, 7); ctx.arc(u, -56, 12, 3.14, 0); ctx.fill(); }
    if (!i) { ctx.fillStyle = '#e9dcc3'; ctx.beginPath(); ctx.arc(46, -56, 21, 0, 7); ctx.rect(35, -44, 23, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff2038'; ctx.beginPath(); ctx.arc(40, -58, 5.5, 0, 7); ctx.arc(54, -58, 5.5, 0, 7); ctx.fill(); ctx.fillStyle = '#120507'; for (let k = 0; k < 4; k++) ctx.fillRect(37 + k * 5.5, -40, 2.5, 11); }
    ctx.fillStyle = '#17171b'; for (const u of [-42, 40]) { ctx.beginPath(); ctx.arc(u, -8, 15, 0, 7); ctx.fill(); ctx.strokeStyle = '#6a666e'; ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}
const batch = {}, eyes = {}; // ตาเรืองแสง: วงฟุ้งกับแก่นอยู่ในภาพเดียว
function eyeOf(col) { if (eyes[col]) return eyes[col]; const c = make(48, 48), x = c.getContext('2d'); for (const [r, k] of [[23, col + '44'], [23 / 2.6, col]]) { x.fillStyle = k; x.beginPath(); x.arc(24, 24, r, 0, 7); x.fill(); } return eyes[col] = c; }
const pool = [], list = [], byY = (a, b) => a.y - b.y;
function drawProp(o) {
  const p = G.player; if (!o.flat) shadow(o.x, o.y - 12, o.h * 0.36, 0.3);
  const hide = o.h > 145 && p.y < o.y - 20 && p.y > o.y - o.h && Math.abs(p.x - o.x) < o.h * 0.45;
  sprite(o.sprite, o.x + (o.shake ? Math.sin(G.t * 60) * 4 : 0), o.y, o.h, { alpha: hide ? 0.45 : 1 });
}
const doorAt = d => drawDoor(ctx, d, img), chestAt = o => { shadow(o.x, o.y - 6, 38, 0.4); drawChest(ctx, o, G.t, img, bake); };
const gibAt = q => { const f = !q.keep && q.life < 1; if (f) ctx.globalAlpha = Math.max(0, q.life); drawGib(q); if (f) ctx.globalAlpha = 1; };
export function render(W, H) {
  G.most = save.smooth ? 220 : [620, 480, 360, 280][G.load || 0]; const c = G.cam, z = c.zoom * dpr, sh = save.shake ? G.shake * 0.6 : 0; scale = c.zoom * full;
  const ox = c.x + Math.sin(G.t * 71) * sh, oy = c.y + Math.sin(G.t * 57 + 1) * sh; // สั่นเป็นคลื่นนุ่ม ๆ ไม่กระโดดสุ่มทุกเฟรม
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (sh || c.x < 0 || c.y < 0 || c.x + c.w > MAP.w || c.y + c.h > MAP.h) { ctx.fillStyle = '#10151d'; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.imageSmoothingQuality = 'low';
  ctx._base = new DOMMatrix([z, 0, 0, z, -ox * z, -oy * z]); ctx.setTransform(ctx._base);
  const gx = clamp(ox, 0, MAP.w - c.w), gy = clamp(oy, 0, MAP.h - c.h);
  const M = MAPS[G.map]; soak(); if (warm) preBake(); for (const q of gore) if (q.x < gx + c.w && q.y < gy + c.h && q.x + CH + 2 > gx && q.y + CH + 2 > gy) ctx.drawImage(q.c, q.x, q.y);
  G.zones.forEach(drawZone);
  if (G.mode !== 'menu' && L.exit) drawStatic();
  const seen = (o, h) => o.x > c.x - 150 && o.x < c.x + c.w + 150 && o.y > c.y - 30 && o.y - h < c.y + c.h + 30;
  const p = G.player; let n = 0; const put = (y, f, o) => { const q = pool[n] ||= { y: 0, f: null, o: null }; q.y = y; q.f = f; q.o = o; list[n++] = q; };
  for (const o of L.props) if (seen(o, o.h)) put(o.flat ? o.y - 400 : o.y, drawProp, o);
  for (const d of L.doors) if (d.x > c.x - 150 && d.x < c.x + c.w + 150 && d.B > c.y - 60 && d.t < c.y + c.h + 60) put(d.B - 1, doorAt, d);
  for (const o of L.chests) if (o.look !== 'prop' && seen(o, 60)) put(o.y, chestAt, o);
  for (const l of G.lobs) put(l.y1, drawLob, l);
  for (const q of G.gibs) if (seen(q, 60)) put(q.rest ? q.y - 20 : q.y, gibAt, q);
  for (const i of G.items) if (seen(i, 30)) put(i.y, drawItem, i);
  for (const e of G.enemies) if (e.vis > 0.02 && seen(e, e.def.h + 30)) put(e.y, drawEnemy, e);
  for (const s of G.shades) put(s.y, drawShade, s);
  if (p.hp > 0) put(p.y, drawPlayer, p);
  if (G.train && G.train.wait <= 0) put(G.train.y + 26, drawTrain, G.train);
  list.length = n; list.sort(byY); for (const q of list) q.f(q.o);

  // ความมืด + ไฟฉาย + หมอก + ขอบมืด รวมเป็นภาพเล็กชั้นเดียวแล้วค่อยขยายทับจอ (ฟ้าแลบทำให้เห็นทั้งฉากแวบหนึ่ง)
  const flash = 0, black = G.black > 0 && !(G.black > 5 && Math.sin(G.t * 60) > 0) && !(G.black < 0.6 && Math.sin(G.t * 50) > 0), flick = 0.94 + Math.sin(G.t * 11) * 0.03 + Math.sin(G.t * 27) * 0.03, dim = dimming();
  dctx.globalCompositeOperation = 'source-over'; dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, dark.width, dark.height);
  dctx.globalAlpha = 1;
  dctx.fillStyle = `rgba(${M.night},${(black ? 0.975 : M.dark) - flash * 0.5})`; dctx.fillRect(0, 0, dark.width, dark.height); dctx.globalCompositeOperation = 'destination-out';
  const dz = c.zoom / 4, lamp = (x, y, r, a = 1) => { dctx.globalAlpha = a * lampK; dctx.drawImage(light, (x - r - ox) * dz, (y - r - oy) * dz, r * 2 * dz, r * 2 * dz); };
  if (G.fin) lamp(G.fin.e.x, G.fin.e.y - 50, 300, 0.95);
  lampK = dim;
  lamp(p.x, p.y - 40, p.flash > 0 ? 330 : p.weapon === 'flame' && p.revving > 0 ? 320 : black ? 130 : 235, 0.9 * flick);
  for (let i = 1; i < 6; i++) lamp(p.x + Math.cos(p.angle) * i * 88, p.y - 34 + Math.sin(p.angle) * i * 88, 60 + i * 30, 0.62 * flick);
  if (!black && G.power) for (const o of L.props) if (o.light && o.lit !== false && seen(o, 300)) lamp(o.x + o.light[0], o.y + o.light[1], o.light[2], o.light[3] * (0.93 + Math.sin(G.t * 9 + o.x) * 0.07));
  if (!black) for (const q of L.lamps) if (q.x > c.x - 600 && q.x < c.x + c.w + 600 && q.y > c.y - 600 && q.y < c.y + c.h + 600) { const k = !G.power ? (q.start ? 0.6 : 0) : q.lit === 1 ? 0.8 : q.lit === 2 && Math.sin(G.t * 23 + q.x) + Math.sin(G.t * 7.3 + q.y) > 0.2 ? 0.55 : 0; if (k) lamp(q.x, q.y, q.r, k); }
  lampK = 1;
  for (const i of G.items) if (i.kind !== 'coin' && seen(i, 60)) lamp(i.x, i.y - 12, i.kind === 'key' || i.kind === 'note' ? 90 : i.kind === 'gun' ? 76 + tierOf(i) * 16 : 60 + tierOf(i) * 6, 0.6 + Math.max(0, tierOf(i)) * 0.08);
  for (const o of L.chests) if (!o.open && seen(o, 60)) lamp(o.x, o.y - 20, o.kind === 'rare' ? 95 : 58, 0.4);
  if (G.train && G.train.wait <= 0) { const t = G.train; lamp(t.x + t.dir * 60, t.y - 30, 330, 1); for (let i = 0; i < CARS; i++) lamp(t.x - t.dir * (i + 0.5) * CAR, t.y - 40, 130, 0.8); }
  lamp(L.exit.x, L.exit.y - 40, L.exit.open ? 260 : 100, L.exit.open ? 0.95 : 0.5); if (L.fuse) lamp(L.fuse.x, L.fuse.y - 50, 90, 0.5);
  for (const s of G.shots) if (s.flame) lamp(s.x, s.y - s.z, 80, 0.55);
  for (const e of G.enemies) if (e.burn > 0) lamp(e.x, e.y - e.def.h / 2, 110, 0.7);
  for (const e of G.enemies) if (e.vis > 0.5 && (e.def.boss || e.type === 'krasue')) lamp(e.x, e.y - e.def.h / 2, e.def.boss ? 260 : 100, 0.7);
  for (const s of G.foeShots) lamp(s.x, s.y - s.z, 55, 0.6);
  for (const b of G.booms) if (!b.slash && !b.arc) lamp(b.x2 ?? b.x, b.y2 ?? b.y, b.zap ? 210 : b.r * 2.2, b.life / b.max);
  // หมอกอยู่ใต้ชั้นความมืด จึงเห็นเฉพาะในลำแสง
  if (!save.smooth) {
  dctx.globalCompositeOperation = 'destination-over'; dctx.globalAlpha = Math.min(1, M.fog * 0.75);
  const sz = 900, fx = (G.t * 16) % sz, fy = Math.sin(G.t * 0.1) * 40;
  for (let a = Math.floor((c.x - fx) / sz) * sz + fx; a < c.x + c.w; a += sz) for (let b = Math.floor((c.y - fy) / sz) * sz + fy; b < c.y + c.h; b += sz) dctx.drawImage(fog, (a - ox) * dz, (b - oy) * dz, sz * dz, sz * dz);
  }
  dctx.globalCompositeOperation = 'source-over'; dctx.globalAlpha = 1;
  // นอกสายตา: ห้องที่เคยเห็นเหลือจาง ๆ ที่ยังไม่เคยเห็นมืดสนิท
  const v = L.view; dctx.fillStyle = 'rgba(3,6,9,.84)'; dctx.beginPath(); dctx.rect(-2, -2, dark.width + 4, dark.height + 4);
  for (let i = 0; i < v.length; i += 2) dctx[i ? 'lineTo' : 'moveTo']((v[i] - ox) * dz, (v[i + 1] - oy) * dz);
  dctx.closePath(); dctx.fill('evenodd');
  if (veilV !== L.seenV) { veilV = L.seenV; const x = veil.getContext('2d'), d = x.createImageData(L.w, L.h); for (let i = 0; i < L.seen.length; i++) { d.data[i * 4 + 1] = 2; d.data[i * 4 + 2] = 4; d.data[i * 4 + 3] = L.seen[i] ? 0 : 255; } x.putImageData(d, 0, 0); }
  dctx.drawImage(veil, -ox * dz, -oy * dz, MAP.w * dz, MAP.h * dz); dctx.drawImage(vign, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark, 0, 0, W * dpr, H * dpr); ctx.setTransform(ctx._base);
  if (G.freeze > 0) { ctx.globalAlpha = Math.min(0.3, G.freeze); ctx.fillStyle = '#4aa8ff'; ctx.fillRect(c.x - 20, c.y - 20, c.w + 40, c.h + 40); ctx.globalAlpha = 1; }

  // ตาเรืองแสงจ้องมาจากความมืด
  for (const e of G.enemies) if (EYES[e.type] && !e.under && e.vis > 0.6 && seen(e, e.def.h)) {
    const [a, b, v, col] = EYES[e.type], i = img[e.def.sprite], h = e.def.h, w = i.width * h / i.height, y = (e.ey ?? e.y) - h * (1 - v), r = Math.min(Math.max(2.2, h * 0.018), a === b ? 9 : Math.max(1.9, (b - a) * w * 0.32));
    if (Math.sin(e.t * 1.7 + e.seed) > 0.97) continue; // กะพริบตา
    for (const u of [a, b]) { const x = e.x + (u - 0.5) * w * e.face; const R = r * 2.6; ctx.drawImage(eyeOf(col), x - R, y - R, R * 2, R * 2); }
  }
  for (const s of G.shades) if (!(s.wait > 0) && s.a > 0.4) { const E = EYES[s.type]; if (E) { const i = img[s.sprite], h = s.h * (1 + (s.grow || 0) * s.t / s.life), w = i.width * h / i.height; for (const u of [E[0], E[1]]) { const x = s.x + (u - 0.5) * w * s.face, y = s.y - h * (1 - E[2]); glow(x, y, h * 0.05, '#ff1f3d55'); glow(x, y, h * 0.02, '#ff5a6a'); } } }
  // ของที่เรืองแสงอยู่เหนือความมืด
  for (const s of G.shots) {
    if (s.flame) { // เปลวไฟซ้อนแสง
      const k = Math.min(1, 1 - s.life / 0.63), r = 16 + k * 44; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9 * (1 - k * k * 0.8);
      ctx.translate(s.x, s.y - s.z); ctx.rotate(s.a + s.life * 9); ctx.drawImage(fire[k < 0.3 ? 0 : k < 0.65 ? 1 : 2], -r, -r * 0.8, r * 2, r * 1.6); ctx.restore(); continue;
    }
    if (s.kind === 'crossbow') { ctx.save(); ctx.translate(s.x, s.y - s.z); ctx.rotate(s.a); ctx.fillStyle = '#ff2a3f55'; ctx.fillRect(-60, -4, 60, 8); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-30, -2, 34, 4); ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(0, -6); ctx.lineTo(0, 6); ctx.fill(); ctx.restore(); continue; }
    if (SHOT[s.kind]) { ctx.save(); ctx.translate(s.x, s.y - s.z); SHOT[s.kind](s); ctx.restore(); continue; }
    if (s.blast) { const i = img.projectile_slipper; ctx.save(); ctx.translate(s.x, s.y - s.z); ctx.rotate(s.a); ctx.drawImage(i, -26, -11, 52, 22); ctx.restore(); continue; }
    ctx.strokeStyle = p.six7 > 0 ? '#ff2a3f' : '#ffe9c4'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(s.x - s.vx * 0.022, s.y - s.z - s.vy * 0.022); ctx.lineTo(s.x, s.y - s.z); ctx.stroke();
  }
  for (const s of G.foeShots) if (s.needle) { ctx.save(); ctx.translate(s.x, s.y - s.z); ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.fillStyle = '#e8eef0'; ctx.fillRect(-14, -5, 22, 10); ctx.fillStyle = s.color; ctx.fillRect(-10, -3, 14, 6); ctx.fillStyle = '#cfd6d8'; ctx.fillRect(8, -1, 14, 2); ctx.fillRect(-20, -6, 4, 12); ctx.restore(); } else { glow(s.x, s.y - s.z, s.r + 4, s.color + '55'); glow(s.x, s.y - s.z, s.r, s.color); glow(s.x, s.y - s.z, s.r * 0.5, '#fff'); }
  for (const b of G.booms) {
    const k = 1 - b.life / b.max; ctx.globalAlpha = 1 - k;
    if (b.zap) { if (b.h) bolt(b.x + 30, b.y - b.h, b.x, b.y, 1 - k); else bolt(b.x, b.y, b.x2, b.y2, 1 - k); continue; }
    if (b.white) { const R = b.r * (1.1 + k * 0.4); ctx.drawImage(halo('#ffffff'), b.x - R, b.y - 10 - R, R * 2, R * 2); continue; }
    if (b.arc) { ctx.fillStyle = b.color; ctx.globalAlpha = (1 - k) * 0.75; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (0.75 + k * 0.25), b.a - b.half, b.a + b.half); ctx.arc(b.x, b.y, b.r * (0.35 + k * 0.5), b.a + b.half, b.a - b.half, true); ctx.fill(); continue; }
    if (b.slash) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.color || '#ff3b4e'; if (!b.own && G.boss?.type === 'maenak') { ctx.fillStyle = '#d9cfcf'; ctx.strokeStyle = '#1a0509'; ctx.lineWidth = 4; for (let f = -2; f <= 2; f++) { ctx.beginPath(); ctx.moveTo(b.len - 30, f * 6); ctx.lineTo(b.len + 26 - Math.abs(f) * 6, f * 13); ctx.lineTo(b.len - 26, f * 6 + 7); ctx.fill(); ctx.stroke(); } } ctx.beginPath(); ctx.moveTo(0, -b.w * 0.3); ctx.lineTo(b.len, -4); ctx.lineTo(b.len + 20, 0); ctx.lineTo(b.len, 4); ctx.lineTo(0, b.w * 0.3); ctx.fill(); ctx.restore(); continue; }
    if (!b.ring) glow(b.x, b.y - 10, b.r * (0.5 + k * 0.5), '#ff9c3a88');
    ctx.strokeStyle = b.ring ? '#ffe08a' : '#ffd08a'; ctx.lineWidth = 12 * (1 - k) + 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (0.25 + 0.75 * k), 0, 7); ctx.stroke();
  }
  // เศษเลือดและประกาย: รวมสีและความจางเดียวกันแล้วเติมสีครั้งเดียว เลือดสาดหลายร้อยชิ้นก็ไม่หน่วง
  for (const q of G.parts) { const k = q.life / q.max, r = q.size * (0.4 + 0.6 * k); if (q.x < c.x - 30 || q.x > c.x + c.w + 30 || q.y < c.y - 30 || q.y > c.y + c.h + 30) continue; const row = batch[q.color] ||= [[], [], [], []]; row[Math.min(3, Math.floor(k * 4))].push(q.x, q.y, r); }
  for (const col in batch) { ctx.fillStyle = col; for (let a = 0; a < 4; a++) { const l = batch[col][a]; if (!l.length) continue; ctx.globalAlpha = 0.25 + a * 0.25; ctx.beginPath(); for (let i = 0; i < l.length; i += 3) { ctx.moveTo(l[i] + l[i + 2], l[i + 1]); ctx.arc(l[i], l[i + 1], l[i + 2], 0, 6.2832); } ctx.fill(); l.length = 0; } }
  ctx.globalAlpha = 1;
  const dr = input.drag;
  if (dr && p.hp > 0) { // จุดที่สกิลจะลง ระหว่างลากเล็ง
    const s = aimShape(p, dr.i, dr.k), c = dr.hot || p.cds[dr.i] > 0 ? '#9a9098' : '#ffc24a', a = dr.a, X = p.x + Math.cos(a) * s.d, Y = p.y + Math.sin(a) * s.d;
    ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c + '40'; ctx.lineWidth = 3; ctx.beginPath();
    if (s.self) ctx.arc(p.x, p.y, s.self, 0, 7);
    else if (s.cone) { ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, s.r, a - s.cone, a + s.cone); ctx.closePath(); }
    else if (s.line) { ctx.translate(p.x, p.y); ctx.rotate(a); ctx.rect(0, -s.line / 2, s.d, s.line); ctx.moveTo(s.d + 6, -s.line * 0.6); ctx.lineTo(s.d + 34, 0); ctx.lineTo(s.d + 6, s.line * 0.6); }
    else ctx.arc(X, Y, s.spot, 0, 7);
    ctx.fill(); ctx.stroke();
    if (s.spot) { ctx.setLineDash([10, 9]); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(p.x, p.y, s.r, 0, 7); ctx.moveTo(p.x, p.y); ctx.lineTo(X, Y); ctx.stroke(); }
    ctx.restore();
  }
  if (G.near && p.hp > 0 && G.mode === 'play') { // ป้ายบอกว่ากดค้นได้
    const n = G.near, x = n.o.x, y = n.o.y - (n.do === 'fuse' ? 108 : n.o.look === 'prop' ? 160 : 78), k = Math.max(0, G.useT) / n.time;
    text((input.touch ? '' : '[G] ') + tr(n.label), x, y, 18, '#fff', 5);
    if (k > 0) { ctx.fillStyle = '#000a'; ctx.fillRect(x - 34, y + 8, 68, 10); ctx.fillStyle = '#ff3b4e'; ctx.fillRect(x - 32, y + 10, 64 * Math.min(1, k), 6); }
  }
  for (const i of G.items) if (i.kind === 'gun' && p.hp > 0 && G.near?.o !== i && Math.hypot(i.x - p.x, i.y - p.y) < 190) text(tr(WEAPONS[i.gun].name), i.x, i.y - 44, 15, RARITY[i.ammo.r || 0].color, 4);
  if (!G.fin) for (const e of G.enemies) if (e.reel && e.vis > 0.4 && weak(e)) { // ใกล้ตาย กดปิดฉากได้
    const on = e === G.finAt, R = e.r * (1.5 + Math.sin(G.t * 7) * 0.12); ctx.strokeStyle = on ? '#ff2038' : '#ff203877'; ctx.lineWidth = on ? 5 : 3; ctx.beginPath(); ctx.ellipse(e.x, e.y, R, R * 0.45, 0, 0, 7); ctx.stroke();
    if (on) { const y = e.y - Math.min(e.def.h * (e.big || 1), 210) - 24; text((input.touch ? '' : '[C] ') + tr(['ปิดฉาก', 'FINISH']), e.x, y + Math.sin(G.t * 9) * 3, 22, '#ff3b4e', 6); }
  }
  if (p.target && !p.target.dead) { // กรอบล็อกเป้า
    const e = p.target, r = e.r + 14 + Math.sin(G.t * 8) * 2; ctx.strokeStyle = '#ff2038'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + G.t * 1.5; ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * 0.5, 0, a, a + 0.9); ctx.stroke(); }
  }
  for (const t of G.texts) { ctx.globalAlpha = Math.min(1, t.life * 3); const s = String(t.text); if (NUM.test(s)) number(s, t.x, t.y, t.size, t.color); else text(s, t.x, t.y, t.size, t.color, 4); }
  ctx.globalAlpha = 1;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const l of G.lens) { // เลือดกระเด็นใส่จอ ดันไปขอบเพื่อไม่บังกลางจอ
    const s = l.r * Math.max(W, H), ex = l.x < 0.5 ? l.x * 0.5 : 1 - (1 - l.x) * 0.5;
    ctx.save(); ctx.globalAlpha = Math.min(0.7, l.life * 0.6); ctx.translate(ex * W, l.y * H + (2.8 - l.life) * 14); ctx.rotate(l.a); ctx.drawImage(splats[l.k], -s / 2, -s / 2, s, s); ctx.restore();
  }
  if (p.hurt > 0 || p.hp < p.maxHp * 0.25) {
    ctx.globalAlpha = Math.min(1, Math.max(p.hurt * 1.6, 0.28)); ctx.drawImage(red, 0, 0, W, H); ctx.globalAlpha = 1;
  }
  if (G.fin) { const f = G.fin, k = Math.min(1, f.t * 6) * H * 0.07; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, k); ctx.fillRect(0, H - k, W, k); }
  if (G.face) { // หน้าผีเต็มจอ
    const q = G.face, k = 1 - q.t / q.max, a = Math.min(1, k * 9, (1 - k) * 3.2), i = img[q.sprite], [u1, u2, v] = EYES[q.type] || FACE[q.type] || [0.5, 0.5, 0.15], s = Math.max(W, H) / i.height * (2.3 + k * 1.1), jx = Math.sin(G.t * 38) * 5 * (save.shake ? 1 : 0);
    ctx.globalAlpha = a * 0.86; ctx.fillStyle = '#050003'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a; ctx.drawImage(i, W / 2 - (u1 + u2) / 2 * i.width * s + jx, H * 0.42 - v * i.height * s, i.width * s, i.height * s); ctx.globalAlpha = a * 0.5; ctx.drawImage(red, 0, 0, W, H); ctx.globalAlpha = 1;
  }
  // ชี้ทางไปหาบอสและผีตัวท้าย ๆ ที่อยู่นอกจอ
  if (G.mode === 'play') for (const e of G.enemies) {
    if (!e.def.boss || !G.sealed) continue;
    const x = (e.x - c.x) * c.zoom, y = (e.y - e.def.h / 2 - c.y) * c.zoom;
    if (x > 0 && y > 0 && x < W && y < H) continue;
    ctx.save(); ctx.translate(clamp(x, 34, W - 34), clamp(y, 34, H - 34)); ctx.rotate(Math.atan2(y - H / 2, x - W / 2));
    ctx.fillStyle = e.def.boss ? '#c78bff' : '#ff6b6b'; ctx.strokeStyle = '#2b0412'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, 0); ctx.lineTo(-10, 12); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  }
  if (G.banner && !G.fin) {
    const b = G.banner, k = Math.min(1, (b.max - b.time) * 7, b.time * 4), s = Math.min(64, W / 9);
    ctx.globalAlpha = clamp(k, 0, 1);
    text(b.text, W / 2, H * 0.28 - (1 - k) * 20, s, '#ff2038', 10, dpr); if (b.sub) text(b.sub, W / 2, H * 0.28 + s * 0.6, s * 0.36, '#fff', 6, dpr);
    ctx.globalAlpha = 1;
  }
  if (!input.touch && G.player.hp > 0 && G.mode === 'play') {
    ctx.strokeStyle = '#2b0412'; ctx.lineWidth = 5;
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath(); ctx.arc(input.sx, input.sy, 12, 0, 7);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(input.sx + a * 8, input.sy + b * 8); ctx.lineTo(input.sx + a * 18, input.sy + b * 18); }
      ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    }
  }
}

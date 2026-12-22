import { MAP, MAPS, HEROES, ENEMIES, WEAPONS, GUN_Z } from './config.js';
import { G, clamp, rand } from './state.js';
import { props, mapSprites, WATER, TRACK } from './world.js';
import { CAR, CARS } from './gimmick.js';
import { save } from './save.js';
import { input } from './input.js';
import { aimShape } from './skills.js';

const CORE = ['weapon_bat', 'projectile_slipper', 'item_coin', 'item_heart', 'item_ammo', ...Object.values(WEAPONS).map(w => w.sprite)];
const img = {}, white = {};
// ตำแหน่งตาในภาพ [x1, x2, y, สี] ใช้วาดตาเรืองแสงในความมืด
const EYES = { ghost: [0.53, 0.685, 0.22, '#ff1f3d'], kuman: [0.43, 0.725, 0.35, '#ffd23d'], krasue: [0.61, 0.845, 0.235, '#ff5a1f'], jiangshi: [0.36, 0.55, 0.17, '#ff1f3d'],
  pret: [0.64, 0.81, 0.125, '#ffe27a'], phitakhon: [0.45, 0.63, 0.29, '#ff1f3d'], king: [0.49, 0.635, 0.29, '#4ff4ff'],
  pob: [0.596, 0.685, 0.153, '#ff1f1f'], dancer: [0.449, 0.522, 0.266, '#ffffff'], maenak: [0.53, 0.571, 0.112, '#ff2038'], crawler: [0.714, 0.714, 0.19, '#ffc53d'], surgeon: [0.624, 0.693, 0.206, '#ff2a1f'],
  clown: [0.471, 0.578, 0.228, '#ff5a4a'], doll: [0.536, 0.685, 0.345, '#e8e0ff'], ringmaster: [0.481, 0.541, 0.177, '#ff2a1f'], prai: [0.564, 0.655, 0.158, '#8ff5ff'], krahang: [0.615, 0.658, 0.138, '#ffae1f'], naga: [0.733, 0.817, 0.256, '#ff2a1f'] };
let cv, ctx, ground, dark, dctx, light, dpr = 1, gore, gctx, fog, vign;
const NIGHT = { village: 0.76, graveyard: 0.82, hospital: 0.55, carnival: 0.76, swamp: 0.76 }; // น้ำหนักความมืดของแต่ละแมป
const splats = [], heroArt = {};
let scale = 1, res = 1, red; // scale = พิกเซลจอต่อหน่วยโลก, res = ความละเอียดที่ลดลงอัตโนมัติเมื่อเครื่องช้า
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
  for (let i = 0; i < 6; i++) splats.push(makeSplat(i));
  gore = make(MAP.w, MAP.h); gctx = gore.getContext('2d', { alpha: false });
  img.weapon_bat = bloody(img.weapon_bat, 4, 0, 0.55);
  makeFog();
  dark = make(4, 4); dctx = dark.getContext('2d');
}
const load = n => img[n] ? null : new Promise((ok, bad) => {
  const i = new Image(); i.onload = () => { img[n] = i; ok(); }; i.onerror = () => bad(new Error('โหลดภาพไม่ได้: ' + n)); i.src = `assets/${n}.webp`;
});
function whiten(n) { // เงาขาวสำหรับกระพริบตอนโดนยิง
  const c = make(img[n].width, img[n].height), x = c.getContext('2d');
  x.drawImage(img[n], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); white[n] = c;
}
// โหลดเฉพาะภาพที่แมปและตัวละครนี้ใช้
export async function loadStage(map, hero) {
  const M = MAPS[map], kinds = [...Object.keys(M.roster), ...M.boss], foes = new Set(kinds.flatMap(k => [k, ENEMIES[k].minion]).filter(Boolean).concat('kuman', 'ghost').map(k => ENEMIES[k].sprite)), h = HEROES[hero].sprite;
  await Promise.all([...foes, h, ...mapSprites(map)].map(load));
  for (const n of foes) if (!white[n]) { whiten(n); if (n !== 'enemy_kuman' && n !== 'enemy_doll') img[n] = bloody(img[n], 7, 0.4); }
  // ฮีโร่เปื้อนเลือดมากขึ้นตามจำนวนผีที่ฆ่า
  if (!heroArt[h]) { whiten(h); const a = bloody(img[h], 5, 0.3); heroArt[h] = [img[h], a, bloody(a, 9, 0.15)]; }
  if (built !== map) { built = map; buildGround(map); }
}
let built = '';
const fire = ['255,214,120|255,120,20', '255,150,40|220,50,8', '190,50,14|90,12,6'].map(v => {
  const c = make(96, 96), x = c.getContext('2d'), [a, b] = v.split('|');
  for (let i = 0; i < 9; i++) { // ลิ้นไฟหลายก้อนซ้อนกันให้ขอบไม่เป็นวงกลม
    const u = i * 0.7, d = i ? 20 : 0, X = 48 + Math.cos(u) * d, Y = 48 + Math.sin(u) * d, r = i ? 16 + i % 3 * 5 : 32, g = x.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, `rgba(${a},${i ? 0.4 : 0.9})`); g.addColorStop(0.5, `rgba(${b},${i ? 0.25 : 0.5})`); g.addColorStop(1, `rgba(${b},0)`); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  }
  return c;
});
function makeSplat(i) {
  const c = make(160, 160), x = c.getContext('2d'); x.translate(80, 80); x.fillStyle = ['#7c0216', '#8f061b', '#65010f'][i % 3];
  const dot = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  dot(0, 0, 30);
  for (let k = 0; k < 11; k++) { const a = rand(6.28), d = rand(16, 34); dot(Math.cos(a) * d, Math.sin(a) * d, rand(8, 19)); }
  for (let k = 0; k < 9; k++) { // แฉกเลือดกระเซ็น
    const a = rand(6.28), l = rand(44, 74), r = rand(2, 5);
    x.beginPath(); x.moveTo(Math.cos(a - 0.16) * 30, Math.sin(a - 0.16) * 30); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.lineTo(Math.cos(a + 0.16) * 30, Math.sin(a + 0.16) * 30); x.fill();
    dot(Math.cos(a) * l, Math.sin(a) * l, r);
  }
  x.fillStyle = 'rgba(255,90,110,.28)'; x.beginPath(); x.ellipse(-12, -14, 13, 5, -0.6, 0, 7); x.fill();
  return c;
}
function bloody(src, n, top, left = 0) {
  const c = make(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < n; i++) {
    const s = rand(0.2, 0.42) * Math.min(260, Math.max(c.width, c.height)), px = rand(left, 1) * c.width, py = rand(top, 1) * c.height;
    x.globalAlpha = 0.88; x.save(); x.translate(px, py); x.rotate(rand(6.28)); x.drawImage(splats[i % 6], -s / 2, -s / 2, s, s); x.restore();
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
function soak() {
  // วาดเลือดลงบนสำเนาของพื้นโดยตรง ล้างหรือทำให้จางได้ด้วยการวาดพื้นเดิมทับ
  if (G.wipe) { gctx.drawImage(ground, 0, 0); G.wipe = false; }
  if (G.dry) { gctx.globalAlpha = 0.3; gctx.drawImage(ground, 0, 0); gctx.globalAlpha = 1; G.dry = false; }
  for (const s of G.stains) {
    const r = s.r * 1.6;
    gctx.save(); gctx.globalAlpha = 0.85; gctx.translate(s.x, s.y); gctx.scale(1, 0.72); gctx.rotate(rand(6.28)); gctx.drawImage(splats[Math.floor(rand(6))], -r, -r, r * 2, r * 2); gctx.restore();
  }
  G.stains.length = 0;
}
function drawGib(q) {
  const i = img[q.sprite], w = q.uw * i.width, h = q.vh * i.height, k = q.h / h, R = Math.max(w, h) * k * 0.56 + 3;
  if (!q.c) q.c = cutGib(q, i, w, h, k, R);
  if (q.z > 3) shadow(q.x, q.y, 9, 0.3);
  ctx.save(); ctx.globalAlpha = Math.min(1, q.life); ctx.translate(q.x, q.y - q.z - 5); ctx.rotate(q.rot); ctx.scale(q.face, 1); ctx.drawImage(q.c, -R, -R, R * 2, R * 2); ctx.restore();
}
function cutGib(q, i, w, h, k, R) {
  const c = make(Math.ceil(R * 2 * scale), Math.ceil(R * 2 * scale)), ctx = c.getContext('2d'); ctx.scale(c.width / R / 2, c.width / R / 2); ctx.translate(R, R);
  // ตัดเป็นก้อนขอบขรุขระ แล้วให้รอยแผลเป็นสีเลือด
  const W = w * k / 2, H = h * k / 2; ctx.beginPath();
  for (let n = 0; n < 9; n++) { const a = n / 9 * 6.283, m = 0.78 + 0.3 * Math.abs(Math.sin(n * 2.4 + q.u * 9 + q.v * 5)); ctx.lineTo(Math.cos(a) * W * m, Math.sin(a) * H * m); }
  ctx.closePath(); ctx.fillStyle = '#8f061b'; ctx.fill(); ctx.strokeStyle = '#4d000c'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
  ctx.drawImage(i, q.u * i.width, q.v * i.height, w, h, -W, -H, W * 2, H * 2); return c;
}
function buildGround(map) {
  // ปูพื้นซ้ำ แล้วแปะชิ้นเดิมแบบหมุนสุ่มขอบฟุ้งทับ เพื่อกลบลายซ้ำ
  ground = make(MAP.w, MAP.h);
  const x = ground.getContext('2d'), M = MAPS[map], t = img[M.tile], S = 480;
  for (let a = 0; a < MAP.w; a += S) for (let b = 0; b < MAP.h; b += S) x.drawImage(t, a, b, S, S);
  const p = make(400, 400), q = p.getContext('2d');
  for (let i = 0; i < (M.plain ? 0 : 110); i++) {
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 400, 400);
    q.save(); q.translate(200, 200); q.rotate(rand(6.28)); q.drawImage(t, -290 - rand(-60, 60), -290 - rand(-60, 60), 580, 580); q.restore();
    q.globalCompositeOperation = 'destination-in';
    const g = q.createRadialGradient(200, 200, 70, 200, 200, 195); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
    q.fillStyle = g; q.fillRect(0, 0, 400, 400);
    x.drawImage(p, rand(-200, MAP.w - 200), rand(-200, MAP.h - 200));
  }
  if (M.plain) for (let i = 0; i < 70; i++) { // คราบสกปรกบนพื้นกระเบื้อง
    const a = rand(MAP.w), b = rand(MAP.h), r = rand(60, 220), g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(20,14,8,${rand(0.15, 0.45)})`); g.addColorStop(1, 'rgba(20,14,8,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2);
  }
  if (map === 'swamp') for (const [a, b, rx, ry] of WATER) {
    const blob = k => { x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 6.2832, m = k + 0.05 * Math.sin(u * 3 + a) + 0.03 * Math.sin(u * 7 + b); x.lineTo(a + Math.cos(u) * rx * m, b + Math.sin(u) * ry * m); } x.closePath(); };
    blob(1.07); x.fillStyle = '#150a08aa'; x.fill(); x.save(); blob(1); x.clip(); x.fillStyle = x.createPattern(img.swamp_water, 'repeat'); x.fillRect(a - rx * 1.2, b - ry * 1.2, rx * 2.4, ry * 2.4);
    blob(1); x.lineWidth = 26; x.strokeStyle = '#0008'; x.stroke(); x.restore();
  }
  if (map === 'carnival') {
    x.fillStyle = '#1a100ccc'; x.fillRect(0, TRACK - 48, MAP.w, 92);
    for (let a = 8; a < MAP.w; a += 34) { x.fillStyle = '#4a3222'; x.fillRect(a, TRACK - 42, 16, 80); x.fillStyle = '#2b1c13'; x.fillRect(a, TRACK + 32, 16, 6); }
    for (const b of [TRACK - 26, TRACK + 20]) { x.fillStyle = '#1b1b20'; x.fillRect(0, b, MAP.w, 9); x.fillStyle = '#8d8a92'; x.fillRect(0, b, MAP.w, 4); }
  }
  x.globalCompositeOperation = 'multiply'; x.fillStyle = M.tint; x.fillRect(0, 0, MAP.w, MAP.h);
}
export function resizeCanvas(w, h, k = 1) {
  res = k; dpr = Math.max(Math.min(1, devicePixelRatio || 1), Math.min(devicePixelRatio || 1, 2) * res); baked = new WeakMap(); words.clear();
  cv.width = w * dpr; cv.height = h * dpr;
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
  if (e.act) { const k = Math.sin(G.t * 45) * 2; sx *= 1.05; ctx.translate(k, 0); }
  e.ey = y; shadow(e.x, e.y, e.r * 1.1);
  sprite(d.sprite, e.x, y, d.h, { face: e.face, rot, sx, sy, flash: e.flash > 0, alpha: Math.min(1, 0.2 + e.born * 2) });
  if (e.root > 0) { ctx.strokeStyle = '#4a321e'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(e.x + i * e.r * 0.6, e.y + 6); ctx.quadraticCurveTo(e.x + i * e.r * 0.9, e.y - d.h * 0.25, e.x - i * e.r * 0.3, e.y - d.h * 0.45); ctx.stroke(); } }
  if (e.hp < e.maxHp && !d.boss) {
    const w = d.h > 150 ? 70 : 40, b = y - d.h - 9;
    ctx.fillStyle = '#0009'; ctx.fillRect(e.x - w / 2 - 1, b - 1, w + 2, 6);
    ctx.fillStyle = '#ff5d5d'; ctx.fillRect(e.x - w / 2, b, w * Math.max(0, e.hp / e.maxHp), 4);
  }
  if (e.act) ctx.setTransform(ctx._base);
}
function drawPlayer(p) {
  const face = Math.cos(p.angle) >= 0 ? 1 : -1, bob = Math.abs(Math.sin(p.walk)) * 6, fast = p.dash > 0 || p.rush > 0;
  shadow(p.x, p.y, 27);
  if (p.six7 > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + Math.sin(G.t * 20) * 0.2; ctx.drawImage(light, p.x - 90, p.y - 140, 180, 180); ctx.restore(); }
  if (p.hide > 0) ctx.globalAlpha = 0.28; else if (p.spin <= 0 && p.inv > 0 && Math.sin(G.t * 40) > 0.3) ctx.globalAlpha = 0.45;
  img[p.hero.sprite] = heroArt[p.hero.sprite][G.kills > 90 ? 2 : G.kills > 20 ? 1 : 0];
  sprite(p.hero.sprite, p.x, p.y - bob, p.hero.h, { face, rot: fast ? face * 0.25 : Math.sin(p.walk) * 0.05, sx: p.spin > 0 ? Math.cos(G.t * 26) : 1, flash: p.hurt > 0.18, sy: 1 + Math.sin(G.t * 4) * 0.012 });
  if (p.spin > 0) { ctx.strokeStyle = '#ff4a60'; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = G.t * 22 + i * 2.1; ctx.lineWidth = 10; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(p.x, p.y - 34, 118 - i * 16, 56 - i * 8, 0, a, a + 1.3); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (p.shield > 0) { ctx.strokeStyle = '#c99a5b'; ctx.fillStyle = '#c99a5b33'; ctx.lineWidth = 4; ctx.globalAlpha = Math.min(1, p.shield * 2); ctx.beginPath(); ctx.ellipse(p.x, p.y - p.hero.h * 0.45, 50, p.hero.h * 0.62, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
  const gun = p.spin > 0 ? null : p.swing > 0 || p.slams > 0 ? null : WEAPONS[p.weapon];
  ctx.save(); ctx.translate(p.x, p.y - GUN_Z - bob * 0.6);
  if (gun) {
    if (gun.melee || gun.flame) ctx.translate(rand(-1, 1) * (p.revving > 0 ? 2.4 : 0.7), rand(-1, 1) * (p.revving > 0 ? 2 : 0.5));
    const i = img[gun.sprite], h = gun.w * i.height / i.width;
    ctx.rotate(p.angle + (p.reload > 0 ? face * Math.sin(p.reload / gun.reload * Math.PI) * 0.9 : 0)); ctx.scale(1, face);
    ctx.drawImage(bake(i, h), gun.w * -0.12 + 10 - p.recoil * 9, -h * 0.4, gun.w, h);
    if (p.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffd76a'; const m = gun.w * 0.88 + 10; ctx.beginPath(); ctx.moveTo(m, -9); ctx.lineTo(m + rand(24, 38), 0); ctx.lineTo(m, 7); ctx.fill(); }
  } else if (p.spin <= 0) {
    const i = img.weapon_bat, w = 105, h = w * i.height / i.width;
    ctx.rotate((1 - p.swing / 0.24) * Math.PI * 2 * face); ctx.drawImage(i, 6, -h / 2, w, h);
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawItem(i) {
  const y = i.y - 8 - Math.abs(Math.sin(i.t * 4)) * 6;
  if (i.t > 20 && Math.sin(i.t * 16) > 0) return;
  shadow(i.x, i.y, 10, 0.3);
  if (i.kind === 'rapid') {
    ctx.fillStyle = '#ffd92e'; ctx.strokeStyle = '#51350c'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath();
    [[4, -32], [-10, -12], [-1, -12], [-5, 2], [11, -18], [2, -18]].forEach(([a, b], k) => k ? ctx.lineTo(i.x + a, y + b) : ctx.moveTo(i.x + a, y + b));
    ctx.closePath(); ctx.stroke(); ctx.fill();
  } else sprite('item_' + i.kind, i.x, y, i.kind === 'coin' ? 24 : 32, { sx: i.kind === 'coin' ? Math.max(0.2, Math.abs(Math.cos(i.t * 3))) : 1 });
}
function drawTrain(t) {
  const y = TRACK + 30;
  for (let i = CARS - 1; i >= 0; i--) {
    const x = t.x - t.dir * (i + 0.5) * CAR, j = Math.sin(G.t * 40 + i) * 1.5, w = CAR - 14;
    ctx.save(); ctx.translate(x, y + j); ctx.scale(t.dir, 1); ctx.lineWidth = 4; ctx.strokeStyle = '#120507';
    ctx.fillStyle = '#0009'; ctx.fillRect(-w / 2, -6, w, 14);
    ctx.fillStyle = '#241317'; ctx.beginPath(); ctx.roundRect(-w / 2, -108, w, 98, i ? 10 : [10, 46, 14, 10]); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#7c0f1c'; for (let k = -w; k < w; k += 34) { ctx.beginPath(); ctx.moveTo(k, -10); ctx.lineTo(k + 17, -10); ctx.lineTo(k + 40, -108); ctx.lineTo(k + 23, -108); ctx.fill(); } ctx.fillStyle = '#0006'; ctx.fillRect(-w, -34, w * 2, 26); ctx.restore();
    for (const u of i ? [-42, 0, 42] : [-42, -4]) { ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.roundRect(u - 14, -88, 28, 32, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a0508'; ctx.beginPath(); ctx.arc(u, -68, 8, 0, 7); ctx.arc(u, -56, 12, 3.14, 0); ctx.fill(); }
    if (!i) { ctx.fillStyle = '#e9dcc3'; ctx.beginPath(); ctx.arc(46, -56, 21, 0, 7); ctx.rect(35, -44, 23, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff2038'; ctx.beginPath(); ctx.arc(40, -58, 5.5, 0, 7); ctx.arc(54, -58, 5.5, 0, 7); ctx.fill(); ctx.fillStyle = '#120507'; for (let k = 0; k < 4; k++) ctx.fillRect(37 + k * 5.5, -40, 2.5, 11); }
    ctx.fillStyle = '#17171b'; for (const u of [-42, 40]) { ctx.beginPath(); ctx.arc(u, -8, 15, 0, 7); ctx.fill(); ctx.strokeStyle = '#6a666e'; ctx.stroke(); }
    ctx.restore();
  }
}
// กระสุนของสกิล
const poly = (c, ...q) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.closePath(); ctx.fill(); };
const SHOT = {
  bat: () => { ctx.rotate(G.t * 24); const i = img.weapon_bat, h = 92 * i.height / i.width; ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffd08a'; ctx.beginPath(); ctx.arc(0, 0, 48, 0, 4.2); ctx.fill(); ctx.globalAlpha = 1; ctx.drawImage(i, -46, -h / 2, 92, h); },
  wave: s => { ctx.rotate(s.a); ctx.globalAlpha = Math.min(1, s.life * 3); poly('#2f8fd0', -26, -40, 6, -30, 18, 0, 6, 30, -26, 40, -8, 0); poly('#d9f4ff', 4, -30, 20, 0, 4, 30, 12, 0); },
  slug: s => { ctx.rotate(s.a); poly('#ff9a3c88', -46, -3, 0, -5, 0, 5, -46, 3); poly('#ffe9a8', -8, -5, 9, 0, -8, 5); },
  saucer: s => { ctx.rotate(G.t * 18); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#a3142a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 8, 4, 0, 0, 7); ctx.stroke(); },
  needle: s => { ctx.rotate(s.a); poly('#d9ff9a', -16, -2.5, 14, 0, -16, 2.5); },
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
function text(s, x, y, size, color, w = 5, k = scale) { // เก็บภาพข้อความไว้ใช้ซ้ำ
  const id = [s, size, color, w, k].join('|'); let c = words.get(id);
  if (!c) {
    if (words.size > 160) words.clear();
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
export function render(W, H) {
  const c = G.cam, z = scale = c.zoom * dpr, sh = save.shake ? G.shake : 0;
  const ox = c.x + rand(-1, 1) * sh, oy = c.y + rand(-1, 1) * sh;
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (sh || c.x < 0 || c.y < 0 || c.x + c.w > MAP.w || c.y + c.h > MAP.h) { ctx.fillStyle = '#10151d'; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.imageSmoothingQuality = 'low';
  ctx._base = new DOMMatrix([z, 0, 0, z, -ox * z, -oy * z]); ctx.setTransform(ctx._base);
  const gx = clamp(ox, 0, MAP.w - c.w), gy = clamp(oy, 0, MAP.h - c.h);
  const M = MAPS[G.map]; soak(); ctx.drawImage(gore, gx, gy, c.w, c.h, gx, gy, c.w, c.h);
  G.zones.forEach(drawZone);
  const seen = (o, h) => o.x > c.x - 150 && o.x < c.x + c.w + 150 && o.y > c.y - 30 && o.y - h < c.y + c.h + 30;
  const p = G.player, list = [];
  for (const o of props) if (seen(o, o.h)) list.push([o.flat ? o.y - 60 : o.y, () => {
    if (!o.flat) shadow(o.x, o.y - 12, o.h * 0.36, 0.3);
    const hide = o.h > 200 && p.y < o.y - 20 && p.y > o.y - o.h && Math.abs(p.x - o.x) < o.h * 0.45;
    sprite(o.sprite, o.x, o.y, o.h, { alpha: hide ? 0.45 : 1 });
    if (o.kind === 'candles' && !o.lit) { ctx.globalAlpha = 0.5; ctx.globalCompositeOperation = 'source-over'; shadow(o.x, o.y - 26, 50, 0.6); ctx.globalAlpha = 1; }
  }]);
  if (G.train && G.train.wait <= 0) list.push([TRACK + 30, () => drawTrain(G.train)]);
  for (const l of G.lobs) list.push([l.y1, () => drawLob(l)]);
  for (const q of G.gibs) if (seen(q, 60)) list.push([q.rest ? q.y - 20 : q.y, () => drawGib(q)]);
  for (const i of G.items) if (seen(i, 30)) list.push([i.y, () => drawItem(i)]);
  for (const e of G.enemies) if (seen(e, e.def.h + 30)) list.push([e.y, () => drawEnemy(e)]);
  if (p.hp > 0) list.push([p.y, () => drawPlayer(p)]);
  list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());

  // ความมืด + ไฟฉาย + หมอก + ขอบมืด รวมเป็นภาพเล็กชั้นเดียวแล้วค่อยขยายทับจอ (ฟ้าแลบทำให้เห็นทั้งฉากแวบหนึ่ง)
  const flash = G.bolt > 0 ? Math.sin(G.bolt / 0.7 * Math.PI) : 0, black = G.black > 0 && !(G.black > 5 && Math.sin(G.t * 60) > 0) && !(G.black < 0.6 && Math.sin(G.t * 50) > 0), flick = 0.94 + Math.sin(G.t * 11) * 0.03 + Math.sin(G.t * 27) * 0.03;
  dctx.globalCompositeOperation = 'source-over'; dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, dark.width, dark.height);
  dctx.globalAlpha = NIGHT[G.map];
  dctx.fillStyle = `rgba(${M.night},${(black ? 0.975 : M.dark) - flash * 0.5})`; dctx.fillRect(0, 0, dark.width, dark.height); dctx.globalCompositeOperation = 'destination-out';
  const dz = c.zoom / 4, lamp = (x, y, r, a = 1) => { dctx.globalAlpha = a; dctx.drawImage(light, (x - r - ox) * dz, (y - r - oy) * dz, r * 2 * dz, r * 2 * dz); };
  lamp(p.x, p.y - 40, p.flash > 0 ? 330 : p.weapon === 'flame' && p.revving > 0 ? 320 : black ? 130 : 235, 0.9 * flick);
  for (let i = 1; i < 6; i++) lamp(p.x + Math.cos(p.angle) * i * 88, p.y - 34 + Math.sin(p.angle) * i * 88, 60 + i * 30, 0.62 * flick);
  if (!black) for (const o of props) if (o.light && o.lit) lamp(o.x + o.light[0], o.y + o.light[1], o.light[2], o.light[3] * (0.93 + Math.sin(G.t * 9 + o.x) * 0.07));
  if (G.map === 'hospital' && !black) for (let i = 0; i < 12; i++) if (i % 5 !== 3 || Math.sin(G.t * 23 + i) > 0.2) lamp(300 + i % 4 * 600, 320 + Math.floor(i / 4) * 580, 300, 0.55); // หลอดนีออนบนเพดาน
  if (G.map === 'carnival') { const t = G.train; if (t && t.wait <= 0) { lamp(t.x + t.dir * 90, TRACK - 30, 330, 1); for (let i = 0; i < CARS; i++) lamp(t.x - t.dir * (i + 0.5) * CAR, TRACK - 40, 120, 0.8); } }
  for (const s of G.shots) if (s.flame) lamp(s.x, s.y - s.z, 80, 0.55);
  for (const e of G.enemies) if (e.burn > 0) lamp(e.x, e.y - e.def.h / 2, 110, 0.7);
  for (const e of G.enemies) if (e.def.boss || e.type === 'krasue') lamp(e.x, e.y - e.def.h / 2, e.def.boss ? 260 : 100, 0.7);
  for (const s of G.foeShots) lamp(s.x, s.y - s.z, 55, 0.6);
  for (const b of G.booms) if (!b.slash && !b.arc) lamp(b.x, b.y, b.r * 2.2, b.life / b.max);
  // หมอกอยู่ใต้ชั้นความมืด จึงเห็นเฉพาะในลำแสง
  dctx.globalCompositeOperation = 'destination-over'; dctx.globalAlpha = Math.min(1, M.fog * 0.75);
  const sz = 900, fx = (G.t * 16) % sz, fy = Math.sin(G.t * 0.1) * 40;
  for (let a = Math.floor((c.x - fx) / sz) * sz + fx; a < c.x + c.w; a += sz) for (let b = Math.floor((c.y - fy) / sz) * sz + fy; b < c.y + c.h; b += sz) dctx.drawImage(fog, (a - ox) * dz, (b - oy) * dz, sz * dz, sz * dz);
  dctx.globalCompositeOperation = 'source-over'; dctx.globalAlpha = 1; dctx.drawImage(vign, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark, 0, 0, W * dpr, H * dpr); ctx.setTransform(ctx._base);
  if (G.freeze > 0) { ctx.globalAlpha = Math.min(0.3, G.freeze); ctx.fillStyle = '#4aa8ff'; ctx.fillRect(c.x - 20, c.y - 20, c.w + 40, c.h + 40); ctx.globalAlpha = 1; }

  // ตาเรืองแสงจ้องมาจากความมืด
  for (const e of G.enemies) if (EYES[e.type] && !e.under && seen(e, e.def.h)) {
    const [a, b, v, col] = EYES[e.type], i = img[e.def.sprite], h = e.def.h, w = i.width * h / i.height, y = (e.ey ?? e.y) - h * (1 - v), r = Math.max(2.2, h * 0.018);
    if (Math.sin(e.t * 1.7 + e.seed) > 0.97) continue; // กะพริบตา
    for (const u of [a, b]) { const x = e.x + (u - 0.5) * w * e.face; glow(x, y, r * 2.6, col + '44'); glow(x, y, r, col); }
  }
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
    if (b.arc) { ctx.fillStyle = b.color; ctx.globalAlpha = (1 - k) * 0.75; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (0.75 + k * 0.25), b.a - b.half, b.a + b.half); ctx.arc(b.x, b.y, b.r * (0.35 + k * 0.5), b.a + b.half, b.a - b.half, true); ctx.fill(); continue; }
    if (b.slash) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.color || '#ff3b4e'; if (!b.own && G.boss?.type === 'maenak') { ctx.fillStyle = '#d9cfcf'; ctx.strokeStyle = '#1a0509'; ctx.lineWidth = 4; for (let f = -2; f <= 2; f++) { ctx.beginPath(); ctx.moveTo(b.len - 30, f * 6); ctx.lineTo(b.len + 26 - Math.abs(f) * 6, f * 13); ctx.lineTo(b.len - 26, f * 6 + 7); ctx.fill(); ctx.stroke(); } } ctx.beginPath(); ctx.moveTo(0, -b.w * 0.3); ctx.lineTo(b.len, -4); ctx.lineTo(b.len + 20, 0); ctx.lineTo(b.len, 4); ctx.lineTo(0, b.w * 0.3); ctx.fill(); ctx.restore(); continue; }
    if (!b.ring) glow(b.x, b.y - 10, b.r * (0.5 + k * 0.5), '#ff9c3a88');
    ctx.strokeStyle = b.ring ? '#ffe08a' : '#ffd08a'; ctx.lineWidth = 12 * (1 - k) + 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (0.25 + 0.75 * k), 0, 7); ctx.stroke();
  }
  for (const q of G.parts) { ctx.globalAlpha = q.life / q.max; glow(q.x, q.y, q.size * (0.4 + 0.6 * q.life / q.max), q.color); }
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
  if (p.target && !p.target.dead) { // กรอบล็อกเป้า
    const e = p.target, r = e.r + 14 + Math.sin(G.t * 8) * 2; ctx.strokeStyle = '#ff2038'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + G.t * 1.5; ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * 0.5, 0, a, a + 0.9); ctx.stroke(); }
  }
  for (const t of G.texts) { ctx.globalAlpha = Math.min(1, t.life * 3); text(t.text, t.x, t.y, t.size, t.color, 4); }
  ctx.globalAlpha = 1;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const l of G.lens) { // เลือดกระเด็นใส่จอ ดันไปขอบเพื่อไม่บังกลางจอ
    const s = l.r * Math.max(W, H), ex = l.x < 0.5 ? l.x * 0.5 : 1 - (1 - l.x) * 0.5;
    ctx.save(); ctx.globalAlpha = Math.min(0.7, l.life * 0.6); ctx.translate(ex * W, l.y * H + (2.8 - l.life) * 14); ctx.rotate(l.a); ctx.drawImage(splats[l.k], -s / 2, -s / 2, s, s); ctx.restore();
  }
  if (p.hurt > 0 || p.hp < p.maxHp * 0.25) {
    ctx.globalAlpha = Math.min(1, Math.max(p.hurt * 1.6, 0.28)); ctx.drawImage(red, 0, 0, W, H); ctx.globalAlpha = 1;
  }
  // ชี้ทางไปหาบอสและผีตัวท้าย ๆ ที่อยู่นอกจอ
  if (G.mode === 'play') for (const e of G.enemies) {
    if (!e.def.boss && (G.left > 0 || G.enemies.length > 5)) continue;
    const x = (e.x - c.x) * c.zoom, y = (e.y - e.def.h / 2 - c.y) * c.zoom;
    if (x > 0 && y > 0 && x < W && y < H) continue;
    ctx.save(); ctx.translate(clamp(x, 34, W - 34), clamp(y, 34, H - 34)); ctx.rotate(Math.atan2(y - H / 2, x - W / 2));
    ctx.fillStyle = e.def.boss ? '#c78bff' : '#ff6b6b'; ctx.strokeStyle = '#2b0412'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, 0); ctx.lineTo(-10, 12); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  }
  if (G.banner) {
    const b = G.banner, k = Math.min(1, (b.max - b.time) * 7, b.time * 4), s = Math.min(64, W / 9);
    ctx.globalAlpha = clamp(k, 0, 1);
    text(b.text, W / 2, H * 0.28 - (1 - k) * 20, s, '#ff2038', 10, dpr); if (b.sub) text(b.sub, W / 2, H * 0.28 + s * 0.6, s * 0.36, '#fff', 6, dpr);
    ctx.globalAlpha = 1;
  }
  if (!input.touch && G.mode === 'play') {
    ctx.strokeStyle = '#2b0412'; ctx.lineWidth = 5;
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath(); ctx.arc(input.sx, input.sy, 12, 0, 7);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(input.sx + a * 8, input.sy + b * 8); ctx.lineTo(input.sx + a * 18, input.sy + b * 18); }
      ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    }
  }
}

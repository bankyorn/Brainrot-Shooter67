import { MAP, WEAPONS, GUN_Z } from './config.js';
import { G, clamp, rand } from './state.js';
import { props } from './world.js';
import { save } from './save.js';
import { input } from './input.js';

const NAMES = ['player_tungtung', 'player_tralalero', 'player_bombardiro', 'weapon_bat', 'weapon_pistol', 'weapon_smg', 'weapon_shotgun',
  'weapon_slipper_bazooka', 'projectile_slipper', 'enemy_ghost', 'enemy_kuman', 'enemy_krasue', 'enemy_jiangshi', 'enemy_pret',
  'boss_phitakhon', 'boss_king67', 'prop_house', 'prop_tree', 'prop_fence', 'prop_jar', 'item_coin', 'item_heart', 'item_ammo', 'tile_ground'];
const img = {}, white = {};
let cv, ctx, ground, dark, dctx, light, dpr = 1;
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export async function loadArt(canvas) {
  cv = canvas; ctx = cv.getContext('2d', { alpha: false });
  await Promise.all(NAMES.map(n => new Promise((ok, bad) => {
    const i = new Image(); i.onload = () => { img[n] = i; ok(); }; i.onerror = () => bad(new Error('โหลดภาพไม่ได้: ' + n));
    i.src = `assets/${n}.png`;
  })));
  for (const n of NAMES) if (/^(enemy|boss|player)/.test(n)) { // เงาขาวสำหรับกระพริบตอนโดนยิง
    const c = make(img[n].width, img[n].height), x = c.getContext('2d');
    x.drawImage(img[n], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    white[n] = c;
  }
  light = make(256, 256);
  let x = light.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  dark = make(4, 4); dctx = dark.getContext('2d');
  buildGround();
}
function buildGround() {
  // ปูพื้นซ้ำ แล้วแปะชิ้นเดิมแบบหมุนสุ่มขอบฟุ้งทับ เพื่อกลบลายซ้ำ
  ground = make(MAP.w, MAP.h);
  const x = ground.getContext('2d'), t = img.tile_ground, S = 480;
  for (let a = 0; a < MAP.w; a += S) for (let b = 0; b < MAP.h; b += S) x.drawImage(t, a, b, S, S);
  const p = make(400, 400), q = p.getContext('2d');
  for (let i = 0; i < 110; i++) {
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 400, 400);
    q.save(); q.translate(200, 200); q.rotate(rand(6.28)); q.drawImage(t, -290 - rand(-60, 60), -290 - rand(-60, 60), 580, 580); q.restore();
    q.globalCompositeOperation = 'destination-in';
    const g = q.createRadialGradient(200, 200, 70, 200, 200, 195); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
    q.fillStyle = g; q.fillRect(0, 0, 400, 400);
    x.drawImage(p, rand(-200, MAP.w - 200), rand(-200, MAP.h - 200));
  }
}
export function resizeCanvas(w, h) {
  dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = w * dpr; cv.height = h * dpr;
  dark.width = Math.ceil(w / 4); dark.height = Math.ceil(h / 4);
}
function shadow(x, y, r, a = 0.35) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.38, 0, 0, 7); ctx.fill(); }
function sprite(name, x, y, h, { face = 1, rot = 0, sx = 1, sy = 1, flash = false, alpha = 1 } = {}) {
  const i = img[name], w = i.width * h / i.height;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(face * sx, sy);
  ctx.drawImage(i, -w / 2, -h, w, h);
  if (flash) { ctx.globalAlpha *= 0.75; ctx.drawImage(white[name], -w / 2, -h, w, h); }
  ctx.restore();
}
function drawEnemy(e) {
  const d = e.def; let y = e.y, rot = 0, sx = 1, sy = 1;
  if (d.floats) { y -= 10 + Math.sin(e.t * 3) * 6; rot = Math.sin(e.t * 2) * 0.06; }
  else if (e.type === 'jiangshi') { const k = Math.sin((1 - e.hop / 0.42) * Math.PI); if (e.hop > 0) { y -= k * 42; sy = 1.06; } else { sy = 0.96; sx = 1.04; } }
  else if (e.moving) { const s = e.t * (e.type === 'pret' ? 4 : e.type === 'kuman' ? 14 : 8); y -= Math.abs(Math.sin(s)) * d.h * 0.05; rot = Math.sin(s) * 0.07; }
  if (e.act) { const k = Math.sin(G.t * 45) * 2; sx *= 1.05; ctx.translate(k, 0); }
  shadow(e.x, e.y, e.r * 1.1);
  sprite(d.sprite, e.x, y, d.h, { face: e.face, rot, sx, sy, flash: e.flash > 0, alpha: Math.min(1, 0.2 + e.born * 2) });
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
  if (p.inv > 0 && Math.sin(G.t * 40) > 0.3) ctx.globalAlpha = 0.45;
  sprite(p.hero.sprite, p.x, p.y - bob, p.hero.h, { face, rot: fast ? face * 0.25 : Math.sin(p.walk) * 0.05, flash: p.hurt > 0.18, sy: 1 + Math.sin(G.t * 4) * 0.012 });
  const gun = p.swing > 0 || p.slams > 0 ? null : WEAPONS[p.weapon];
  ctx.save(); ctx.translate(p.x, p.y - GUN_Z - bob * 0.6);
  if (gun) {
    const i = img[gun.sprite], h = gun.w * i.height / i.width;
    ctx.rotate(p.angle + (p.reload > 0 ? face * Math.sin(p.reload / gun.reload * Math.PI) * 0.9 : 0)); ctx.scale(1, face);
    ctx.drawImage(i, gun.w * -0.12 + 10 - p.recoil * 9, -h * 0.4, gun.w, h);
    if (p.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffd76a'; const m = gun.w * 0.88 + 10; ctx.beginPath(); ctx.moveTo(m, -9); ctx.lineTo(m + rand(24, 38), 0); ctx.lineTo(m, 7); ctx.fill(); }
  } else {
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
function drawZone(z) {
  const k = 1 - z.time / z.max; ctx.save(); ctx.translate(z.x, z.y); ctx.fillStyle = `rgba(255,50,50,${0.14 + k * 0.22})`; ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 3;
  if (z.len) { ctx.rotate(z.a); ctx.fillRect(0, -z.w / 2, z.len * k, z.w); ctx.strokeRect(0, -z.w / 2, z.len, z.w); }
  else { ctx.beginPath(); ctx.arc(0, 0, z.r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, z.r * k, 0, 7); ctx.fill(); }
  ctx.restore();
}
function glow(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function text(s, x, y, size, color, w = 5) {
  ctx.font = `900 ${size}px system-ui, "Noto Sans Thai", "Leelawadee UI", Thonburi, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = w; ctx.strokeStyle = '#1a1020'; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y);
}
export function render(W, H) {
  const c = G.cam, z = c.zoom * dpr, sh = save.shake ? G.shake : 0;
  const ox = c.x + rand(-1, 1) * sh, oy = c.y + rand(-1, 1) * sh;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10151d'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.imageSmoothingQuality = 'high';
  ctx._base = new DOMMatrix([z, 0, 0, z, -ox * z, -oy * z]); ctx.setTransform(ctx._base);
  const gx = clamp(ox, 0, MAP.w - c.w), gy = clamp(oy, 0, MAP.h - c.h);
  ctx.drawImage(ground, gx, gy, c.w, c.h, gx, gy, c.w, c.h);
  G.zones.forEach(drawZone);
  const seen = (o, h) => o.x > c.x - 150 && o.x < c.x + c.w + 150 && o.y > c.y - 30 && o.y - h < c.y + c.h + 30;
  const p = G.player, list = [];
  for (const o of props) if (seen(o, o.h)) list.push([o.y, () => {
    shadow(o.x, o.y - 12, o.h * 0.36, 0.3);
    const hide = o.h > 200 && p.y < o.y - 20 && p.y > o.y - o.h && Math.abs(p.x - o.x) < o.h * 0.45;
    sprite(o.sprite, o.x, o.y, o.h, { alpha: hide ? 0.45 : 1 });
  }]);
  for (const i of G.items) if (seen(i, 30)) list.push([i.y, () => drawItem(i)]);
  for (const e of G.enemies) if (seen(e, e.def.h + 30)) list.push([e.y, () => drawEnemy(e)]);
  if (p.hp > 0) list.push([p.y, () => drawPlayer(p)]);
  list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());

  // ความมืด + แสง
  dctx.globalCompositeOperation = 'source-over'; dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, dark.width, dark.height);
  dctx.fillStyle = 'rgba(8,8,34,.6)'; dctx.fillRect(0, 0, dark.width, dark.height); dctx.globalCompositeOperation = 'destination-out';
  const dz = c.zoom / 4, lamp = (x, y, r, a = 1) => { dctx.globalAlpha = a; dctx.drawImage(light, (x - r - ox) * dz, (y - r - oy) * dz, r * 2 * dz, r * 2 * dz); };
  lamp(p.x, p.y - 40, p.flash > 0 ? 440 : 380, 0.95); lamp(p.x + Math.cos(p.angle) * 230, p.y - 34 + Math.sin(p.angle) * 230, 250, 0.7);
  for (const o of props) if (o.kind === 'house') lamp(o.x + 40, o.y - 90, 190, 0.8);
  for (const e of G.enemies) if (e.def.boss || e.type === 'krasue') lamp(e.x, e.y - e.def.h / 2, e.def.boss ? 260 : 100, 0.7);
  for (const s of G.foeShots) lamp(s.x, s.y - s.z, 55, 0.6);
  for (const b of G.booms) lamp(b.x, b.y, b.r * 2.2, b.life / b.max);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark, 0, 0, W * dpr, H * dpr); ctx.setTransform(ctx._base);

  // ของที่เรืองแสงอยู่เหนือความมืด
  for (const s of G.shots) {
    if (s.blast) { const i = img.projectile_slipper; ctx.save(); ctx.translate(s.x, s.y - s.z); ctx.rotate(s.a); ctx.drawImage(i, -26, -11, 52, 22); ctx.restore(); continue; }
    ctx.strokeStyle = p.six7 > 0 ? '#ff7bf2' : '#ffe58a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(s.x - s.vx * 0.022, s.y - s.z - s.vy * 0.022); ctx.lineTo(s.x, s.y - s.z); ctx.stroke();
  }
  for (const s of G.foeShots) { glow(s.x, s.y - s.z, s.r + 4, s.color + '55'); glow(s.x, s.y - s.z, s.r, s.color); glow(s.x, s.y - s.z, s.r * 0.5, '#fff'); }
  for (const b of G.booms) {
    const k = 1 - b.life / b.max; ctx.globalAlpha = 1 - k;
    if (!b.ring) glow(b.x, b.y - 10, b.r * (0.5 + k * 0.5), '#ff9c3a88');
    ctx.strokeStyle = b.ring ? '#ffe08a' : '#ffd08a'; ctx.lineWidth = 12 * (1 - k) + 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (0.25 + 0.75 * k), 0, 7); ctx.stroke();
  }
  for (const q of G.parts) { ctx.globalAlpha = q.life / q.max; glow(q.x, q.y, q.size * (0.4 + 0.6 * q.life / q.max), q.color); }
  for (const t of G.texts) { ctx.globalAlpha = Math.min(1, t.life * 3); text(t.text, t.x, t.y, t.size, t.color, 4); }
  ctx.globalAlpha = 1;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (p.hurt > 0 || p.hp < p.maxHp * 0.25) {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.65);
    g.addColorStop(0, 'rgba(200,0,20,0)'); g.addColorStop(1, `rgba(200,0,20,${Math.max(p.hurt * 1.6, 0.28)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // ชี้ทางไปหาบอสและผีตัวท้าย ๆ ที่อยู่นอกจอ
  if (G.mode === 'play') for (const e of G.enemies) {
    if (!e.def.boss && (G.left > 0 || G.enemies.length > 5)) continue;
    const x = (e.x - c.x) * c.zoom, y = (e.y - e.def.h / 2 - c.y) * c.zoom;
    if (x > 0 && y > 0 && x < W && y < H) continue;
    ctx.save(); ctx.translate(clamp(x, 34, W - 34), clamp(y, 34, H - 34)); ctx.rotate(Math.atan2(y - H / 2, x - W / 2));
    ctx.fillStyle = e.def.boss ? '#c78bff' : '#ff6b6b'; ctx.strokeStyle = '#1a1020'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, 0); ctx.lineTo(-10, 12); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  }
  if (G.banner) {
    const b = G.banner, k = Math.min(1, (b.max - b.time) * 7, b.time * 4), s = Math.min(64, W / 9);
    ctx.globalAlpha = clamp(k, 0, 1);
    text(b.text, W / 2, H * 0.28 - (1 - k) * 20, s, '#ffd34d', 10); if (b.sub) text(b.sub, W / 2, H * 0.28 + s * 0.6, s * 0.36, '#fff', 6);
    ctx.globalAlpha = 1;
  }
  if (!input.touch && G.mode === 'play') {
    ctx.strokeStyle = '#1a1020'; ctx.lineWidth = 5;
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath(); ctx.arc(input.sx, input.sy, 12, 0, 7);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(input.sx + a * 8, input.sy + b * 8); ctx.lineTo(input.sx + a * 18, input.sy + b * 18); }
      ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    }
  }
}

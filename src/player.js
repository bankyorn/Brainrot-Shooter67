import { tr } from './i18n.js';
import { foeDmg } from './wave.js';
import { HEROES, WEAPONS, DASH, GUN_Z, GRIP, MAP, NOISE, dmgScale, RARITY, SOUND, BASH, MOVE_K, magOf, reserveOf } from './config.js';
import { G, rand, burst, bleed, stain, lens, floatText, shake, dist, clamp, banner } from './state.js';
import { input, take } from './input.js';
import { collide, bound, inWater, los, clip, stayReachable } from './world.js';
import { noise } from './enemies.js';
import { hurtEnemy, explode, lob } from './projectiles.js';
import { sfx, hold } from './audio.js';
import { handOf } from './rig.js';
import { save } from './save.js';
import { useSkill } from './skills.js';
import { MAPS } from './config.js';
import { levels, skillLv, skillDmg, baseHp } from './tree.js';

const fresh = k => ({ mag: WEAPONS[k].mag, reserve: WEAPONS[k].reserve, r: WEAPONS[k].min || 0 });
export function newPlayer(key) {
  const hero = HEROES[key], hp = baseHp(key);
  return { key, hero, x: MAP.w / 2, y: MAP.h / 2 + 60, r: 18, hp, maxHp: hp, angle: 0, walk: 0,
    weapon: save.blade, slots: [save.blade], armor: 0, keys: {}, ammo: { [save.blade]: fresh(save.blade) },
    up: { dmg: 0, speed: 0, hp: 0, cd: 0 }, cool: 0, reload: 0, dash: 0, dashCd: 0, dashDir: [1, 0],
    cds: [0, 0, 0], trail: [], trailT: 0, shield: 0, haste: 0, slams: 0, slamT: 0, swing: 0, rush: 0, bombs: null, inv: 0, hurt: 0, slow: 0, spin: 0, spinT: 0, hide: 0, sneak: false, decoy: null, rapid: 0, power: 0, life: 0, six7: 0, recoil: 0, combo: 0, comboT: 0, hit: null, sw: null, lunge: 0, thorn: null, rockets: null, tick: 0, skK: 1 };
}
export const damageMult = p => (1 + 0.15 * p.up.dmg) * (p.six7 > 0 ? 2 : 1) * (p.power > 0 ? 1.5 : 1) * (1 + 0.06 * levels(p.key)[2]) * p.skK;
const ultMult = p => damageMult(p) * skillDmg(skillLv(p.key, 2));
const shotMult = p => damageMult(p) * (p.sneak ? 4 : 1);

// ผีที่ไม่มีผนังกั้นจากผู้เล่น
export const foes = p => G.enemies.filter(e => !e.dead && los(p, e));
// ปากกระบอกจริงบนจอ และแนวยิงเส้นตรงจากตรงนั้นไปหาจุดเล็ง: x,y คือจุดบนพื้น z คือความสูง
const bend = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function muzzle(p, fire) {
  const w = WEAPONS[p.weapon], g = GRIP[p.weapon], { x: hx, y: hy, face: f } = handOf(p);
  const mx = g ? w.w * (1 - g[0]) : 30, my = g ? f * w.w * g[3] * (g[2] - g[1]) : 0, x = p.x + f * hx, y = p.y + hy - Math.abs(Math.sin(p.walk)) * 6, T = p.aimAt;
  let gun = p.angle, k = 0;
  if (T) { const dx = T[0] - x, dy = T[1] - y, d = Math.hypot(dx, dy); k = clamp((d - mx - 4) / 30, 0, 1); if (k) gun = bend(gun, Math.atan2(dy, dx) - Math.asin(clamp(my / d, -1, 1)), k); }
  const C = Math.cos(gun), S = Math.sin(gun); let vx = x + C * mx - S * my, vy = y + S * mx + C * my; const a = k ? bend(gun, Math.atan2(T[1] - vy, T[0] - vx), k) : gun;
  // ผีมายืนชิดกว่าปลายปืน ให้กระสุนเริ่มตรงตัวผี
  if (fire) {
    const at = [0, 0.25, 0.5, 0.75].flatMap(n => [[x + (vx - x) * n, y + (vy - y) * n], [p.x + Math.cos(p.angle) * mx * n, y + Math.sin(p.angle) * mx * n]]);
    if (T && Math.hypot(T[0] - x, T[1] - y) < mx + 20) at.unshift(T);
    const c = at.find(([u, v]) => G.enemies.some(e => !e.dead && !e.under && Math.abs(u - e.x) < e.r + 4 && v < e.y + 6 && v > e.y - e.def.h && los(p, e))); if (c) [vx, vy] = c;
  }
  const o = clip(p.x, p.y, vx, p.y, 4), q = clip(o.x, o.y, o.x, vy + GUN_Z, 4); // ไม่ทะลุผนัง
  return { a, gun, x: q.x, y: q.y, z: q.y - vy };
}
export function giveWeapon(p, k, ammo, at = p.slots.length) {
  p.ammo[k] = ammo || fresh(k); p.slots.splice(at, 0, k);
  setWeapon(p, k);
}
// อาวุธประชิดพกได้ชิ้นเดียว อยู่ช่องแรกเสมอ ของเดิมหายไป
export function takeBlade(p, k, ammo) {
  const held = !p.ammo[p.weapon] || WEAPONS[p.weapon].blade, guns = p.slots.filter(g => !WEAPONS[g].blade); ammo ||= fresh(k);
  for (const g in p.ammo) if (WEAPONS[g].blade || guns.indexOf(g) > 1) delete p.ammo[g];
  p.ammo[k] = ammo; p.slots = [k, ...guns.slice(0, 2)]; if (held || !p.ammo[p.weapon]) p.weapon = k; p.hit = p.sw = null; p.reload = 0;
}
// ปืนที่จะถูกแทนเมื่อช่องเต็ม: กระบอกที่ถือ ถ้าถืออาวุธประชิดอยู่ใช้ปืนที่ถือล่าสุด
export const swapOut = p => !WEAPONS[p.weapon].blade ? p.weapon : p.slots.includes(p.lastGun) ? p.lastGun : p.slots[p.slots.length - 1];
// เติมกระบอกที่ถืออยู่ก่อน ถ้าเต็มหรือถือปืนพกจะเติมกระบอกที่เหลือน้อยสุด
export function refillAmmo(p, only) {
  const full = k => reserveOf(k, p.ammo[k].r), left = k => p.ammo[k].reserve / full(k), l = p.slots.filter(k => WEAPONS[k].reserve !== Infinity && !WEAPONS[k].blade && left(k) < 1 && (!only || k === only)).sort((a, b) => left(a) - left(b));
  const k = l.includes(p.weapon) ? p.weapon : l[0]; if (!k) return false;
  p.ammo[k].reserve = Math.min(full(k), p.ammo[k].reserve + Math.ceil(full(k) * 0.25)); return true;
}
function setWeapon(p, k) {
  if (!p.ammo[k] || p.weapon === k) return;
  p.weapon = k; if (!WEAPONS[k].blade) p.lastGun = k; p.reload = 0; p.hit = p.sw = null; sfx(SOUND[k]?.draw || 'eq_gun'); p.cool = Math.max(p.cool, 0.15);
}
function cycle(p, d) {
  const own = p.slots;
  setWeapon(p, own[(own.indexOf(p.weapon) + d + own.length) % own.length]);
}
function startReload(p) {
  const a = p.ammo[p.weapon], w = WEAPONS[p.weapon];
  if (w.blade || p.reload > 0 || a.mag >= magOf(p.weapon, a.r) || a.reserve <= 0) return;
  p.reload = w.reload; sfx(SOUND[p.weapon]?.load || 'reload', null, 1, 1.15 / Math.max(0.9, w.reload));
}
export function hurtPlayer(dmg) {
  const p = G.player;
  if (p.shield > 0 || p.inv > 0 || p.dash > 0 || p.rush > 0 || G.mode !== 'play' || p.hp <= 0 || save.cheat.god) return;
  dmg *= G.wave ? foeDmg() : dmgScale(G.floor, G.map); if (WEAPONS[p.weapon].blade) dmg *= 0.8; // ถืออาวุธประชิดอยู่ อึดขึ้น
  dmg = Math.round(dmg); const soak = Math.min(p.armor, dmg); p.armor -= soak; // เกราะรับแทนก่อน
  p.hp = Math.max(0, p.hp - (dmg - soak)); p.inv = 0.55; p.hurt = 0.3;
  shake(8); sfx('hurt'); bleed(p.x, p.y, 50, 14); lens(2, 0.22); floatText(p.x, p.y - 100, '-' + dmg, '#ff5a5a', 22);
  if (p.hp <= 0 && p.life > 0) { // ยันต์คืนชีพ
    p.life = 0; p.hp = Math.round(p.maxHp * 0.5); p.inv = 2.5; sfx('drum'); sfx('heal'); shake(14); burst(p.x, p.y - 40, 40, '#ffd35c', 380, 8); G.booms.push({ x: p.x, y: p.y, r: 240, life: 0.5, max: 0.5, ring: true });
    for (const e of foes(p)) { const d = dist(e, p) || 1; if (d < 260) hurtEnemy(e, 60, (e.x - p.x) / d * 900, (e.y - p.y) / d * 900); }
    G.foeShots = []; banner(tr(['ยันต์ช่วยไว้!', 'SAVED BY THE TALISMAN!']), '', 1.8);
  }
}
// ---------- อาวุธประชิด ----------
const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function swing(p, w, a) {
  const rate = w.rate * RARITY[a.r || 0].rate * (p.rapid > 0 ? 1.6 : 1);
  p.combo = p.comboT > 0 ? (p.combo + 1) % 3 : 0; p.cool = 1 / rate; p.comboT = p.cool + 0.45; noise(130);
  const dur = Math.min(0.26, p.cool * 0.75), last = p.combo === 2; // ครั้งที่ 3 ติดกันแรงขึ้น
  p.sw = { t: dur, dur, dir: p.combo % 2 ? -1 : 1, last }; p.hit = { t: w.wind || 0.03, last, w }; const snd = SOUND[w === BASH ? 'bash' : p.weapon];
  if (w.lunge && !foes(p).some(e => dist(e, p) < e.r + 48)) { p.lunge = 0.1; p.lungeA = p.angle; p.lungeV = w.lunge / 0.1; }
  sfx(snd.air, null, last ? 1.25 : 1, (snd.k || 1) * (last ? 0.9 : 1));
}
function cut(p, last, w) {
  const snd = SOUND[w === BASH ? 'bash' : p.weapon], a = p.ammo[p.weapon], R = RARITY[a.r || 0], col = a.r ? R.color : '#ffe9c4', k = shotMult(p) * R.dmg * (last ? 1.4 : 1), kn = w.knock * (last ? 1.5 : 1), range = w.range * (last ? 1.08 : 1), A = p.angle;
  let test, c = p;
  if (w.blade === 'smash') { c = clip(p.x, p.y, p.x + Math.cos(A) * w.range, p.y + Math.sin(A) * w.range, 6); const r = w.blast * (last ? 1.2 : 1); test = (o, r2) => Math.hypot(o.x - c.x, o.y - c.y) < r + r2; G.booms.push({ x: c.x, y: c.y, r, life: 0.3, max: 0.3, ring: true }); burst(c.x, c.y, 14, '#8b9a92', 240, 7); sfx('slam', c, 0.6); stain(c.x, c.y, 14); }
  else if (w.blade === 'stab') { test = (o, r2) => { const dx = o.x - p.x, dy = o.y - p.y, u = dx * Math.cos(A) + dy * Math.sin(A), v = -dx * Math.sin(A) + dy * Math.cos(A); return u > -10 && u < range + r2 && Math.abs(v) < w.wide + r2 * 0.7; }; G.booms.push({ x: p.x, y: p.y - 26, a: A, len: range * 0.95, w: 34, life: 0.16, max: 0.16, slash: true, own: true, color: col }); }
  else { test = (o, r2) => { const d = Math.hypot(o.x - p.x, o.y - p.y); return d < range + r2 && (turn(Math.atan2(o.y - p.y, o.x - p.x), A) < w.arc || d < r2 + 16); }; G.booms.push({ x: p.x, y: p.y - 22, r: range * (w.blade === 'punch' ? 0.85 : 1), a: A, half: Math.min(3.14, w.arc), life: 0.17, max: 0.17, arc: true, color: col }); }
  let n = 0;
  for (const e of foes(p)) if (test(e, e.r)) {
    const d = dist(e, c) || 1, t = c === p ? Math.atan2(e.y - p.y, e.x - p.x) : Math.atan2(e.y - c.y, e.x - c.x), crit = Math.random() < (w.crit || 0); n++;
    if (w.stun && !e.def.boss) e.root = Math.max(e.root || 0, w.stun);
    hurtEnemy(e, w.dmg * k * (crit ? 2 : 1), Math.cos(t) * kn, Math.sin(t) * kn, true); if (crit) floatText(e.x, e.y - e.def.h - 6, tr(['คริ!', 'CRIT!']), '#ff4a5e', 20);
  }
  for (const s of G.foeShots) if (test({ x: s.x, y: s.y }, 10) && los(p, s)) { s.dead = true; burst(s.x, s.y - s.z, 5, s.color, 150, 4); } // ปัดกระสุนผี
  G.foeShots = G.foeShots.filter(s => !s.dead);
  if (w.chain) { // สายฟ้ากระโดดจากจุดทุบไปหาผีทีละตัว ไม่ผ่านกำแพง
    let from = c; const hit = new Set(); sfx('thunder', c, 0.8); G.booms.push({ x: c.x, y: c.y, h: 420, life: 0.3, max: 0.3, zap: true });
    for (let i = 0; i < w.chain; i++) {
      let b = null, m = 230; for (const e of foes(p)) { const d = dist(e, from); if (!e.dead && !e.under && !hit.has(e) && !test(e, e.r) && d < m && los(from, e)) { m = d; b = e; } }
      if (!b) break;
      hit.add(b); G.booms.push({ x: from.x, y: from.y - 20, x2: b.x, y2: b.y - b.def.h * 0.4, life: 0.3, max: 0.3, zap: true }); if (!b.def.boss) b.root = Math.max(b.root || 0, 0.6);
      from = { x: b.x, y: b.y }; hurtEnemy(b, w.dmg * k * 0.5, 0, 0);
    }
  }
  if (n) { shake(w.shake * (last ? 1.4 : 1)); sfx(snd.hit, null, last ? 1.25 : 1, (snd.k ? (1 + snd.k) / 2 : 1) * (last ? 0.88 : 1)); } else if (w.blade === 'smash') shake(5);
  if (a.r === 3 && !w.chain && w !== BASH) { const o = clip(p.x, p.y, p.x + Math.cos(A) * 40, p.y + Math.sin(A) * 40, 4); G.shots.push({ kind: 'cres', x: o.x, y: o.y, z: GUN_Z, a: A, vx: Math.cos(A) * 620, vy: Math.sin(A) * 620, life: 0.55, dmg: w.dmg * k * 0.45, knock: 80, blast: 0, pierce: true, wide: 26 }); } // Legendary ปล่อยคลื่นดาบ
}
function fire(p) {
  const w = WEAPONS[p.weapon], a = p.ammo[p.weapon];
  if (p.cool > 0 || p.reload > 0) return;
  if (w.blade) return swing(p, w, a);
  if (a.mag <= 0 && save.cheat.ammo) a.mag = magOf(p.weapon, a.r);
  if (a.mag <= 0) {
    if (a.reserve > 0) { startReload(p); return; }
    const k = p.slots.find(k => WEAPONS[k].blade || p.ammo[k].mag + p.ammo[k].reserve > 0); // กระสุนหมด หยิบชิ้นที่ยังใช้ได้ ถ้าไม่มีเลยเอาปืนฟาด
    if (k) { sfx('empty'); setWeapon(p, k); p.cool = 0.3; } else swing(p, BASH, a);
    return;
  }
  if (!save.cheat.ammo) a.mag--; noise(NOISE[p.weapon]); p.cool = 1 / (w.rate * RARITY[a.r || 0].rate * (p.rapid > 0 ? 1.6 : 1)); p.recoil = 1;
  const mult = shotMult(p) * RARITY[a.r || 0].dmg;
  if (w.melee) { // เลื่อย: กัดทุกตัวที่อยู่ในวงแขนด้านหน้า
    shake(w.shake); p.revving = 0.15;
    for (const e of foes(p)) {
      const d = dist(e, p), a = Math.atan2(e.y - p.y, e.x - p.x), off = Math.abs(Math.atan2(Math.sin(a - p.angle), Math.cos(a - p.angle)));
      if (d < w.range + e.r && (off < 0.85 || d < e.r + 14)) { hurtEnemy(e, w.dmg * mult, Math.cos(a) * w.knock, Math.sin(a) * w.knock); if (e.type !== 'kuman' && !e.def.wood) bleed(e.x, e.y, 45, 4, Math.cos(a) * 120, Math.sin(a) * 120, 1.2); if (rand() < 0.08) lens(1, 0.1); }
    }
    if (a.mag === 0) startReload(p);
    return;
  }
  if (w.lob) {
    let r = w.range * 0.7;
    if (p.target) r = clamp(dist(p.target, p), 90, w.range);
    else if (!input.touch) r = clamp(Math.hypot(input.sx / G.cam.zoom + G.cam.x - p.x, input.sy / G.cam.zoom + G.cam.y - p.y), 90, w.range);
    lob('pestle', p.x, p.y, clamp(p.x + Math.cos(p.angle) * r, 0, MAP.w), clamp(p.y + Math.sin(p.angle) * r, 0, MAP.h), 0.35 + r / 900, { r: w.blast, dmg: w.dmg * mult });
    p.flash = 0.05; shake(w.shake); sfx('mortar'); if (a.mag === 0) startReload(p);
    return;
  }
  const { a: line, ...m } = muzzle(p, true);
  for (let i = 0; i < w.pellets; i++) {
    const t = line + (w.pellets > 1 ? (i / (w.pellets - 1) - 0.5) * w.spread * 2 : 0) + rand(-1, 1) * w.spread * (w.pellets > 1 ? 0.25 : 1);
    G.shots.push({ ...m, vx: Math.cos(t) * w.speed, vy: Math.sin(t) * w.speed,
      a: t, life: w.range / w.speed * (w.flame ? rand(0.75, 1.1) : 1), dmg: w.dmg * mult, knock: w.knock, blast: w.blast || 0, pierce: w.pierce, flame: w.flame, kind: p.weapon });
  }
  if (w.flame) p.revving = 0.12; else { p.flash = 0.05; sfx(p.weapon); }
  shake(w.shake);
  const s = Math.cos(p.angle) > 0 ? -1 : 1;
  if (!w.blast && !w.flame && p.weapon !== 'crossbow') G.parts.push({ x: p.x - s * handOf(p).x, y: p.y + handOf(p).y, vx: s * rand(50, 110), vy: rand(-150, -90), g: 600, life: 0.45, max: 0.45, color: '#e8b64c', size: 4 });
  if (a.mag === 0) startReload(p);
}
// ท่าไม้ตาย: แรงมากแต่คูลดาวน์นาน ส่วนที่กินเวลาทำงานต่อใน updateUlt
export function ult(p) {
  G.cut = 0.12; G.cutEnd = G.t + 1.1; p.inv = Math.max(p.inv, 1.2); sfx('thunder'); sfx('drum'); shake(14); lens(2, 0.12);
  const k = p.key, D = ultMult(p);
  if (k === 'tungtung') { p.slams = 7; p.slamT = 0; }
  if (k === 'tralalero') { p.rush = 2.4; p.rushA = p.angle; p.rushHit = new Set(); p.rushT = 0.6; sfx('dash'); }
  if (k === 'ballerina') { p.spin = 4.5; p.spinT = 0; sfx('dash'); }
  if (k === 'patapim') { p.thorn = { n: 5, t: 0 }; p.shield = 5; }
  if (k === 'lirili') { G.freeze = 6; p.tick = 0; sfx('switch'); }
  if (k === 'assassino') {
    p.hide = 6; p.sneak = true; p.decoy = { x: p.x, y: p.y }; sfx('dash'); sfx('gore'); burst(p.x, p.y - 40, 26, '#2a2030', 160, 12);
    for (const e of onScreen(p)) { const a = rand(6.28); G.booms.push({ x: e.x - Math.cos(a) * 80, y: e.y - e.def.h * 0.4 - Math.sin(a) * 80, a, len: 160, w: 26, life: 0.4, max: 0.4, slash: true, own: true, color: '#c79bff' }); hurtEnemy(e, 170 * D, 0, 0); }
  }
  if (k === 'bananini') for (let i = 0; i < 36; i++) {
    const ring = i % 3, a = i / 36 * 6.283 + rand(-0.1, 0.1), r = [95, 200, 310][ring] + rand(-18, 18);
    lob('banana', p.x, p.y, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 0.45 + ring * 0.28 + rand(0.2), { r: 112, dmg: 115 * D });
  }
  if (k === 'leo') p.rockets = { n: 5, t: 0 };
  if (k === 'bombardiro') p.bombs = { n: 0, t: 0, x: p.x, y: p.y, a: p.angle };
}
const onScreen = p => { const c = G.cam; return foes(p).filter(e => e.x > c.x - 40 && e.x < c.x + c.w + 40 && e.y > c.y - 40 && e.y < c.y + c.h + e.def.h); };
function updateUlt(p, dt) {
  if (p.thorn && (p.thorn.t -= dt) <= 0) {
    p.thorn.t = 1; sfx('slam'); sfx('wood'); shake(11); burst(p.x, p.y, 24, '#6b4a2a', 320, 9);
    for (const e of onScreen(p)) { e.under = false; e.root = Math.max(e.root || 0, e.def.boss ? 0.7 : 1.4); e.act = null; burst(e.x, e.y - 10, 5, '#7a5230', 220, 8); hurtEnemy(e, 130 * ultMult(p), 0, 0); }
    if (--p.thorn.n <= 0) p.thorn = null;
  }
  if (p.rockets && (p.rockets.t -= dt) <= 0) {
    p.rockets.t = 0.26; sfx('bazooka'); shake(12); p.recoil = 1; const { a: line, ...m } = muzzle(p, true), a = line + rand(-0.04, 0.04);
    G.shots.push({ kind: 'rocket', ...m, a, vx: Math.cos(a) * 820, vy: Math.sin(a) * 820, life: 1, dmg: 240 * ultMult(p), knock: 0, blast: 225, wide: 10 });
    if (--p.rockets.n <= 0) p.rockets = null;
  }
  if (p.key === 'lirili' && G.freeze > 0 && (p.tick -= dt) <= 0) { p.tick = 0.5; for (const e of onScreen(p)) hurtEnemy(e, 34 * ultMult(p), 0, 0); }
}
function slam(p) {
  p.swing = 0.24; p.slams--; p.slamT = 0.27;
  const end = p.slams === 0, R = end ? 400 : 200 + (6 - p.slams) * 18; sfx('tung'); shake(end ? 18 : 10); if (end) { sfx('boom'); sfx('slam'); }
  G.booms.push({ x: p.x, y: p.y, r: R, life: 0.35, max: 0.35, ring: true });
  floatText(p.x, p.y - 120, end ? 'SAHUR!' : tr(['ตุง!', 'TUNG!']), '#ff3b4e', end ? 48 : 34);
  for (const e of foes(p)) {
    const d = dist(e, p);
    if (d < R + e.r) { if (!e.def.boss) e.root = Math.max(e.root || 0, 0.5); hurtEnemy(e, (end ? 320 : 95) * ultMult(p), (e.x - p.x) / (d || 1) * (end ? 700 : 160), (e.y - p.y) / (d || 1) * (end ? 700 : 160)); }
  }
}
function nearest(p) {
  let n = null, m = 640;
  for (const e of G.enemies) { const d = dist(e, p) - e.r; if (!e.under && e.vis > 0.5 && d < m) { m = d; n = e; } }
  return n;
}
export function updatePlayer(dt) {
  const p = G.player;
  for (const k of ['cool', 'dashCd', 'shield', 'haste', 'inv', 'hurt', 'rapid', 'six7', 'power', 'comboT', 'lunge', 'swing', 'flash', 'slow', 'hide', 'revving']) p[k] = Math.max(0, (p[k] || 0) - dt);
  p.cds = p.cds.map(c => Math.max(0, c - dt));
  if ((p.trailT -= dt) <= 0) { p.trailT = 0.2; p.trail.push({ x: p.x, y: p.y, hp: p.hp }); if (p.trail.length > 20) p.trail.shift(); } // จำทางไว้ให้ท่าย้อนเวลา
  p.target = null;
  p.recoil *= Math.exp(-14 * dt);
  if (input.touch) {
    const cast = input.cast && input.pressed.has('skill' + input.cast.i) ? input.cast : null;
    // ล็อกเป้า (เปิดในตั้งค่า): หันหาผีใกล้สุดให้เองถ้าไม่ได้ลากเล็ง ถ้าปิดจะยิงไปทางที่หันอยู่
    const auto = save.lock && input.aim === null && (input.auto || ['skill0', 'skill1', 'skill2'].some(k => input.pressed.has(k))) && nearest(p);
    p.target = auto || null; p.aimK = cast ? cast.k : null;
    if (cast) p.angle = cast.a;
    else if (auto) p.angle = Math.atan2(auto.y - p.y, auto.x - p.x);
    else if (input.aim !== null) p.angle = input.aim;
    else if (input.mx || input.my) p.angle = Math.atan2(input.my, input.mx);
  } else {
    const c = G.cam;
    p.target = save.lock ? nearest(p) : null;
    p.angle = p.target ? Math.atan2(p.target.y - p.y, p.target.x - p.x) : Math.atan2(input.sy / c.zoom + c.y - (p.y - GUN_Z), input.sx / c.zoom + c.x - p.x);
  }
  const cam = G.cam; // จุดที่เล็งบนจอ ถ้าลากเล็งด้วยนิ้วไม่มีจุด มีแต่ทิศ
  p.aimAt = p.target ? [p.target.x, p.target.y - GUN_Z] : input.touch ? null : [input.sx / cam.zoom + cam.x, input.sy / cam.zoom + cam.y];
  p.gunA = muzzle(p).gun;
  for (let i = 0; i < 8; i++) if (take('w' + i) && p.slots[i]) setWeapon(p, p.slots[i]);
  if (take('next')) cycle(p, 1);
  if (take('prev')) cycle(p, -1);
  if (take('reload')) startReload(p);
  for (let i = 0; i < 3; i++) if (take('skill' + i)) { useSkill(p, i); input.cast = null; }
  if (take('dash') && p.dashCd <= 0) {
    const m = input.mx || input.my;
    p.dashDir = m ? [input.mx, input.my] : [Math.cos(p.angle), Math.sin(p.angle)];
    const l = Math.hypot(...p.dashDir); p.dashDir = p.dashDir.map(v => v / l);
    p.dash = DASH.time; p.dashCd = DASH.cd; sfx('dash');
  }
  let vx = input.mx, vy = input.my, wet = inWater(p.x, p.y), sp = p.hero.speed * MOVE_K * (1 + 0.06 * p.up.speed) * (1 + 0.03 * levels(p.key)[4]) * (wet ? 0.7 : 1) * (p.slow > 0 ? 0.6 : 1) * (p.haste > 0 ? 1.35 : 1);
  if (!p.hide) p.sneak = false;
  G.freeze = Math.max(0, G.freeze - dt);
  if (p.spin > 0) {
    p.spin -= dt; p.inv = Math.max(p.inv, 0.1); sp *= 1.3;
    if ((p.spinT -= dt) <= 0) {
      p.spinT = 0.13; sfx('dash', null, 0.6, 1.3); shake(4);
      for (const e of foes(p)) { const d = dist(e, p) || 1, k = d > 80 ? -230 : 40; if (d < 215 + e.r) hurtEnemy(e, 40 * ultMult(p), (e.x - p.x) / d * k, (e.y - p.y) / d * k); }
      G.foeShots = G.foeShots.filter(s => Math.hypot(s.x - p.x, s.y - p.y) > 215);
    }
  }
  if (p.rush > 0) {
    p.rush -= dt; if ((p.rushT -= dt) <= 0) { p.rushT = 0.6; p.rushHit.clear(); G.booms.push({ x: p.x, y: p.y, r: 150, life: 0.3, max: 0.3, ring: true }); } if (input.touch) p.angle = p.rushA; vx = Math.cos(p.angle); vy = Math.sin(p.angle); sp = 720;
    burst(p.x, p.y - 10, 2, '#7fd0ff', 60, 7);
    for (const e of foes(p)) if (!p.rushHit.has(e) && dist(e, p) < e.r + 74) {
      p.rushHit.add(e); hurtEnemy(e, 230 * ultMult(p), vx * 500, vy * 500); shake(8); p.hp = Math.min(p.maxHp, p.hp + 4);
    }
    if (p.rush <= 0) p.inv = 0.5;
  } else if (p.dash > 0) {
    p.dash -= dt; [vx, vy] = p.dashDir; sp = DASH.speed; burst(p.x, p.y - 20, 1, '#ffffff', 40, 6);
  }
  p.x += vx * sp * dt; p.y += vy * sp * dt;
  if (p.lunge > 0) { p.x += Math.cos(p.lungeA) * p.lungeV * dt; p.y += Math.sin(p.lungeA) * p.lungeV * dt; }
  // เหยียบเลือดแล้วทิ้งรอยเท้า
  if ((p.stepD = (p.stepD || 0) + Math.hypot(vx, vy) * sp * dt) > 34) { p.stepD = 0; p.foot = -(p.foot || 1); if (p.foot > 0) sfx(wet ? 'step_water' : 'step_' + MAPS[G.map].step); if (wet) burst(p.x, p.y, 4, '#c23a48', 70, 4); else if (G.kills > 3) stain(p.x + p.foot * 7, p.y, 4.5); }
  p.walk = vx || vy ? p.walk + dt * sp / 18 : 0;
  collide(p, p.r); bound(p, p.r); stayReachable(p);
  updateUlt(p, dt);
  if (p.slams > 0 && (p.slamT -= dt) <= 0) slam(p);
  if (p.bombs) {
    const b = p.bombs;
    if ((b.t -= dt) <= 0) {
      b.n++; b.t = 0.12;
      const d = 40 + b.n * 78, C = Math.cos(b.a), S = Math.sin(b.a);
      const q = clip(b.x, b.y, b.x + C * d, b.y + S * d), hit = Math.hypot(q.x - b.x, q.y - b.y) < d - 30; // ชนผนังแล้วหยุดทิ้ง
      for (const w of [0, -120, 120]) { const o = clip(q.x, q.y, q.x - S * w, q.y + C * w); explode(o.x, o.y, 125, 105 * ultMult(p)); }
      for (const e of G.enemies) if (dist(e, q) < 230 && los(q, e)) e.burn = 4;
      if (b.n >= 10 || hit) p.bombs = null;
    }
  }
  if (p.reload > 0 && (p.reload -= dt) <= 0) {
    const w = WEAPONS[p.weapon], a = p.ammo[p.weapon], n = Math.min(magOf(p.weapon, a.r) - a.mag, a.reserve);
    a.mag += n; a.reserve -= n; p.reload = 0;
  }
  if (p.sw && (p.sw.t -= dt) <= 0) p.sw = null;
  if (p.hit && (p.hit.t -= dt) <= 0) { const h = p.hit; p.hit = null; cut(p, h.last, h.w); }
  if (input.fire && p.slams <= 0 && p.rush <= 0 && p.spin <= 0) fire(p);
  hold('saw', p.weapon !== 'saw' ? 0 : p.revving > 0 ? 1 : 0.22, p.revving > 0 ? 1 : 0.62);
  hold('flame', p.weapon === 'flame' && p.revving > 0 ? 1 : 0);
}

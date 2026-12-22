import { tr } from './i18n.js';
import { HEROES, WEAPONS, WEAPON_KEYS, DASH, GUN_Z, MAP } from './config.js';
import { G, rand, burst, bleed, stain, lens, floatText, shake, dist, clamp } from './state.js';
import { input, take } from './input.js';
import { collide, bound, inWater } from './world.js';
import { hurtEnemy, explode, lob } from './projectiles.js';
import { sfx, hold } from './audio.js';
import { save } from './save.js';
import { useSkill } from './skills.js';
import { MAPS } from './config.js';

export function newPlayer(key) {
  const hero = HEROES[key];
  return { key, hero, x: MAP.w / 2, y: MAP.h / 2 + 60, r: 18, hp: hero.hp, maxHp: hero.hp, angle: 0, walk: 0,
    weapon: 'pistol', ammo: { pistol: { mag: WEAPONS.pistol.mag, reserve: Infinity } },
    up: { dmg: 0, speed: 0, hp: 0, cd: 0 }, coins: 0, cool: 0, reload: 0, dash: 0, dashCd: 0, dashDir: [1, 0],
    cds: [0, 0, 0], trail: [], trailT: 0, shield: 0, haste: 0, slams: 0, slamT: 0, swing: 0, rush: 0, bombs: null, inv: 0, hurt: 0, slow: 0, spin: 0, spinT: 0, hide: 0, sneak: false, decoy: null, rapid: 0, six7: 0, recoil: 0 };
}
export const damageMult = p => (1 + 0.15 * p.up.dmg) * (p.six7 > 0 ? 2 : 1);
const shotMult = p => { const k = damageMult(p) * (p.sneak ? 5 : 1); if (p.sneak) { p.sneak = false; p.hide = 0; } return k; };

export function giveWeapon(p, k) {
  p.ammo[k] = { mag: WEAPONS[k].mag, reserve: WEAPONS[k].reserve };
  setWeapon(p, k);
}
export function refillAmmo(p, part = 1) {
  for (const k in p.ammo) if (k !== 'pistol') {
    const w = WEAPONS[k];
    p.ammo[k].reserve = Math.min(w.reserve, p.ammo[k].reserve + Math.ceil(w.reserve * part));
  }
}
function setWeapon(p, k) {
  if (!p.ammo[k] || p.weapon === k) return;
  p.weapon = k; p.reload = 0; sfx(k === 'saw' ? 'sawstart' : 'swap'); p.cool = Math.max(p.cool, 0.15);
}
function cycle(p, d) {
  const own = WEAPON_KEYS.filter(k => p.ammo[k]);
  setWeapon(p, own[(own.indexOf(p.weapon) + d + own.length) % own.length]);
}
function startReload(p) {
  const a = p.ammo[p.weapon], w = WEAPONS[p.weapon];
  if (p.reload > 0 || a.mag >= w.mag || a.reserve <= 0) return;
  p.reload = w.reload; sfx('reload', null, 1, 1.15 / Math.max(0.9, w.reload));
}
export function hurtPlayer(dmg) {
  const p = G.player;
  if (p.shield > 0 || p.inv > 0 || p.dash > 0 || p.rush > 0 || G.mode !== 'play' || p.hp <= 0) return;
  p.hp = Math.max(0, p.hp - dmg); p.inv = 0.55; p.hurt = 0.3;
  shake(8); sfx('hurt'); bleed(p.x, p.y, 50, 14); lens(2, 0.22); floatText(p.x, p.y - 100, '-' + dmg, '#ff5a5a', 22);
}
function fire(p) {
  const w = WEAPONS[p.weapon], a = p.ammo[p.weapon];
  if (p.cool > 0 || p.reload > 0) return;
  if (a.mag <= 0) {
    if (a.reserve > 0) startReload(p); else { sfx('empty'); setWeapon(p, 'pistol'); p.cool = 0.3; }
    return;
  }
  a.mag--; p.cool = 1 / (w.rate * (p.rapid > 0 ? 1.6 : 1)); p.recoil = 1;
  const len = w.w * 0.75, mult = shotMult(p);
  if (w.melee) { // เลื่อย: กัดทุกตัวที่อยู่ในวงแขนด้านหน้า
    shake(w.shake); p.revving = 0.15;
    for (const e of [...G.enemies]) {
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
  for (let i = 0; i < w.pellets; i++) {
    const t = p.angle + (w.pellets > 1 ? (i / (w.pellets - 1) - 0.5) * w.spread * 2 : 0) + rand(-1, 1) * w.spread * (w.pellets > 1 ? 0.25 : 1);
    G.shots.push({ x: p.x + Math.cos(t) * len, y: p.y + Math.sin(t) * len, z: GUN_Z, vx: Math.cos(t) * w.speed, vy: Math.sin(t) * w.speed,
      a: t, life: w.range / w.speed * (w.flame ? rand(0.75, 1.1) : 1), dmg: w.dmg * mult, knock: w.knock, blast: w.blast || 0, pierce: w.pierce, flame: w.flame, kind: p.weapon });
  }
  if (w.flame) p.revving = 0.12; else { p.flash = 0.05; sfx(p.weapon); }
  shake(w.shake);
  const s = Math.cos(p.angle) > 0 ? -1 : 1;
  if (!w.blast && !w.flame && p.weapon !== 'crossbow') G.parts.push({ x: p.x, y: p.y - GUN_Z, vx: s * rand(50, 110), vy: rand(-150, -90), g: 600, life: 0.45, max: 0.45, color: '#e8b64c', size: 4 });
  if (a.mag === 0) startReload(p);
}
export function ult(p) {
  if (p.key === 'tungtung') { p.slams = 3; p.slamT = 0; }
  if (p.key === 'tralalero') { p.rush = 1; p.rushA = p.angle; p.rushHit = new Set(); sfx('dash'); }
  if (p.key === 'ballerina') { p.spin = 2; p.spinT = 0; sfx('dash'); }
  if (p.key === 'patapim') {
    sfx('slam'); shake(12); burst(p.x, p.y, 30, '#6b4a2a', 320, 9);
    const c = G.cam;
    for (const e of [...G.enemies]) if (e.x > c.x - 40 && e.x < c.x + c.w + 40 && e.y > c.y - 40 && e.y < c.y + c.h + e.def.h) { e.under = false; e.root = e.def.boss ? 1.2 : 3; e.act = null; hurtEnemy(e, 22 * damageMult(p)); }
  }
  if (p.key === 'lirili') { G.freeze = 3; sfx('drum'); sfx('switch'); }
  if (p.key === 'assassino') { p.hide = 3; p.sneak = true; p.decoy = { x: p.x, y: p.y }; sfx('dash'); burst(p.x, p.y - 40, 26, '#2a2030', 160, 12); }
  if (p.key === 'bananini') for (let i = 0; i < 10; i++) {
    const a = i / 10 * 6.283 + rand(-0.2, 0.2), r = i % 2 ? rand(190, 270) : rand(90, 150);
    lob('banana', p.x, p.y, clamp(p.x + Math.cos(a) * r, 0, MAP.w), clamp(p.y + Math.sin(a) * r, 0, MAP.h), rand(0.45, 0.8), { r: 95, dmg: 70 * damageMult(p) }); sfx('throw');
  }
  if (p.key === 'bombardiro') p.bombs = { n: 0, t: 0, x: p.x, y: p.y, a: p.angle };
}
function slam(p) {
  p.swing = 0.24; p.slams--; p.slamT = 0.27;
  const R = 185; sfx('tung'); shake(9);
  G.booms.push({ x: p.x, y: p.y, r: R, life: 0.35, max: 0.35, ring: true });
  floatText(p.x, p.y - 120, tr(['ตุง!', 'TUNG!']), '#ff3b4e', 34);
  for (const e of [...G.enemies]) {
    const d = dist(e, p);
    if (d < R + e.r) hurtEnemy(e, 38 * damageMult(p), (e.x - p.x) / (d || 1) * 420, (e.y - p.y) / (d || 1) * 420);
  }
}
function nearest(p) {
  let n = null, m = 640;
  for (const e of G.enemies) { const d = dist(e, p) - e.r; if (!e.under && d < m) { m = d; n = e; } }
  return n;
}
export function updatePlayer(dt) {
  const p = G.player;
  for (const k of ['cool', 'dashCd', 'shield', 'haste', 'inv', 'hurt', 'rapid', 'six7', 'swing', 'flash', 'slow', 'hide', 'revving']) p[k] = Math.max(0, (p[k] || 0) - dt);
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
  WEAPON_KEYS.forEach((k, i) => { if (take('w' + i)) setWeapon(p, k); });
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
  let vx = input.mx, vy = input.my, wet = inWater(p.x, p.y), sp = p.hero.speed * (1 + 0.06 * p.up.speed) * (wet ? 0.7 : 1) * (p.slow > 0 ? 0.6 : 1) * (p.haste > 0 ? 1.35 : 1);
  if (!p.hide) p.sneak = false;
  G.freeze = Math.max(0, G.freeze - dt);
  if (p.spin > 0) {
    p.spin -= dt; p.inv = Math.max(p.inv, 0.1); sp *= 1.15;
    if ((p.spinT -= dt) <= 0) {
      p.spinT = 0.16; sfx('dash', null, 0.6, 1.3);
      for (const e of [...G.enemies]) { const d = dist(e, p); if (d < 125 + e.r) hurtEnemy(e, 17 * damageMult(p), (e.x - p.x) / (d || 1) * 150, (e.y - p.y) / (d || 1) * 150); }
    }
  }
  if (p.rush > 0) {
    p.rush -= dt; if (input.touch) p.angle = p.rushA; vx = Math.cos(p.angle); vy = Math.sin(p.angle); sp = 720;
    burst(p.x, p.y - 10, 2, '#7fd0ff', 60, 7);
    for (const e of [...G.enemies]) if (!p.rushHit.has(e) && dist(e, p) < e.r + 42) {
      p.rushHit.add(e); hurtEnemy(e, 75 * damageMult(p), vx * 500, vy * 500); shake(5);
    }
    if (p.rush <= 0) p.inv = 0.5;
  } else if (p.dash > 0) {
    p.dash -= dt; [vx, vy] = p.dashDir; sp = DASH.speed; burst(p.x, p.y - 20, 1, '#ffffff', 40, 6);
  }
  p.x += vx * sp * dt; p.y += vy * sp * dt;
  // เหยียบเลือดแล้วทิ้งรอยเท้า
  if ((p.stepD = (p.stepD || 0) + Math.hypot(vx, vy) * sp * dt) > 34) { p.stepD = 0; p.foot = -(p.foot || 1); if (p.foot > 0) sfx(wet ? 'step_water' : 'step_' + MAPS[G.map].step); if (wet) burst(p.x, p.y, 4, '#c23a48', 70, 4); else if (G.kills > 3) stain(p.x + p.foot * 7, p.y, 4.5); }
  p.walk = vx || vy ? p.walk + dt * sp / 18 : 0;
  collide(p, p.r); bound(p, p.r);
  if (p.slams > 0 && (p.slamT -= dt) <= 0) slam(p);
  if (p.bombs) {
    const b = p.bombs;
    if ((b.t -= dt) <= 0) {
      b.n++; b.t = 0.11;
      const d = 60 + b.n * 75;
      explode(clamp(b.x + Math.cos(b.a) * d, 0, MAP.w), clamp(b.y + Math.sin(b.a) * d, 0, MAP.h), 105, 80 * damageMult(p));
      if (b.n >= 7) p.bombs = null;
    }
  }
  if (p.reload > 0 && (p.reload -= dt) <= 0) {
    const w = WEAPONS[p.weapon], a = p.ammo[p.weapon], n = Math.min(w.mag - a.mag, a.reserve);
    a.mag += n; a.reserve -= n; p.reload = 0;
  }
  if (input.fire && p.slams <= 0 && p.rush <= 0 && p.spin <= 0) fire(p);
  hold('saw', p.weapon !== 'saw' ? 0 : p.revving > 0 ? 1 : 0.22, p.revving > 0 ? 1 : 0.62);
  hold('flame', p.weapon === 'flame' && p.revving > 0 ? 1 : 0);
}

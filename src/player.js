import { tr } from './i18n.js';
import { HEROES, WEAPONS, WEAPON_KEYS, DASH, GUN_Z, MAP } from './config.js';
import { G, rand, burst, bleed, stain, lens, floatText, shake, dist, banner, clamp } from './state.js';
import { input, take } from './input.js';
import { collide, bound } from './world.js';
import { hurtEnemy, explode } from './projectiles.js';
import { sfx } from './audio.js';

export function newPlayer(key) {
  const hero = HEROES[key];
  return { key, hero, x: MAP.w / 2, y: MAP.h / 2 + 60, r: 18, hp: hero.hp, maxHp: hero.hp, angle: 0, walk: 0,
    weapon: 'pistol', ammo: { pistol: { mag: WEAPONS.pistol.mag, reserve: Infinity } },
    up: { dmg: 0, speed: 0, hp: 0, cd: 0 }, coins: 0, cool: 0, reload: 0, dash: 0, dashCd: 0, dashDir: [1, 0],
    skillCd: 0, slams: 0, slamT: 0, swing: 0, rush: 0, bombs: null, inv: 0, hurt: 0, rapid: 0, six7: 0, recoil: 0 };
}
export const skillCooldown = p => p.hero.cd * 0.9 ** p.up.cd;
export const damageMult = p => (1 + 0.15 * p.up.dmg) * (p.six7 > 0 ? 2 : 1);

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
  p.weapon = k; p.reload = 0; p.cool = Math.max(p.cool, 0.15);
}
function cycle(p, d) {
  const own = WEAPON_KEYS.filter(k => p.ammo[k]);
  setWeapon(p, own[(own.indexOf(p.weapon) + d + own.length) % own.length]);
}
function startReload(p) {
  const a = p.ammo[p.weapon], w = WEAPONS[p.weapon];
  if (p.reload > 0 || a.mag >= w.mag || a.reserve <= 0) return;
  p.reload = w.reload; sfx('reload');
}
export function hurtPlayer(dmg) {
  const p = G.player;
  if (p.inv > 0 || p.dash > 0 || p.rush > 0 || G.mode !== 'play' || p.hp <= 0) return;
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
  const len = w.w * 0.75;
  for (let i = 0; i < w.pellets; i++) {
    const t = p.angle + (w.pellets > 1 ? (i / (w.pellets - 1) - 0.5) * w.spread * 2 : 0) + rand(-1, 1) * w.spread * (w.pellets > 1 ? 0.25 : 1);
    G.shots.push({ x: p.x + Math.cos(t) * len, y: p.y + Math.sin(t) * len, z: GUN_Z, vx: Math.cos(t) * w.speed, vy: Math.sin(t) * w.speed,
      a: t, life: w.range / w.speed, dmg: w.dmg * damageMult(p), knock: w.knock, blast: w.blast || 0 });
  }
  p.flash = 0.05; shake(w.shake); sfx(p.weapon);
  const s = Math.cos(p.angle) > 0 ? -1 : 1;
  if (!w.blast) G.parts.push({ x: p.x, y: p.y - GUN_Z, vx: s * rand(50, 110), vy: rand(-150, -90), g: 600, life: 0.45, max: 0.45, color: '#e8b64c', size: 4 });
  if (a.mag === 0) startReload(p);
}
function useSkill(p) {
  if (p.skillCd > 0) return;
  p.skillCd = skillCooldown(p);
  banner(tr(p.hero.skill), '', 0.9);
  if (p.key === 'tungtung') { p.slams = 3; p.slamT = 0; }
  if (p.key === 'tralalero') { p.rush = 1; p.rushHit = new Set(); sfx('dash'); }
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
export function updatePlayer(dt) {
  const p = G.player;
  for (const k of ['cool', 'dashCd', 'skillCd', 'inv', 'hurt', 'rapid', 'six7', 'swing', 'flash']) p[k] = Math.max(0, (p[k] || 0) - dt);
  p.recoil *= Math.exp(-14 * dt);
  if (input.touch) {
    if (input.aim !== null) p.angle = input.aim;
    else if (input.mx || input.my) p.angle = Math.atan2(input.my, input.mx);
  } else {
    const c = G.cam;
    p.angle = Math.atan2(input.sy / c.zoom + c.y - (p.y - GUN_Z), input.sx / c.zoom + c.x - p.x);
  }
  WEAPON_KEYS.forEach((k, i) => { if (take('w' + i)) setWeapon(p, k); });
  if (take('next')) cycle(p, 1);
  if (take('prev')) cycle(p, -1);
  if (take('reload')) startReload(p);
  if (take('skill')) useSkill(p);
  if (take('dash') && p.dashCd <= 0) {
    const m = input.mx || input.my;
    p.dashDir = m ? [input.mx, input.my] : [Math.cos(p.angle), Math.sin(p.angle)];
    const l = Math.hypot(...p.dashDir); p.dashDir = p.dashDir.map(v => v / l);
    p.dash = DASH.time; p.dashCd = DASH.cd; sfx('dash');
  }
  let vx = input.mx, vy = input.my, sp = p.hero.speed * (1 + 0.06 * p.up.speed);
  if (p.rush > 0) {
    p.rush -= dt; vx = Math.cos(p.angle); vy = Math.sin(p.angle); sp = 720;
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
  if ((p.stepD = (p.stepD || 0) + Math.hypot(vx, vy) * sp * dt) > 34) { p.stepD = 0; p.foot = -(p.foot || 1); if (G.kills > 3) stain(p.x + p.foot * 7, p.y, 4.5); }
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
  if (input.fire && p.slams <= 0 && p.rush <= 0) fire(p);
}

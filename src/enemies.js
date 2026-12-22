import { tr } from './i18n.js';
import { ENEMIES, hpScale, MAX_ALIVE } from './config.js';
import { G, rand, dist, shake, burst, banner } from './state.js';
import { collide, bound, spawnPoint } from './world.js';
import { hurtPlayer } from './player.js';
import { foeShot } from './projectiles.js';
import { sfx } from './audio.js';

export function spawnEnemy(type, at) {
  const def = ENEMIES[type], p = at || spawnPoint(def.h), hp = def.hp * hpScale(G.wave);
  const e = { type, def, x: p.x, y: p.y, r: def.r, hp, maxHp: hp, t: rand(10), kx: 0, ky: 0, flash: 0, atk: 0,
    face: 1, act: null, timer: rand(1.2, 2.5), summon: 6, phase: 1, hop: 0, seed: rand(100), born: 0 };
  G.enemies.push(e);
  return e;
}
// วงเตือนก่อนโจมตี: {x,y,r} หรือเส้น {x,y,a,len,w}
const warn = (e, time, z) => { e.act.zone = { ...z, time, max: time }; G.zones.push(e.act.zone); };
const DIGITS = {
  6: [[1, -2], [0, -2.2], [-0.8, -1.5], [-1.1, -0.5], [-1.1, 0.6], [-0.8, 1.6], [0, 2], [0.9, 1.5], [1, 0.6], [0.6, -0.2], [-0.3, -0.2]],
  7: [[-1.1, -2.1], [-0.4, -2.1], [0.4, -2.1], [1.1, -2.1], [0.85, -1.3], [0.55, -0.5], [0.25, 0.3], [-0.05, 1.1], [-0.35, 1.9]],
};
function digit(e, n, a, side) {
  const v = 185, ox = Math.cos(a + Math.PI / 2) * side, oy = Math.sin(a + Math.PI / 2) * side;
  for (const [x, y] of DIGITS[n]) {
    const vx = Math.cos(a) * v + x * 26, vy = Math.sin(a) * v + y * 26;
    G.foeShots.push({ x: e.x + ox + x * 14, y: e.y - 50 + oy + y * 14, z: 34, vx, vy, dmg: e.def.shot, life: 6, r: 9, color: n === 6 ? '#5ff0ff' : '#c78bff', ghost: true });
  }
}
function phitakhon(e, dt, p, d, a) {
  e.summon -= dt;
  if (e.act) {
    e.act.t -= dt;
    if (e.act.kind === 'aim') {
      if (e.act.t <= 0) { e.act = { kind: 'charge', t: 0.75, a: e.act.a }; sfx('dash'); }
      return [0, 0];
    }
    shake(3); burst(e.x, e.y, 1, '#b89b6a', 90, 9);
    if (e.act.t <= 0) { e.act = null; e.timer = rand(1.4, 2.4) * (e.hp < e.maxHp / 2 ? 0.6 : 1); return [0, 0]; }
    return [Math.cos(e.act.a) * 620, Math.sin(e.act.a) * 620];
  }
  if (e.summon <= 0 && G.enemies.length < MAX_ALIVE - 4) {
    e.summon = 9; sfx('warn');
    for (let i = 0; i < 4; i++) spawnEnemy('kuman', { x: e.x + Math.cos(i * 1.57) * 80, y: e.y + Math.sin(i * 1.57) * 60 });
  }
  if ((e.timer -= dt) <= 0 && d < 620) {
    e.act = { kind: 'aim', t: 0.8, a }; sfx('warn');
    warn(e, 0.8, { x: e.x, y: e.y, a, len: 470, w: e.r * 2 });
    return [0, 0];
  }
  return [Math.cos(a) * e.def.speed, Math.sin(a) * e.def.speed];
}
function king(e, dt, p, d, a) {
  const phase = e.hp > e.maxHp * 0.66 ? 1 : e.hp > e.maxHp * 0.33 ? 2 : 3;
  if (phase !== e.phase) {
    e.phase = phase; e.act = null; e.timer = 1.2; G.foeShots = []; shake(16); sfx('six7');
    banner(phase === 2 ? 'SIX... SEVEN...' : tr(['ราชาผีคลั่งแล้ว!', 'THE KING SNAPS!']), tr(['เฟส ', 'Phase ']) + phase);
    const n = Math.min(5, MAX_ALIVE - G.enemies.length);
    for (let i = 0; i < n; i++) spawnEnemy(phase === 2 ? 'ghost' : 'kuman', { x: e.x + Math.cos(i * 1.26) * 110, y: e.y + Math.sin(i * 1.26) * 80 });
  }
  if (e.act) {
    e.act.t -= dt;
    if (e.act.t <= 0) {
      const k = e.act.kind; e.act = null; e.timer = [0, 1.9, 1.6, 1.1][phase]; sfx('fire');
      if (k === 'ring') {
        const n = phase === 3 ? 20 : 14, o = rand(1);
        for (let i = 0; i < n; i++) foeShot(e.x, e.y - 50, o + i / n * Math.PI * 2, 165, e.def.shot, { color: '#5ff0ff', ghost: true });
      } else if (k === 'fan') for (let i = -2; i <= 2; i++) foeShot(e.x, e.y - 50, a + i * 0.2, 260, e.def.shot, { color: '#c78bff', ghost: true });
      else { digit(e, 6, a, -75); digit(e, 7, a, 75); }
    }
    return [0, 0];
  }
  if ((e.timer -= dt) <= 0) {
    const pool = phase === 1 ? ['ring', 'fan'] : ['67', 'ring', '67', 'fan'];
    e.act = { kind: pool[(e.n = (e.n || 0) + 1) % pool.length], t: 0.7 };
    warn(e, 0.7, { x: e.x, y: e.y, r: 120 }); sfx('warn');
    return [0, 0];
  }
  const s = e.def.speed * (phase === 3 ? 1.6 : 1), dir = d > 280 ? 1 : 0.15;
  return [Math.cos(a) * s * dir, Math.sin(a) * s * dir];
}
function think(e, dt, p, d, a) {
  const sp = e.def.speed;
  switch (e.type) {
    case 'phitakhon': return phitakhon(e, dt, p, d, a);
    case 'king': return king(e, dt, p, d, a);
    case 'kuman': { const z = d > 90 ? Math.sin(e.t * 5) * 0.9 : 0; return [Math.cos(a + z) * sp, Math.sin(a + z) * sp]; }
    case 'krasue': {
      if (e.act) {
        if ((e.act.t -= dt) <= 0) { foeShot(e.x, e.y - 10, Math.atan2(p.y - 6 - e.y, p.x - e.x), 250, e.def.shot); sfx('fire'); e.act = null; e.timer = rand(2, 3); }
        return [0, 0];
      }
      if ((e.timer -= dt) <= 0 && d < 480) e.act = { t: 0.5, glow: true };
      const k = d > 330 ? 1 : d < 230 ? -0.8 : 0, o = k ? 0 : (e.seed > 50 ? 1 : -1) * 0.5;
      return [(Math.cos(a) * k - Math.sin(a) * o) * sp, (Math.sin(a) * k + Math.cos(a) * o) * sp];
    }
    case 'jiangshi': {
      if (e.hop > 0) { e.hop = Math.max(0, e.hop - dt); return [Math.cos(e.dir) * sp, Math.sin(e.dir) * sp]; }
      if ((e.timer -= dt) <= 0) { e.hop = 0.42; e.dir = a; e.timer = 0.75; }
      return [0, 0];
    }
    case 'pret': {
      if (e.act) {
        if ((e.act.t -= dt) <= 0) {
          const z = e.act.zone; e.act = null; e.timer = 1.2;
          G.booms.push({ ...z, life: 0.35, max: 0.35, ring: true }); shake(10); sfx('boom');
          if (dist(z, p) < z.r) hurtPlayer(e.def.dmg);
        }
        return [0, 0];
      }
      if ((e.timer -= dt) <= 0 && d < 135) { e.act = { t: 0.9 }; warn(e, 0.9, { x: e.x + Math.cos(a) * 60, y: e.y + Math.sin(a) * 60, r: 115 }); return [0, 0]; }
      return d > 60 ? [Math.cos(a) * sp, Math.sin(a) * sp] : [0, 0];
    }
    default: return [Math.cos(a) * sp, Math.sin(a) * sp];
  }
}
export function updateEnemies(dt) {
  const p = G.player;
  for (const e of [...G.enemies]) {
    if (e.dead) continue;
    e.t += dt; e.born += dt; e.flash = Math.max(0, e.flash - dt); e.atk -= dt;
    const d = dist(e, p), a = Math.atan2(p.y - e.y, p.x - e.x);
    let [vx, vy] = think(e, dt, p, d, a);
    if (e.bump) { // เดินชนของ ให้เลี้ยวอ้อม
      const v = Math.hypot(vx, vy), s = e.bump.x * vx + e.bump.y * vy >= 0 ? 1 : -1;
      vx = vx * 0.4 + e.bump.x * s * v; vy = vy * 0.4 + e.bump.y * s * v; e.bump = null;
    }
    e.x += (vx + e.kx) * dt; e.y += (vy + e.ky) * dt;
    const f = Math.exp(-7 * dt); e.kx *= f; e.ky *= f;
    if (Math.abs(p.x - e.x) > 6) e.face = p.x > e.x ? 1 : -1;
    e.moving = Math.abs(vx) + Math.abs(vy) > 5;
    for (const o of G.enemies) if (o !== e && !o.dead) {
      const dx = e.x - o.x, dy = e.y - o.y, m = (e.r + o.r) * 0.85, q = dx * dx + dy * dy;
      if (q < m * m && q > 0.01) {
        const l = Math.sqrt(q), k = (m - l) / l * 0.5 * (e.def.boss ? 0.05 : o.def.boss ? 1 : 0.4);
        e.x += dx * k; e.y += dy * k;
      }
    }
    // ถ้าติดซอกจนแทบไม่ขยับ 1 วินาที ให้ทะลุสิ่งกีดขวางชั่วคราว (เป็นผีนี่นา)
    e.slip = Math.max(0, (e.slip || 0) - dt);
    if (!e.moving) e.stuckT = Math.max(0, (e.stuckT || 0) - dt * 0.2);
    else if ((e.stuckT = (e.stuckT || 0) + dt) > 1) {
      if (e.mark && dist(e, e.mark) < 18 && d > e.r + 40) e.slip = 1.6;
      e.mark = { x: e.x, y: e.y }; e.stuckT = 0;
    }
    if (!e.def.floats && !e.slip) collide(e, Math.min(e.r, 30));
    bound(e, 20);
    // เปรตตีด้วยวงกระแทก ไม่ได้ทำดาเมจจากการสัมผัส
    if (e.type !== 'pret' && e.atk <= 0 && dist(e, p) < e.r + p.r) { e.atk = 0.8; hurtPlayer(e.def.dmg); }
  }
  G.enemies = G.enemies.filter(e => !e.dead);
  for (const z of G.zones) z.time -= dt;
  G.zones = G.zones.filter(z => z.time > 0);
}

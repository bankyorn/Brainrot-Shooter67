import { tr } from './i18n.js';
import { foeHp, bossHp } from './wave.js';
import { ENEMIES, hpScale, bossScale, FOE_SPEED, MAX_ALIVE } from './config.js';
import { G, rand, dist, shake, burst, banner, floatText } from './state.js';
import { L, T, wallAt, collide, bound, los, clip, field, wayTo, roomy, roomAt } from './world.js';
import { hurtPlayer } from './player.js';
import { foeShot, strike, lob, hurtEnemy } from './projectiles.js';
import { sfx } from './audio.js';
import { hunter } from './hunters.js';

export function spawnEnemy(type, at, k = 1) {
  const def = ENEMIES[type], p = at, hp = Math.round(def.hp * (G.wave ? (def.boss ? bossHp() : foeHp()) : def.boss ? bossScale(G.map) : hpScale(G.floor, G.map)) * k);
  const e = { type, def, x: p.x, y: p.y, r: def.r, hp, maxHp: hp, t: rand(10), kx: 0, ky: 0, flash: 0, atk: 0,
    face: 1, act: null, timer: rand(1.2, 2.5), summon: 6, phase: 1, hop: 0, seed: rand(100), born: 0, mode: 'idle', home: null, senseT: rand(0.12), lost: 0, vis: 0 };
  if (!wallAt(e.x, e.y)) { e.gx = e.x; e.gy = e.y; }
  G.enemies.push(e);
  return e;
}
// วงเตือนก่อนโจมตี: {x,y,r} หรือเส้น {x,y,a,len,w}
export const warn = (e, time, z) => { e.act.zone = { ...z, time, max: time }; G.zones.push(e.act.zone); };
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
    e.summon = 9; sfx('ogre', e);
    for (let i = 0; i < 4; i++) call(e, 'kuman', i * 1.57);
  }
  if ((e.timer -= dt) <= 0 && d < 620) {
    e.act = { kind: 'aim', t: 0.8, a }; sfx('growl', e);
    warn(e, 0.8, { x: e.x, y: e.y, a, len: 470, w: e.r * 2 });
    return [0, 0];
  }
  return [Math.cos(a) * e.def.speed, Math.sin(a) * e.def.speed];
}
function king(e, dt, p, d, a) {
  const phase = e.hp > e.maxHp * 0.66 ? 1 : e.hp > e.maxHp * 0.33 ? 2 : 3;
  if (phase !== e.phase) {
    e.phase = phase; e.act = null; e.timer = 1.2; G.foeShots = []; shake(16); sfx('roar', e);
    banner(phase === 2 ? 'SIX... SEVEN...' : tr(['ราชาผีคลั่งแล้ว!', 'THE KING SNAPS!']), tr(['เฟส ', 'Phase ']) + phase);
    const n = Math.min(5, MAX_ALIVE - G.enemies.length);
    for (let i = 0; i < n; i++) call(e, phase === 2 ? 'ghost' : 'kuman', i * 1.26);
  }
  if (e.act) {
    e.act.t -= dt;
    if (e.act.t <= 0) {
      const k = e.act.kind; e.act = null; e.timer = [0, 1.9, 1.6, 1.1][phase]; sfx('spit', e);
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
    warn(e, 0.7, { x: e.x, y: e.y, r: 120 }); sfx('growl', e);
    return [0, 0];
  }
  const s = e.def.speed * (phase === 3 ? 1.6 : 1), dir = d > 280 ? 1 : 0.15;
  return [Math.cos(a) * s * dir, Math.sin(a) * s * dir];
}
// บอสแมปใหม่: วนท่าตามรายการ moves ใน config
function boss(e, dt, p, d, a) {
  const D = e.def, rage = e.hp < e.maxHp / 2, col = { color: D.color, ghost: true, needle: D.needle, slow: D.needle }, cast = t => { e.act.t = t; };
  if (rage && e.phase === 1) { e.phase = 2; e.n = 0; e.act = null; e.timer = 1; G.foeShots = []; shake(16); sfx('roar', e); banner(tr(D.rage), '', 2); }
  if (e.act) {
    const k = e.act.kind; e.act.t -= dt;
    if (e.act.run) { // ท่าที่ทำต่อเนื่อง
      if (e.act.t <= 0) { e.act = null; e.timer = rage ? 0.7 : 1.2; return [0, 0]; }
      if (k === 'charge') { shake(3); burst(e.x, e.y, 1, '#6b5a50', 90, 9); return [Math.cos(e.act.a) * 640, Math.sin(e.act.a) * 640]; }
      if ((e.act.tick = (e.act.tick || 0) - dt) <= 0) { e.act.tick = 0.1; e.act.a += 0.36; sfx('spit', e, 0.5); for (let i = 0; i < 2; i++) foeShot(e.x, e.y - 50, e.act.a + i * Math.PI, 190, D.shot, col); }
      return [0, 0];
    }
    if (e.act.t > 0) return [0, 0];
    const act = e.act; e.act = null; e.timer = rage ? 0.8 : 1.4;
    if (k === 'fan') { sfx('throw', e); for (let i = -3; i <= 3; i++) foeShot(e.x, e.y - 50, a + i * 0.17, 290, D.shot, col); }
    if (k === 'ring') { sfx('spit', e); const o = rand(1), n = rage ? 20 : 15; for (let i = 0; i < n; i++) foeShot(e.x, e.y - 50, o + i / n * 6.283, 170, D.shot, col); }
    if (k === 'charge') e.act = { kind: k, run: true, t: 0.72, a: act.a };
    if (k === 'spiral') e.act = { kind: k, run: true, t: 1.7, a };
    if (k === 'summon') { sfx('scream', e); for (let i = 0; i < 3; i++) call(e, D.minion, i * 2.1); }
    if (k === 'blink') { // หายตัวไปโผล่อีกฝั่งของเรา
      burst(e.x, e.y - 90, 30, '#6d0212', 260, 12); const b = rand(6.28); Object.assign(e, clip(p.x, p.y, p.x + Math.cos(b) * 300, p.y + Math.sin(b) * 240, 60)); e.born = 0; bound(e, 60); burst(e.x, e.y - 90, 30, '#6d0212', 260, 12); sfx('scream', e); e.timer = 0.35;
    }
    return [0, 0];
  }
  if ((e.timer -= dt) <= 0) {
    const list = D.moves[e.phase - 1], k = list[(e.n = (e.n || 0) + 1) % list.length], z = { dmg: D.dmg, color: D.color };
    if (k === 'summon' && G.enemies.filter(o => o.minion).length > 3) return [0, 0];
    e.act = { kind: k, t: 0.65, a }; sfx('growl', e, 0.8);
    if (k === 'line' || k === 'line3') { cast(0.85); for (const o of k === 'line' ? [0] : [-0.45, 0, 0.45]) warn(e, 0.8, { x: e.x, y: e.y - 20, a: a + o, len: 640, w: 62, arm: e.type === 'maenak', ...z }); }
    if (k === 'charge') { cast(0.75); warn(e, 0.75, { x: e.x, y: e.y, a, len: 460, w: e.r * 2 }); }
    if (k === 'whip') { cast(0.9); warn(e, 0.85, { x: e.x, y: e.y, r: 250, ...z }); }
    if (k === 'rain') { cast(0.9); for (let i = 0; i < (rage ? 9 : 6); i++) { const b = rand(6.28), q = i ? rand(70, 330) : 0; G.zones.push({ x: p.x + Math.cos(b) * q, y: p.y + Math.sin(b) * q, r: 72, time: 0.95 + i * 0.1, max: 0.95 + i * 0.1, ...z }); } }
    if (k === 'spiral' || k === 'ring') warn(e, 0.6, { x: e.x, y: e.y, r: 110 });
    return [0, 0];
  }
  const s = D.speed * (rage ? 1.35 : 1), go = d > 230 ? 1 : 0.2;
  return [Math.cos(a) * s * go, Math.sin(a) * s * go];
}
// เดินวนรักษาระยะจากเป้าหมาย
function orbit(e, a, d, near, far, side) {
  const sp = e.def.speed, k = d > far ? 1 : d < near ? -0.8 : 0, o = k ? 0.3 : side;
  const q = (e.seed > 50 ? 1 : -1) * o;
  return [(Math.cos(a) * k - Math.sin(a) * q) * sp, (Math.sin(a) * k + Math.cos(a) * q) * sp];
}
function think(e, dt, p, d, a) {
  const sp = e.def.speed;
  if (e.def.moves) return boss(e, dt, p, d, a);
  if (e.def.hunter) return hunter(e, dt, p, d, a);
  switch (e.type) {
    case 'pob': {
      if (e.act) {
        e.act.t -= dt;
        if (e.act.go) { if (e.act.t <= 0) { e.act = null; e.timer = rand(1.4, 2.4); } return [Math.cos(e.dir) * 430, Math.sin(e.dir) * 430]; }
        if (e.act.t <= 0) { e.act = { t: 0.42, go: true }; e.dir = a; sfx('zombie', e); }
        return [0, 0];
      }
      if ((e.timer -= dt) <= 0 && d < 280) e.act = { t: 0.4 };
      return [Math.cos(a) * sp, Math.sin(a) * sp];
    }
    case 'dancer': {
      if ((e.timer -= dt) <= 0 && d < 500) { e.timer = rand(2.4, 3.6); sfx('throw', e); for (let i = -1; i <= 1; i++) foeShot(e.x, e.y - 14, a + i * 0.24, 215, e.def.shot, { color: '#ff6fa5' }); }
      return orbit(e, a, d, 190, 300, 1);
    }
    case 'nurse': {
      if (e.act) { if ((e.act.t -= dt) <= 0) { e.act = null; e.timer = rand(2.2, 3.2); sfx('throw', e); foeShot(e.x, e.y - 8, Math.atan2(p.y - 4 - e.y, p.x - e.x), 330, e.def.shot, { color: '#b9e86a', slow: true, needle: true }); } return [0, 0]; }
      if ((e.timer -= dt) <= 0 && d < 460) e.act = { t: 0.45 };
      return d > 120 && d < 260 ? orbit(e, a, d, 0, 999, 0.8) : [Math.cos(a) * sp, Math.sin(a) * sp];
    }
    case 'crawler': { const z = d > 80 ? Math.sin(e.t * 7 + e.seed) * 0.6 : 0; return [Math.cos(a + z) * sp, Math.sin(a + z) * sp]; }
    case 'clown': {
      if ((e.timer -= dt) <= 0 && d < 440) {
        e.timer = rand(2.6, 3.8); sfx('laugh', e); const { x, y } = clip(e.x, e.y, p.x + rand(-40, 40), p.y + rand(-40, 40));
        lob('bomb', e.x, e.y, x, y, 1.05, { foe: true, r: 88, dmg: e.def.shot }); G.zones.push({ x, y, r: 88, time: 1.05, max: 1.05 });
      }
      return orbit(e, a, d, 170, 300, 0.5);
    }
    case 'doll': { // ขยับเฉพาะตอนไม่โดนไฟฉายส่อง
      const b = a + Math.PI - G.player.angle, seen = d < 560 && Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) < 0.42;
      if (e.froze && !seen) sfx('wood', e, 0.5); e.froze = seen;
      return seen ? [0, 0] : [Math.cos(a) * sp, Math.sin(a) * sp];
    }
    case 'prai': {
      if (e.act) { // กำลังจะโผล่
        if ((e.act.t -= dt) <= 0) { e.act = null; e.under = false; e.timer = rand(3.5, 5); sfx('step_water', e, 3); sfx('scream', e); burst(e.x, e.y, 24, '#a01226', 260, 8); if (d < 74) hurtPlayer(e.def.dmg); }
        return [0, 0];
      }
      e.timer -= dt;
      if (!e.under) { if (e.timer <= 0 && d > 60) { e.under = true; e.timer = 5; burst(e.x, e.y, 14, '#7c1020', 150, 7); sfx('step_water', e, 2); } return [Math.cos(a) * sp, Math.sin(a) * sp]; }
      if (d < 30 || e.timer <= 0) { e.act = { t: 0.95 }; warn(e, 0.95, { x: e.x, y: e.y, r: 74 }); return [0, 0]; }
      return [Math.cos(a) * sp * 2.5, Math.sin(a) * sp * 2.5];
    }
    case 'krahang': {
      if (e.act) {
        e.act.t -= dt;
        if (e.act.go) { if (e.act.t <= 0) { e.act = null; e.timer = rand(1.8, 3); } return [Math.cos(e.dir) * 640, Math.sin(e.dir) * 640]; }
        if (e.act.t <= 0) { e.act = { t: 0.72, go: true }; sfx('dash', e); }
        return [0, 0];
      }
      if ((e.timer -= dt) <= 0 && d < 430) { e.act = { t: 0.6 }; e.dir = a; warn(e, 0.6, { x: e.x, y: e.y, a, len: 440, w: 50 }); sfx('growl', e, 0.7); return [0, 0]; }
      return orbit(e, a, d, 240, 340, 0.9);
    }
    case 'phitakhon': return phitakhon(e, dt, p, d, a);
    case 'king': return king(e, dt, p, d, a);
    case 'kuman': { const z = d > 90 ? Math.sin(e.t * 5) * 0.9 : 0; return [Math.cos(a + z) * sp, Math.sin(a + z) * sp]; }
    case 'krasue': {
      if (e.act) {
        if ((e.act.t -= dt) <= 0) { foeShot(e.x, e.y - 10, Math.atan2(p.y - 6 - e.y, p.x - e.x), 250, e.def.shot); sfx('spit', e); e.act = null; e.timer = rand(2, 3); }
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
          G.booms.push({ ...z, life: 0.35, max: 0.35, ring: true }); shake(10); sfx('slam', z);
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
// ลูกน้องของบอส
function call(e, type, a) { const m = spawnEnemy(type, clip(e.x, e.y, e.x + Math.cos(a) * 110, e.y + Math.sin(a) * 80, 30)); m.minion = true; m.mode = 'hunt'; m.hp = m.maxHp = Math.round(m.maxHp * 0.6); }
// เสียงดังดึงผีมา วัดตามทางเดินจริง ไม่ใช่เส้นตรงทะลุผนัง
export function noise(range) {
  if (!L.flow) return;
  for (const e of G.enemies) if (e.mode === 'idle' || e.mode === 'home') { const s = L.flow[Math.floor(e.y / T) * L.w + Math.floor(e.x / T)]; if (s >= 0 && s * T < range) alert(e); }
}
export function alert(e) {
  if (e.mode === 'hunt' || e.mode === 'sleep') return;
  e.mode = 'hunt'; e.lost = 0; e.way = null; e.timer = Math.max(e.timer, 0.5); floatText(e.x, e.y - e.def.h - 14, '!', '#ff4a5e', 34); if (e.def.voice !== 'ash' && e.def.voice !== 'wood') sfx(e.def.voice || 'zombie', e, 0.8);
  // ผีห้องเดียวกันตื่นตามกันทั้งห้อง
  const m = roomAt(e.x, e.y); if (m >= 0 && L.rooms[m].type !== 'corridor') for (const o of G.enemies) if ((o.mode === 'idle' || o.mode === 'home') && roomAt(o.x, o.y) === m) alert(o);
}
function sense(e, dt, P, p) {
  if ((e.senseT -= dt) > 0) return; e.senseT = 0.12;
  if (e.mode === 'sleep') { e.see = false; return; }
  const d = dist(e, p); e.see = d < (e.mode === 'hunt' ? 820 : 430) && los(e, p) && (e.mode === 'hunt' || P.hide <= 0);
  if (e.see) { alert(e); e.lost = 0; }
  else if (e.mode === 'hunt' && !G.wave && !e.def.boss && !e.def.hunter && !e.minion && (e.lost += 0.12) > 7) { e.mode = e.home ? 'home' : 'idle'; e.way = null; if (e.home) e.homeF = field(e.home.x, e.home.y); }
  if (e.mode === 'home' && dist(e, e.home) < 60) e.mode = 'idle';
}
// เดินตอนมองไม่เห็นผู้เล่น: ตามทาง, กลับห้อง, หรือเดินวนเฉื่อย ๆ
function roam(e, dt, P) {
  const run = Math.min(e.def.speed, e.type === 'jiangshi' ? 135 : 180);
  let to = null, sp = run;
  if (e.mode === 'hunt' || e.mode === 'home') {
    if (e.mode === 'hunt' && P.hide > 0) return [0, 0];
    if ((e.wayT = (e.wayT || 0) - dt) <= 0 || !e.way) { e.wayT = 0.16; e.way = wayTo(e, e.mode === 'hunt' ? L.flow : e.homeF); }
    to = e.way; if (e.mode === 'home') sp *= 0.6;
  } else if (e.home) {
    sp *= 0.32; if ((e.idleT = (e.idleT ?? rand(3)) - dt) <= 0) { e.idleT = rand(2, 6); const q = { x: e.home.x + rand(-170, 170), y: e.home.y + rand(-120, 120) }; e.way = rand() < 0.6 && roomy(q.x, q.y, 30) && los(e, q) ? q : null; }
    to = e.way;
  }
  if (!to) return [0, 0];
  const dx = to.x - e.x, dy = to.y - e.y, d = Math.hypot(dx, dy);
  if (d < 10) { if (e.mode === 'idle') e.way = null; else e.wayT = 0; return [0, 0]; }
  return [dx / d * sp, dy / d * sp];
}
export function updateEnemies(dt) {
  const P = G.player, p = P.hide > 0 && P.decoy ? P.decoy : P; // ล่องหน: ผีไล่จุดที่เห็นเราครั้งสุดท้าย
  if (G.freeze > 0) { G.enemies = G.enemies.filter(e => !e.dead); for (const e of G.enemies) e.flash = Math.max(0, e.flash - dt); return; }
  for (const e of [...G.enemies]) {
    if (e.dead) continue;
    e.t += dt; e.born += dt; e.flash = Math.max(0, e.flash - dt); e.atk -= dt; e.root = Math.max(0, (e.root || 0) - dt);
    if (e.burn > 0) { // ไฟลาม
      e.burn -= dt; if (rand() < 0.35) G.parts.push({ x: e.x + rand(-1, 1) * e.r, y: e.y - rand(0.1, 0.9) * e.def.h, vx: rand(-20, 20), vy: -rand(50, 120), life: 0.45, max: 0.45, color: rand() < 0.5 ? '#ff7a1f' : '#ffc53d', size: rand(4, 8) });
      if ((e.burnT = (e.burnT || 0) - dt) <= 0) { e.burnT = 0.3; hurtEnemy(e, 5 + e.maxHp * (e.def.boss ? 0 : e.def.hunter ? 0.006 : 0.03)); if (e.dead) continue; }
    }
    const d = dist(e, p), a = Math.atan2(p.y - e.y, p.x - e.x); sense(e, dt, P, p);
    let [vx, vy] = e.root > 0 || e.mode === 'sleep' ? [0, 0] : e.see || e.act || e.hop > 0 || e.def.boss ? think(e, dt, p, d, a) : roam(e, dt, P);
    const kn = Math.hypot(e.kx, e.ky); if (kn > 1500) { e.kx *= 1500 / kn; e.ky *= 1500 / kn; }
    if (e.type === 'king' || e.def.floats) e.bump = null;
    if (e.bump) { // เดินชนของ ให้เลี้ยวอ้อม
      const v = Math.hypot(vx, vy), s = e.bump.x * vx + e.bump.y * vy >= 0 ? 1 : -1;
      vx = vx * 0.4 + e.bump.x * s * v; vy = vy * 0.4 + e.bump.y * s * v; e.bump = null;
    }
    e.x += (vx * FOE_SPEED + e.kx) * dt; e.y += (vy * FOE_SPEED + e.ky) * dt;
    const f = Math.exp(-7 * dt); e.kx *= f; e.ky *= f;
    if (e.see || e.def.boss) { if (Math.abs(p.x - e.x) > 6) e.face = p.x > e.x ? 1 : -1; } else if (Math.abs(vx) > 5) e.face = vx > 0 ? 1 : -1;
    e.moving = Math.abs(vx) + Math.abs(vy) > 5;
    for (const o of G.enemies) if (o !== e && !o.dead) {
      const dx = e.x - o.x, dy = e.y - o.y, m = (e.r + o.r) * 0.85, q = dx * dx + dy * dy;
      if (q < m * m && q > 0.01) {
        const l = Math.sqrt(q), k = (m - l) / l * 0.5 * (e.def.boss || e.def.hunter ? 0.05 : o.def.boss ? 1 : 0.4);
        e.x += dx * k; e.y += dy * k;
      }
    }
    // ถ้าติดซอกจนแทบไม่ขยับ 1 วินาที ให้ทะลุสิ่งกีดขวางชั่วคราว (เป็นผีนี่นา)
    e.slip = Math.max(0, (e.slip || 0) - dt);
    if (!e.moving || e.under) e.stuckT = Math.max(0, (e.stuckT || 0) - dt * 0.2);
    else if ((e.stuckT = (e.stuckT || 0) + dt) > 1) {
      if (e.mark && dist(e, e.mark) < 18 && d > e.r + 40) e.slip = 1.6;
      e.mark = { x: e.x, y: e.y }; e.stuckT = 0;
    }
    collide(e, Math.min(e.r, 30), e.def.floats || e.slip || e.under);
    e.vis = Math.max(0, Math.min(1, e.vis + (spotted(P, e) ? dt * 7 : -dt * 7)));
    // เปรตตีด้วยวงกระแทก ไม่ได้ทำดาเมจจากการสัมผัส
    if (e.type !== 'pret' && !e.def.hunter && !e.under && e.atk <= 0 && P.hide <= 0 && dist(e, P) < e.r + P.r && los(e, P)) {
      e.atk = 0.8; const was = P.hp; hurtPlayer(e.def.dmg * (e.elite ? 1.3 : 1));
      if (e.type === 'pob' && P.hp < was) e.hp = Math.min(e.maxHp, e.hp + 25);
    }
  }
  G.enemies = G.enemies.filter(e => !e.dead);
  for (const z of G.zones) if ((z.time -= dt) <= 0 && z.dmg) strike(z);
  G.zones = G.zones.filter(z => z.time > 0);
}
// ผู้เล่นมองเห็นผีตัวนี้ไหม (นับถ้าเห็นขอบตัวด้วย)
function spotted(p, e) {
  const d = dist(p, e); if (d > 1000) return false; if (d < 60 || los(p, e)) return true;
  const nx = -(e.y - p.y) / d * e.r * 0.8, ny = (e.x - p.x) / d * e.r * 0.8;
  return los(p, { x: e.x + nx, y: e.y + ny }) || los(p, { x: e.x - nx, y: e.y - ny });
}

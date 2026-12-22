import { tr } from './i18n.js';
import { ENEMIES, MAPS, waveCount, bossFor, COMBO, MAX_ALIVE, FINAL_WAVE } from './config.js';
import { G, rand, burst, bleed, gibs, stain, lens, floatText, banner, dist, shake } from './state.js';
import { spawnEnemy } from './enemies.js';
import { refillAmmo } from './player.js';
import { save } from './save.js';
import { sfx } from './audio.js';
import { resetGimmick } from './gimmick.js';

export function startWave(n) {
  G.dry = n > 1; // เลือดเก่าจางลงบางส่วนทุก wave
  G.wave = n; G.left = waveCount(n); G.spawnT = 1.6; G.clearT = 0; G.bossPending = bossFor(n, G.map); resetGimmick(); G.boss = null;
  const fresh = Object.entries(MAPS[G.map].roster).filter(([, r]) => r[0] === n && n > 1).map(([k]) => tr(ENEMIES[k].name));
  banner(`WAVE ${n}`, G.bossPending ? tr(['บอส: ', 'Boss: ']) + tr(ENEMIES[G.bossPending[0]].name) : fresh.length ? tr(['ผีใหม่: ', 'New: ']) + fresh.join(', ') : tr(['ลุย!', 'Go!']));
  sfx('drum'); if (G.bossPending) sfx('roar', null, 0.6, 0.8);
}
function pick() {
  const list = Object.entries(MAPS[G.map].roster).filter(([, r]) => r[0] <= G.wave);
  let r = rand(list.reduce((s, [, e]) => s + e[1], 0));
  for (const [k, e] of list) if ((r -= e[1]) <= 0) return k;
  return 'ghost';
}
export function updateWave(dt) {
  if ((G.boltT = (G.boltT ?? 9) - dt) <= 0) { G.boltT = rand(14, 28); G.bolt = 0.7; sfx('thunder'); }
  // คอมโบไม่ขาดช่วงที่ไม่มีผีให้ยิง จะได้ต่อข้าม wave ได้
  if (G.enemies.length && (G.comboT -= dt) <= 0) G.combo = 0;
  if ((G.spawnT -= dt) <= 0) {
    if (G.bossPending) { G.boss = spawnEnemy(G.bossPending[0], null, G.bossPending[1]); G.bossPending = null; G.spawnT = 3; sfx('roar', G.boss); }
    else if (G.left > 0 && G.enemies.length < MAX_ALIVE) {
      const type = pick(), n = Math.min(G.left, MAX_ALIVE - G.enemies.length, ENEMIES[type].pack || 1);
      const e = spawnEnemy(type); G.left--;
      for (let i = 1; i < n; i++) { spawnEnemy(type, { x: e.x + i * 30, y: e.y + 10 }); G.left--; }
      G.spawnT = (G.boss && !G.boss.dead ? 2.8 : Math.max(0.22, 1.05 - G.wave * 0.07)) * rand(0.6, 1.3);
    }
  }
  if (!G.left && !G.bossPending && !G.enemies.length) {
    if (!G.clearT) { banner(tr(['เคลียร์!', 'CLEARED!']), ''); sfx('slam'); G.foeShots = []; }
    G.clearT += dt;
    for (const i of G.items) i.pull = true; // ดูดของที่เหลือให้หมด
    if (G.clearT > 1.8) {
      G.player.coins += 30 + 10 * G.wave; G.earned += 30 + 10 * G.wave;
      return G.wave === FINAL_WAVE && !G.endless ? 'win' : 'shop';
    }
  }
}
function gore(e) {
  const d = e.def;
  if (d.voice !== 'ash' && d.voice !== 'wood') sfx(d.boss ? 'roar' : d.voice || 'zombie', e, 1, d.boss ? 0.8 : 1);
  if (d.wood) { burst(e.x, e.y - 45, 26, '#a8835a', 260, 7); burst(e.x, e.y - 45, 12, '#5a1020', 200, 9); sfx('wood', e); return; } // ตุ๊กตาไม้แตกเป็นเศษ
  if (e.type === 'clown') { G.zones.push({ x: e.x, y: e.y, r: 95, time: 0.55, max: 0.55, dmg: d.shot, all: true }); }
  // กุมารสลายเป็นเถ้าดำ ไม่มีเลือดและชิ้นส่วน
  if (e.type === 'kuman') { burst(e.x, e.y - 28, 16, '#1d1522', 170, 11); burst(e.x, e.y - 28, 6, '#ffd35c', 110, 4); sfx('candle', e); return; }
  const k = d.boss ? 2.2 : d.h > 150 ? 1.5 : 1;
  bleed(e.x, e.y, d.h * 0.5, d.boss ? 130 : 26 * k, e.kx * 0.8, e.ky * 0.7, k);
  gibs(e, k);
  stain(e.x, e.y, d.r * 1.9);
  for (let i = 0; i < 4 * k; i++) stain(e.x + rand(-1, 1) * d.r * 2.2, e.y + rand(-1, 1) * d.r * 1.5, d.r * rand(0.4, 1));
  sfx('gore', e);
}
export function onKill(e) {
  const p = G.player, d = e.def;
  G.kills++; save.seen[e.type] = (save.seen[e.type] || 0) + 1; G.combo++; G.comboT = COMBO.window; G.bestCombo = Math.max(G.bestCombo, G.combo);
  const mult = Math.min(COMBO.maxMult, 1 + Math.floor(G.combo / COMBO.step));
  G.score += d.score * mult;
  if (G.combo % COMBO.special === 0) { p.six7 = COMBO.specialTime; banner('SIX SEVEN!', tr(['ยิงแรง 2 เท่า', 'Double damage']), 2); sfx('laugh'); sfx('slam'); shake(12); }
  gore(e);
  if (dist(e, p) < 120 || d.boss) lens(d.boss ? 6 : 1, 0.16);
  if (d.boss) sfx('boom', e);
  const drop = (kind, value) => { const a = rand(6.28), s = d.boss ? rand(90, 260) : rand(20, 70); G.items.push({ kind, value, x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0 }); };
  const coins = d.boss ? 12 : d.coin > 6 ? 3 : 1;
  for (let i = 0; i < coins; i++) drop('coin', Math.round(d.coin / coins));
  if (d.boss) {
    drop('heart', 40); drop('ammo', 1); shake(18);
    if (G.wave % 10 === 0) { G.left = 0; for (const o of [...G.enemies]) if (!o.dead) { o.dead = true; gore(o); } }
    return;
  }
  const r = rand();
  if (r < 0.035) drop('heart', 20); else if (r < 0.09 && Object.keys(p.ammo).length > 1) drop('ammo', 0.3); else if (r < 0.11) drop('rapid', 8);
}
export function updateItems(dt) {
  const p = G.player;
  for (const i of G.items) {
    i.t += dt; i.vx *= 0.9; i.vy *= 0.9; i.x += i.vx * dt; i.y += i.vy * dt;
    const d = dist(i, p);
    if (i.pull || (d < 110 && i.t > 0.3)) { const s = i.pull ? 1100 : 460; const k = Math.min(1, s * dt / (d || 1)); i.x += (p.x - i.x) * k; i.y += (p.y - i.y) * k; }
    if (d < 30 && i.t > 0.2) {
      i.dead = true;
      if (i.kind === 'coin') { p.coins += i.value; G.earned += i.value; sfx('coin'); }
      if (i.kind === 'heart') { p.hp = Math.min(p.maxHp, p.hp + i.value); sfx('heal'); floatText(p.x, p.y - 100, '+' + i.value, '#7dff8a', 20); }
      if (i.kind === 'ammo') { refillAmmo(p, i.value); sfx('reload'); floatText(p.x, p.y - 100, tr(['+กระสุน', '+Ammo']), '#c5e07a', 18); }
      if (i.kind === 'rapid') { p.rapid = i.value; sfx('heal'); floatText(p.x, p.y - 100, tr(['ยิงรัว!', 'Rapid fire!']), '#ffe14d', 22); }
    } else if (i.t > 25 && !i.pull) i.dead = true;
  }
  G.items = G.items.filter(i => !i.dead);
}

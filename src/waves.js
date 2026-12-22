import { ENEMIES, waveCount, bossFor, COMBO, MAX_ALIVE, FINAL_WAVE } from './config.js';
import { G, rand, burst, floatText, banner, dist, shake } from './state.js';
import { spawnEnemy } from './enemies.js';
import { refillAmmo } from './player.js';
import { sfx } from './audio.js';

export function startWave(n) {
  G.wave = n; G.left = waveCount(n); G.spawnT = 1.6; G.clearT = 0; G.bossPending = bossFor(n); G.boss = null;
  const fresh = Object.values(ENEMIES).filter(e => e.from === n && n > 1).map(e => e.name);
  banner(`WAVE ${n}`, G.bossPending ? 'บอส: ' + ENEMIES[G.bossPending].name : fresh.length ? 'ผีใหม่: ' + fresh.join(', ') : 'ลุย!');
  sfx('wave');
}
function pick() {
  const list = Object.entries(ENEMIES).filter(([, e]) => e.from <= G.wave);
  let r = rand(list.reduce((s, [, e]) => s + e.weight, 0));
  for (const [k, e] of list) if ((r -= e.weight) <= 0) return k;
  return 'ghost';
}
export function updateWave(dt) {
  // คอมโบไม่ขาดช่วงที่ไม่มีผีให้ยิง จะได้ต่อข้าม wave ได้
  if (G.enemies.length && (G.comboT -= dt) <= 0) G.combo = 0;
  if ((G.spawnT -= dt) <= 0) {
    if (G.bossPending) { G.boss = spawnEnemy(G.bossPending); G.bossPending = null; G.spawnT = 3; sfx('warn'); }
    else if (G.left > 0 && G.enemies.length < MAX_ALIVE) {
      const type = pick(), n = Math.min(G.left, MAX_ALIVE - G.enemies.length, type === 'kuman' ? 3 : 1);
      const e = spawnEnemy(type); G.left--;
      for (let i = 1; i < n; i++) { spawnEnemy(type, { x: e.x + i * 30, y: e.y + 10 }); G.left--; }
      G.spawnT = (G.boss && !G.boss.dead ? 2.8 : Math.max(0.22, 1.05 - G.wave * 0.07)) * rand(0.6, 1.3);
    }
  }
  if (!G.left && !G.bossPending && !G.enemies.length) {
    if (!G.clearT) { banner('เคลียร์!', ''); sfx('win'); G.foeShots = []; }
    G.clearT += dt;
    for (const i of G.items) i.pull = true; // ดูดของที่เหลือให้หมด
    if (G.clearT > 1.8) {
      G.player.coins += 30 + 10 * G.wave;
      return G.wave === FINAL_WAVE && !G.endless ? 'win' : 'shop';
    }
  }
}
export function onKill(e) {
  const p = G.player, d = e.def;
  G.kills++; G.combo++; G.comboT = COMBO.window; G.bestCombo = Math.max(G.bestCombo, G.combo);
  const mult = Math.min(COMBO.maxMult, 1 + Math.floor(G.combo / COMBO.step));
  G.score += d.score * mult;
  if (G.combo % COMBO.special === 0) { p.six7 = COMBO.specialTime; banner('SIX SEVEN!', 'ยิงแรง 2 เท่า', 2); sfx('six7'); shake(12); }
  burst(e.x, e.y - d.h / 2, d.boss ? 80 : 14, '#d9f3ff', d.boss ? 420 : 200, d.boss ? 13 : 7);
  sfx(d.boss ? 'boom' : 'die');
  const drop = (kind, value) => { const a = rand(6.28), s = d.boss ? rand(90, 260) : rand(20, 70); G.items.push({ kind, value, x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0 }); };
  const coins = d.boss ? 12 : d.coin > 6 ? 3 : 1;
  for (let i = 0; i < coins; i++) drop('coin', Math.round(d.coin / coins));
  if (d.boss) {
    drop('heart', 40); drop('ammo', 1); shake(18);
    if (e.type === 'king') { G.left = 0; for (const o of [...G.enemies]) if (!o.dead) { o.dead = true; burst(o.x, o.y - 40, 10, '#d9f3ff'); } }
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
      if (i.kind === 'coin') { p.coins += i.value; sfx('coin'); }
      if (i.kind === 'heart') { p.hp = Math.min(p.maxHp, p.hp + i.value); sfx('heal'); floatText(p.x, p.y - 100, '+' + i.value, '#7dff8a', 20); }
      if (i.kind === 'ammo') { refillAmmo(p, i.value); sfx('reload'); floatText(p.x, p.y - 100, '+กระสุน', '#c5e07a', 18); }
      if (i.kind === 'rapid') { p.rapid = i.value; sfx('heal'); floatText(p.x, p.y - 100, 'ยิงรัว!', '#ffe14d', 22); }
    } else if (i.t > 25 && !i.pull) i.dead = true;
  }
  G.items = G.items.filter(i => !i.dead);
}

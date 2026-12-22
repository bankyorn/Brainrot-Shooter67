// ลูกเล่นประจำแมป: เทียนดับ ไฟดับ รถไฟผี
import { MAP } from './config.js';
import { tr } from './i18n.js';
import { G, rand, burst, banner, shake } from './state.js';
import { props, TRACK } from './world.js';
import { hurtPlayer } from './player.js';
import { hurtEnemy } from './projectiles.js';
import { sfx } from './audio.js';

export const CAR = 150, CARS = 6;
export function resetGimmick() {
  for (const p of props) p.lit = true; // เทียนติดเองใหม่ทุก wave
  G.black = 0; G.train = null; G.gimT = rand(12, 18);
}
export function snuff(s) {
  if (G.map !== 'graveyard') return;
  for (const p of props) if (p.kind === 'candles' && p.lit && Math.abs(s.x - p.x) < 42 && s.y - s.z < p.y && s.y - s.z > p.y - 62) {
    p.lit = false; sfx('candle', p); burst(p.x, p.y - 40, 12, '#777088', 50, 7);
  }
}
export function updateGimmick(dt) {
  if (G.map === 'hospital') {
    G.black = Math.max(0, G.black - dt);
    if ((G.gimT -= dt) <= 0) { G.gimT = rand(17, 26); G.black = 5.5; sfx('switch'); banner(tr(['ไฟดับ', 'LIGHTS OUT']), '', 1.1); }
  }
  if (G.map === 'carnival') {
    const t = G.train;
    if (!t && (G.gimT -= dt) <= 0) {
      const dir = rand() < 0.5 ? 1 : -1;
      G.train = { dir, wait: 2.4, x: dir > 0 ? -60 : MAP.w + 60, hit: new Set() }; sfx('train');
      G.zones.push({ x: 0, y: TRACK, a: 0, len: MAP.w, w: 96, time: 2.4, max: 2.4 });
    }
    if (!t) return;
    if ((t.wait -= dt) > 0) return;
    t.x += t.dir * 980 * dt;
    const tail = t.x - t.dir * CAR * CARS, lo = Math.min(t.x, tail), hi = Math.max(t.x, tail), p = G.player;
    if (hi > G.cam.x && lo < G.cam.x + G.cam.w) shake(4);
    const on = o => o.x > lo && o.x < hi && Math.abs(o.y - TRACK) < 50;
    if (on(p) && !t.hit.has(p)) { t.hit.add(p); hurtPlayer(35); }
    for (const e of [...G.enemies]) if (!t.hit.has(e) && on(e)) { t.hit.add(e); hurtEnemy(e, e.def.boss ? 90 : 400, t.dir * 700, rand(-300, 300)); }
    if (lo > MAP.w + 100 || hi < -100) { G.train = null; G.gimT = rand(16, 26); }
  }
}

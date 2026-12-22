import { G, burst, floatText, shake, dist, rand } from './state.js';
import { blocked, outside } from './world.js';
import { hurtPlayer } from './player.js';
import { onKill } from './waves.js';
import { sfx } from './audio.js';

export function hurtEnemy(e, dmg, kx = 0, ky = 0) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = 0.09;
  const k = e.def.boss ? 0.06 : e.def.h > 150 ? 0.3 : 1;
  e.kx += kx * k; e.ky += ky * k;
  floatText(e.x, e.y - e.def.h * 0.8, Math.round(dmg), dmg >= 60 ? '#ffb02e' : '#fff', dmg >= 60 ? 22 : 15);
  sfx('hit');
  if (e.hp <= 0) { e.dead = true; onKill(e); }
}
export function explode(x, y, r, dmg) {
  G.booms.push({ x, y, r, life: 0.4, max: 0.4 });
  burst(x, y - 15, 22, '#ff9a3c', 330, 9); burst(x, y - 15, 10, '#5b5560', 160, 12);
  shake(10); sfx('boom');
  for (const e of [...G.enemies]) {
    const d = dist(e, { x, y });
    if (d < r + e.r) hurtEnemy(e, dmg * (d < r * 0.5 ? 1 : 0.65), (e.x - x) / (d || 1) * 320, (e.y - y) / (d || 1) * 320);
  }
}
// ชนกับ "ตัวภาพ" ของผี: ยิงโดนส่วนไหนของตัวก็นับ
const hits = (s, e) => {
  const y = s.y - s.z;
  return Math.abs(s.x - e.x) < e.r + 4 && y < e.y + 6 && y > e.y - e.def.h;
};
export function foeShot(x, y, a, speed, dmg, o = {}) {
  G.foeShots.push({ x, y, z: 34, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg, life: 6, r: 9, color: '#ff8b3d', ...o });
}
export function updateShots(dt) {
  for (const s of G.shots) {
    s.life -= dt;
    // แบ่งก้าวย่อย กระสุนเร็วจะไม่ทะลุผีตัวเล็ก
    for (let i = 0; i < 2 && !s.dead; i++) {
      s.x += s.vx * dt / 2; s.y += s.vy * dt / 2;
      const hit = G.enemies.find(e => !e.dead && hits(s, e));
      if (!hit && !blocked(s.x, s.y) && !outside(s) && s.life > 0) continue;
      s.dead = true;
      if (s.blast) explode(s.x, hit ? hit.y : s.y, s.blast, s.dmg);
      else if (hit) { hurtEnemy(hit, s.dmg, Math.cos(s.a) * s.knock, Math.sin(s.a) * s.knock); burst(s.x, s.y - s.z, 3, '#cfeaff', 120, 4); }
      else if (s.life > 0) burst(s.x, s.y - s.z, 3, '#c9a26b', 100, 3);
    }
  }
  G.shots = G.shots.filter(s => !s.dead);
  const p = G.player;
  for (const s of G.foeShots) {
    s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.life <= 0 || outside(s) || (!s.ghost && blocked(s.x, s.y))) s.dead = true;
    else if (Math.abs(s.x - p.x) < 14 + s.r && s.y - s.z < p.y && s.y - s.z > p.y - p.hero.h * 0.85) {
      if (p.dash > 0 || p.rush > 0) continue;
      s.dead = true; hurtPlayer(s.dmg);
    }
  }
  G.foeShots = G.foeShots.filter(s => !s.dead);
}
export function updateFx(dt) {
  for (const q of G.parts) { q.life -= dt; q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.g) { q.vx *= 0.94; q.vy *= 0.94; } }
  G.parts = G.parts.filter(q => q.life > 0);
  for (const t of G.texts) { t.life -= dt; t.y -= 50 * dt; }
  G.texts = G.texts.filter(t => t.life > 0);
  for (const b of G.booms) b.life -= dt;
  G.booms = G.booms.filter(b => b.life > 0);
  G.shake = Math.max(0, G.shake - 38 * dt);
  if (G.banner && (G.banner.time -= dt) <= 0) G.banner = null;
}

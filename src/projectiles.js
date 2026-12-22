import { G, burst, bleed, stain, floatText, shake, dist, rand } from './state.js';
import { snuff } from './gimmick.js';
import { blocked, outside } from './world.js';
import { hurtPlayer } from './player.js';
import { onKill } from './waves.js';
import { sfx } from './audio.js';

export function hurtEnemy(e, dmg, kx = 0, ky = 0) {
  if (e.dead || e.under) return;
  e.hp -= dmg; e.flash = 0.09;
  const k = e.def.boss ? 0.06 : e.def.h > 150 ? 0.3 : 1;
  e.kx += kx * k; e.ky += ky * k;
  if (dmg >= 6) floatText(e.x, e.y - e.def.h * 0.8, Math.round(dmg), dmg >= 60 ? '#ffb02e' : '#fff', dmg >= 60 ? 22 : 15);
  if (e.type === 'kuman') burst(e.x, e.y - 30, 3, '#2a2030', 90, 6);
  else if (e.def.wood) burst(e.x, e.y - e.def.h / 2, 5, '#a8835a', 170, 5);
  else bleed(e.x, e.y, e.def.h * rand(0.35, 0.65), Math.min(12, 3 + dmg / 7), kx * 1.6, ky * 1.2);
  sfx(e.def.wood ? 'wood' : 'hit', e);
  if (e.hp <= 0) { e.dead = true; onKill(e); }
}
export function explode(x, y, r, dmg) {
  G.booms.push({ x, y, r, life: 0.4, max: 0.4 });
  burst(x, y - 15, 22, '#ff9a3c', 330, 9); burst(x, y - 15, 10, '#2b2329', 160, 12);
  shake(10); sfx('boom', { x, y });
  for (const e of [...G.enemies]) {
    const d = dist(e, { x, y });
    if (d < r + e.r) hurtEnemy(e, dmg * (d < r * 0.5 ? 1 : 0.65), (e.x - x) / (d || 1) * 320, (e.y - y) / (d || 1) * 320);
  }
}
// จังหวะที่วงเตือนระเบิดจริง: โดนเรา และโดนผีด้วยถ้า z.all
export function strike(z) {
  const inside = (o, r) => {
    if (!z.len) return dist(z, o) < z.r + r * 0.5;
    const dx = o.x - z.x, dy = o.y - z.y, u = dx * Math.cos(z.a) + dy * Math.sin(z.a), v = -dx * Math.sin(z.a) + dy * Math.cos(z.a);
    return u > -r && u < z.len + r && Math.abs(v) < z.w / 2 + r * 0.5;
  };
  if (z.len) { G.booms.push({ x: z.x, y: z.y, a: z.a, len: z.len, w: z.w, life: 0.25, max: 0.25, slash: true, color: z.color }); sfx('dash', z); sfx('slam', z, 0.5); shake(6); }
  else { G.booms.push({ x: z.x, y: z.y, r: z.r, life: 0.4, max: 0.4 }); burst(z.x, z.y - 12, 16, z.color || '#ff9a3c', 260, 8); sfx('boom', z, 0.7); shake(6); }
  if (inside(G.player, G.player.r)) hurtPlayer(z.dmg);
  if (z.all) for (const e of [...G.enemies]) if (!e.def.boss && inside(e, e.r)) hurtEnemy(e, 70, (e.x - z.x) * 3, (e.y - z.y) * 3);
}
// ของที่ลอยโค้งแล้วตกลงพื้น: ครก กล้วย ระเบิดตัวตลก
export function lob(kind, x, y, tx, ty, time, o) { G.lobs.push({ kind, x0: x, y0: y, x1: tx, y1: ty, t: 0, T: time, ...o }); }
function updateLobs(dt) {
  for (const l of G.lobs) {
    if (l.foe && G.freeze > 0) continue;
    if ((l.t += dt) < l.T) continue;
    l.dead = true;
    if (l.foe) strike({ x: l.x1, y: l.y1, r: l.r, dmg: l.dmg, all: true });
    else { explode(l.x1, l.y1, l.r, l.dmg); if (l.burn) for (const e of G.enemies) if (Math.hypot(e.x - l.x1, e.y - l.y1) < l.r + e.r) e.burn = l.burn; }
  }
  G.lobs = G.lobs.filter(l => !l.dead);
}
// ชนกับ "ตัวภาพ" ของผี: ยิงโดนส่วนไหนของตัวก็นับ
const hits = (s, e) => {
  if (e.under) return false;
  const y = s.y - s.z;
  return Math.abs(s.x - e.x) < e.r + 4 + (s.flame ? 12 : s.wide || 0) && y < e.y + 6 && y > e.y - e.def.h;
};
export function foeShot(x, y, a, speed, dmg, o = {}) {
  G.foeShots.push({ x, y, z: 34, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg, life: 6, r: 9, color: '#ff8b3d', ...o });
}
export function updateShots(dt) {
  updateLobs(dt);
  for (const s of G.shots) {
    s.life -= dt;
    if (s.boom && s.life < s.boom) { // บูมเมอแรงวกกลับ โดนซ้ำได้อีกรอบ
      if (!s.back) { s.back = true; s.seen = null; }
      const p = G.player, a = Math.atan2(p.y - s.y, p.x - s.x); s.vx = Math.cos(a) * 820; s.vy = Math.sin(a) * 820; s.a = a;
      if (dist(s, p) < 40) s.life = 0;
    }
    const wall = !s.through && blocked(s.x, s.y);
    // แบ่งก้าวย่อย กระสุนเร็วจะไม่ทะลุผีตัวเล็ก
    for (let i = 0; i < 2 && !s.dead; i++) {
      s.x += s.vx * dt / 2; s.y += s.vy * dt / 2;
      snuff(s);
      const hit = G.enemies.find(e => !e.dead && !s.seen?.has(e) && hits(s, e));
      if (hit && s.pierce) { // ทะลุตัวไปโดนตัวถัดไป
        (s.seen ??= new Set()).add(hit); hurtEnemy(hit, s.dmg, Math.cos(s.a) * s.knock, Math.sin(s.a) * s.knock);
        if (s.flame) hit.burn = 2.6;
        if (s.life > 0 && !outside(s) && !wall) continue;
      }
      if (!hit && (s.through || !blocked(s.x, s.y)) && !outside(s) && s.life > 0) continue;
      s.dead = true;
      if (s.blast) explode(s.x, hit ? hit.y : s.y, s.blast, s.dmg);
      else if (hit && !s.pierce) { hurtEnemy(hit, s.dmg, Math.cos(s.a) * s.knock, Math.sin(s.a) * s.knock); }
      else if (s.life > 0 && !s.flame) burst(s.x, s.y - s.z, 3, '#c9a26b', 100, 3);
    }
  }
  G.shots = G.shots.filter(s => !s.dead);
  const p = G.player;
  if (G.freeze > 0) return;
  for (const s of G.foeShots) {
    s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.life <= 0 || outside(s) || (!s.ghost && blocked(s.x, s.y))) s.dead = true;
    else if (Math.abs(s.x - p.x) < 14 + s.r && s.y - s.z < p.y && s.y - s.z > p.y - p.hero.h * 0.85) {
      if (p.dash > 0 || p.rush > 0) continue;
      s.dead = true; hurtPlayer(s.dmg); if (s.slow) { p.slow = 2; sfx('glass'); }
    }
  }
  G.foeShots = G.foeShots.filter(s => !s.dead);
}
export function updateFx(dt) {
  for (const q of G.parts) { q.life -= dt; q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.g) { q.vx *= 0.94; q.vy *= 0.94; } }
  for (const q of G.parts) if (q.blood && q.vy > 0 && q.y >= q.floor) { q.life = 0; stain(q.x, q.floor, q.size * rand(1.2, 2.6)); }
  G.parts = G.parts.filter(q => q.life > 0);
  for (const q of G.gibs) {
    q.life -= dt;
    if (q.rest) continue;
    q.vz -= 700 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
    if (q.z > 0) continue;
    q.z = 0; stain(q.x, q.y, rand(9, 20));
    if (q.vz < -130) { q.vz *= -0.35; q.vx *= 0.5; q.vy *= 0.5; q.vr *= 0.5; } else q.rest = true;
  }
  G.gibs = G.gibs.filter(q => q.life > 0);
  for (const l of G.lens) l.life -= dt;
  G.lens = G.lens.filter(l => l.life > 0);
  G.bolt = Math.max(0, G.bolt - dt);
  for (const t of G.texts) { t.life -= dt; t.y -= 50 * dt; }
  G.texts = G.texts.filter(t => t.life > 0);
  for (const b of G.booms) b.life -= dt;
  G.booms = G.booms.filter(b => b.life > 0);
  G.shake = Math.max(0, G.shake - 38 * dt);
  if (G.banner && (G.banner.time -= dt) <= 0) G.banner = null;
}

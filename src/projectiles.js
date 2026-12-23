import { save } from './save.js';
import { tr } from './i18n.js';
import { G, burst, bleed, stain, floatText, shake, dist, rand } from './state.js';
import { blocked, outside, wallAt, los, clip, cast } from './world.js';
import { alert } from './enemies.js';
import { hurtPlayer } from './player.js';
import { onKill } from './stage.js';
import { reel } from './finisher.js';
import { sfx } from './audio.js';

// เลือดกระเซ็นขึ้นผนังด้านหลังถ้ายืนใกล้
export function spray(x, y, r) { const h = cast(x, y, 0, -1, 125); if (h.side === 1) G.stains.push({ x: x + rand(-16, 16), y: y - h.d - rand(14, 66), r, drip: true }); }
export function hurtEnemy(e, dmg, kx = 0, ky = 0, melee = false) { // melee = อาวุธเล่นเสียงโดนของตัวเองแล้ว
  if (e.dead || e.under) return;
  if (e.def.boss && e.mode === 'sleep') { if (!(e.nag > G.t)) { e.nag = G.t + 1.2; floatText(e.x, e.y - e.def.h - 10, tr(['ต้องเข้าไปในห้องก่อน', 'Step inside to fight']), '#ffe14d', 20); } return; }
  if (G.freeze > 0) dmg *= 2.5; if (save.cheat.one) dmg = Math.max(dmg, Math.ceil(e.hp));
  e.hp -= dmg; e.flash = 0.09; alert(e);
  const k = e.def.boss ? 0.06 : e.def.hunter ? 0.12 : e.elite ? 0.35 : e.def.h > 150 ? 0.3 : 1;
  e.kx += kx * k; e.ky += ky * k;
  if (dmg >= 6) floatText(e.x, e.y - e.def.h * 0.8, Math.round(dmg), dmg >= 60 ? '#ffb02e' : '#fff', dmg >= 60 ? 22 : 15);
  if (e.type === 'kuman') burst(e.x, e.y - 30, 3, '#2a2030', 90, 6);
  else if (e.def.wood) burst(e.x, e.y - e.def.h / 2, 5, '#a8835a', 170, 5);
  else {
    bleed(e.x, e.y, e.def.h * rand(0.35, 0.65), Math.min(26, 5 + dmg / 4), kx * 1.8, ky * 1.3, dmg > 60 ? 1.35 : 1); if (dmg > 18) spray(e.x, e.y, Math.min(34, 14 + dmg / 6));
    if (dmg > 40 && Math.random() < 0.5) G.gibs.push({ bit: 'meat', n: Math.floor(rand(3)), face: 1, s: rand(0.4, 0.7), x: e.x, y: e.y, z: e.def.h * 0.5, vx: rand(-120, 120) + kx * 0.5, vy: rand(-80, 80) + ky * 0.5, vz: rand(120, 260), rot: rand(6), vr: rand(-12, 12), life: rand(2, 4) });
  }
  if (e.def.wood || !melee) sfx(e.def.wood ? 'wood' : 'hit', e);
  if (e.hp <= 0) { e.dead = true; onKill(e); } else reel(e);
}
export function explode(x, y, r, dmg) {
  G.booms.push({ x, y, r, life: 0.4, max: 0.4 });
  burst(x, y - 15, 22, '#ff9a3c', 330, 9); burst(x, y - 15, 10, '#2b2329', 160, 12);
  shake(10); sfx('boom', { x, y });
  for (const e of [...G.enemies]) {
    const d = dist(e, { x, y });
    if (d < r + e.r && los({ x, y }, e)) hurtEnemy(e, dmg * (d < r * 0.5 ? 1 : 0.65), (e.x - x) / (d || 1) * 320, (e.y - y) / (d || 1) * 320);
  }
}
// ระเบิดแสง: ผีในระยะที่ไม่มีกำแพงบังมึนไปชั่วครู่
function flashBang(l) {
  const c = { x: l.x1, y: l.y1 }; G.booms.push({ ...c, r: l.r, life: 0.45, max: 0.45, white: true }); shake(7); sfx('glass', c); sfx('boom', c, 0.6, 1.5);
  for (const e of [...G.enemies]) if (!e.under && dist(e, c) < l.r + e.r && los(c, e)) { e.act = null; e.root = Math.max(e.root || 0, e.def.boss ? 0.7 : 2.4); hurtEnemy(e, l.dmg, 0, 0); }
}
// จังหวะที่วงเตือนระเบิดจริง: โดนเรา และโดนผีด้วยถ้า z.all
export function strike(z) {
  const inside = (o, r) => {
    if (!los(z, o)) return false;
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
export function lob(kind, x, y, tx, ty, time, o) { ({ x: tx, y: ty } = clip(x, y, tx, ty)); G.lobs.push({ kind, x0: x, y0: y, x1: tx, y1: ty, t: 0, T: time, ...o }); }
function updateLobs(dt) {
  for (const l of G.lobs) {
    if (l.foe && G.freeze > 0) continue;
    if ((l.t += dt) < l.T) continue;
    l.dead = true;
    if (l.flash) { flashBang(l); continue; }
    if (l.foe) strike({ x: l.x1, y: l.y1, r: l.r, dmg: l.dmg, all: true });
    else { explode(l.x1, l.y1, l.r, l.dmg); if (l.burn) for (const e of G.enemies) if (Math.hypot(e.x - l.x1, e.y - l.y1) < l.r + e.r && los({ x: l.x1, y: l.y1 }, e)) e.burn = l.burn; }
  }
  G.lobs = G.lobs.filter(l => !l.dead);
}
// ชนกับ "ตัวภาพ" ของผี: ยิงโดนส่วนไหนของตัวก็นับ
const hits = (s, e) => {
  if (e.under || wallAt(s.x, s.y)) return false;
  const y = s.y - s.z;
  return Math.abs(s.x - e.x) < e.r + 4 + (s.flame ? 12 : s.wide || 0) && y < e.y + 6 && y > e.y - e.def.h && los(s, e);
};
export function foeShot(x, y, a, speed, dmg, o = {}) {
  for (let i = 0; i < 7 && wallAt(x, y); i++) y += 10; // ปากกระบอกอยู่สูงกว่าเท้า ถ้ายืนชิดผนังให้เลื่อนลงมา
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
    const stop = () => wallAt(s.x, s.y) || (!s.through && blocked(s.x, s.y));
    // แบ่งก้าวย่อย กระสุนเร็วจะไม่ทะลุผีตัวเล็ก
    for (let i = 0; i < 2 && !s.dead; i++) {
      s.x += s.vx * dt / 2; s.y += s.vy * dt / 2;
      if (s.back && wallAt(s.x, s.y)) continue; // บูมเมอแรงขากลับลอยกลับมือเสมอ
      const hit = G.enemies.find(e => !e.dead && !s.seen?.has(e) && hits(s, e));
      if (hit && s.pierce) { // ทะลุตัวไปโดนตัวถัดไป
        (s.seen ??= new Set()).add(hit); hurtEnemy(hit, s.dmg, Math.cos(s.a) * s.knock, Math.sin(s.a) * s.knock);
        if (s.flame) hit.burn = 2.6;
        if (s.life > 0 && !stop()) continue;
      }
      if (!hit && !stop() && s.life > 0) continue;
      s.dead = true; if (!hit && wallAt(s.x, s.y)) { s.x -= s.vx * dt / 2; s.y -= s.vy * dt / 2; }
      if (s.blast) explode(s.x, hit ? hit.y : s.y, s.blast, s.dmg);
      else if (hit && !s.pierce) { hurtEnemy(hit, s.dmg, Math.cos(s.a) * s.knock, Math.sin(s.a) * s.knock); }
      else if (s.life > 0 && !s.flame) { burst(s.x, s.y - s.z, 3, '#c9a26b', 100, 3); sfx('rico', s); }
    }
  }
  G.shots = G.shots.filter(s => !s.dead);
  const p = G.player;
  if (G.freeze > 0) return;
  for (const s of G.foeShots) {
    s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.life <= 0 || wallAt(s.x, s.y) || (!s.ghost && blocked(s.x, s.y))) { s.dead = true; if (s.life > 0) burst(s.x, s.y - s.z, 3, s.color, 90, 4); }
    else if (Math.abs(s.x - p.x) < 14 + s.r && s.y - s.z < p.y && s.y - s.z > p.y - p.hero.h * 0.85 && los(s, p)) {
      if (p.dash > 0 || p.rush > 0) continue;
      s.dead = true; hurtPlayer(s.dmg); if (s.slow) { p.slow = 2; sfx('glass'); }
    }
  }
  G.foeShots = G.foeShots.filter(s => !s.dead);
}
export function updateFx(dt) {
  for (const q of G.parts) { q.life -= dt; q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.g) { q.vx *= 0.94; q.vy *= 0.94; } }
  for (const q of G.parts) if (q.blood && q.vy > 0 && q.y >= q.floor) { q.life = 0; stain(q.x, q.floor, q.size * rand(1.4, 3.2)); }
  for (const s of G.seep) if ((s.t -= dt) <= 0) { s.t = 0.4; stain(s.x + rand(-4, 4), s.y + rand(-3, 3), s.r * (0.45 + s.n * 0.14), true); if (++s.n > 5) s.dead = true; } // แอ่งเลือดซึมกว้างขึ้น
  G.seep = G.seep.filter(s => !s.dead);
  for (const e of G.enemies) if (e.hp < e.maxHp * 0.5 && !e.under && e.type !== 'kuman' && Math.random() < dt * (e.def.boss ? 12 : 5)) stain(e.x + rand(-9, 9), e.y + rand(-4, 4), rand(3, 7)); // บาดเจ็บแล้วเลือดหยดตามทาง
  G.parts = G.parts.filter(q => q.life > 0);
  for (const q of G.gibs) {
    q.keep ??= q.half !== undefined || Math.random() < 0.15; q.life -= dt * (q.keep ? 1 : 1.7);
    if (q.rest) continue;
    q.vz -= 700 * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
    if (q.z > 0) continue;
    q.z = 0; stain(q.x, q.y, rand(9, 20));
    if (q.vz < -130) { q.vz *= -0.35; q.vx *= 0.5; q.vy *= 0.5; q.vr *= 0.5; } else q.rest = true;
  }
  for (const q of G.gibs) if (q.life <= 0 && q.keep) G.stamps.push(q); // ค้างบนพื้นแค่บางชิ้น ที่เหลือจางหาย พื้นจะได้ไม่รก
  G.gibs = G.gibs.filter(q => q.life > 0);
  for (const l of G.lens) l.life -= dt;
  G.lens = G.lens.filter(l => l.life > 0);
  G.bolt = Math.max(0, G.bolt - dt);
  for (const t of G.texts) { t.life -= dt; t.y -= 50 * dt; }
  G.texts = G.texts.filter(t => t.life > 0);
  for (const b of G.booms) b.life -= dt;
  G.booms = G.booms.filter(b => b.life > 0);
  G.shake = Math.max(0, G.shake - 38 * dt);
  if (G.banner && !G.fin && (G.banner.time -= dt) <= 0) G.banner = null;
}

// ผู้ล่า: ตัวพิเศษที่โผล่กลางด่าน 2 และ 3 แล้วตามเราไม่เลิก ฆ่าได้ ของดี
import { tr } from './i18n.js';
import { PLACES } from './config.js';
import { G, rand, dist, shake, burst, banner, floatText } from './state.js';
import { L, T, los, roomy, roomAt } from './world.js';
import { spawnEnemy, warn } from './enemies.js';
import { hurtPlayer } from './player.js';
import { foeShot } from './projectiles.js';
import { flicker } from './scares.js';
import { sfx } from './audio.js';

// จุดที่เดินถึงเราได้แต่เรามองไม่เห็น ห่างตามทางเดิน a-b พิกเซล
export function hiddenSpot(a, b) {
  const p = G.player, l = []; if (!L.flow) return null;
  for (let i = 0; i < L.flow.length; i++) { const f = L.flow[i] * T; if (f < a || f > b || L.solid[i]) continue; l.push(i); }
  for (let n = 0; n < 30 && l.length; n++) { const i = l[Math.floor(Math.random() * l.length)], q = { x: (i % L.w + 0.5) * T, y: (Math.floor(i / L.w) + 0.5) * T }; if (roomy(q.x, q.y, 34) && dist(q, p) > 330 && !los(p, q) && L.rooms[roomAt(q.x, q.y)]?.type !== 'boss') return q; }
  return null;
}
export function planHunt(floor) {
  const own = PLACES[G.map].hunter; if (floor === 1) G.prey = null;
  const l = ['mask', 'quiet'].filter(k => k !== G.prey), type = floor === 2 && own ? own : l[Math.floor(Math.random() * l.length)];
  G.hunt = floor > 1 ? { type, t: rand(40, 65) } : null; if (floor === 2) G.prey = type;
}
const COME = { mask: ['มันได้กลิ่นเลือดแล้ว', 'IT SMELLS BLOOD'], leech: ['มีบางอย่างลุกขึ้นจากโคลน', 'SOMETHING ROSE FROM THE MUD'] };
export function updateHunt(dt) {
  const h = G.hunt, p = G.player; if (!h || G.sealed || G.freeze > 0 || L.rooms[roomAt(p.x, p.y)]?.type === 'start' || (h.t -= dt) > 0) return;
  const q = hiddenSpot(620, 1500); if (!q) { h.t = 1; return; }
  G.hunt = null; const e = spawnEnemy(h.type, q); e.mode = 'hunt'; flicker(1.6);
  if (h.type === 'quiet') { sfx('breath', null, 1.2); say(p, ['มีใครบางคนมองอยู่...', 'Someone is watching...']); return; }
  banner(tr(COME[h.type]), tr(e.def.name), 2.4); sfx('drum'); sfx(h.type === 'mask' ? 'chain' : 'ogre', e, 2.2, 0.7);
}
const say = (p, t) => G.texts.push({ x: p.x, y: p.y - 105, text: tr(t), color: '#e8c9c9', size: 18, life: 2 });
// หายเข้าความมืดแล้วไปโผล่ที่อื่น
function vanish(e) {
  const q = !G.sealed && hiddenSpot(420, 900); e.act = null; e.timer = 2; if (!q) return;
  burst(e.x, e.y - 60, 26, '#0b0a10', 120, 14); Object.assign(e, { x: q.x, y: q.y, gx: q.x, gy: q.y, vis: 0, way: null, see: false, stare: 0, kx: 0, ky: 0 }); flicker(0.9); sfx('breath');
}
function step(e, dt, vol) { if ((e.stepT = (e.stepT || 0) - dt) <= 0) { e.stepT = 0.52; sfx('step_gravel', e, vol, 0.72); } }
const dash = (e, dt, p, v) => { // พุ่ง: โดนได้ครั้งเดียว
  e.act.t -= dt; burst(e.x, e.y, 1, '#5a4a44', 80, 8);
  if (!e.act.hit && dist(e, p) < e.r + 30 && los(e, p)) { e.act.hit = true; hurtPlayer(e.def.dmg); sfx('stab', e); }
  if (e.act.t <= 0) { const hit = e.act.hit; e.act = null; e.timer = rand(1.3, 2.1); if (e.type === 'quiet' && (hit || Math.random() < 0.5)) vanish(e); return [0, 0]; }
  return [Math.cos(e.act.a) * v, Math.sin(e.act.a) * v];
};
export function hunter(e, dt, p, d, a) {
  const D = e.def, rage = e.hp < e.maxHp * 0.45, sp = D.speed;
  if (rage && e.phase === 1) { e.phase = 2; if (e.type !== 'quiet') { sfx('roar', e, 0.8); shake(8); floatText(e.x, e.y - D.h - 20, tr(['คลั่งแล้ว!', 'ENRAGED!']), '#ff2a3f', 26); } }
  if (e.act) {
    if (e.act.go) return dash(e, dt, p, e.type === 'quiet' ? 640 : 590);
    if ((e.act.t -= dt) <= 0) { if (e.act.dash) { e.act = { go: true, t: e.type === 'quiet' ? 0.34 : 0.62, a: e.act.a }; sfx('dash', e); } else { e.act = null; e.timer = rage ? 0.7 : 1.2; } }
    return [0, 0];
  }
  e.timer -= dt;
  if (e.type === 'quiet') {
    const cut = e.hp < e.maxHp * 0.33 ? 2 : e.hp < e.maxHp * 0.66 ? 1 : 0; if (cut > (e.cut || 0)) { e.cut = cut; vanish(e); return [0, 0]; }
    if (d < 190 && e.timer <= 0) { e.act = { t: 0.5, a, dash: true }; warn(e, 0.5, { x: e.x, y: e.y, a, len: 260, w: 44 }); sfx('slash', e, 0.8, 0.7); return [0, 0]; }
    // โดนไฟฉายส่อง: หยุดยืนจ้องนิ่ง ๆ ก่อน  อยู่ในความมืด: เดินเร็วขึ้นมาก
    const b = a + Math.PI - G.player.angle, lit = d < 540 && Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) < 0.45;
    e.stare = lit ? (e.stare || 0) + dt : Math.max(0, (e.stare || 0) - dt * 0.6); if (lit && e.stare < 1.4) return [0, 0];
    const v = lit ? sp : sp * 1.9; return [Math.cos(a) * v, Math.sin(a) * v];
  }
  step(e, dt, 2.2);
  if (e.type === 'leech') {
    if (e.timer <= 0 && d < 160) { e.act = { t: 0.85 }; warn(e, 0.8, { x: e.x, y: e.y, r: 150, dmg: D.dmg, color: D.color }); sfx('ogre', e); return [0, 0]; }
    if (e.timer <= 0 && d < 560) { e.timer = rage ? 1.5 : 2.4; sfx('spit', e); for (let i = -2; i <= 2; i++) foeShot(e.x, e.y - 60, a + i * 0.2, 240, D.shot, { color: D.color, slow: true, ghost: true }); }
  } else {
    if (e.timer <= 0 && d < 125) { e.act = { t: 0.65 }; warn(e, 0.6, { x: e.x + Math.cos(a) * 62, y: e.y + Math.sin(a) * 62, r: 92, dmg: D.dmg, color: D.color }); sfx('air_heavy', e, 1.6, 0.8); return [0, 0]; }
    if (e.timer <= 0 && d < 470 && d > 170) { e.act = { t: 0.75, a, dash: true }; warn(e, 0.75, { x: e.x, y: e.y, a, len: 420, w: 60 }); sfx('growl', e, 1, 0.8); return [0, 0]; }
  }
  if (d < 50) return [0, 0]; const v = sp * (rage ? 1.3 : 1); return [Math.cos(a) * v, Math.sin(a) * v];
}

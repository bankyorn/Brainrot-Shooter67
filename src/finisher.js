// ท่าปิดฉาก: ผีเลือดใกล้หมดจะเสียหลัก เข้าใกล้แล้วกดปุ่มเพื่อฆ่าแบบโหดตามชนิดอาวุธ
import { tr } from './i18n.js';
import { WEAPONS, SOUND } from './config.js';
import { G, rand, dist, shake, burst, bleed, stain, seep, lens, gibs, floatText } from './state.js';
import { L, los, clip, collide, stayReachable, standable } from './world.js';
import { onKill } from './stage.js';
import { spray, explode } from './projectiles.js';
import { take, input } from './input.js';
import { faceOf, tilt } from './rig.js';
import { save } from './save.js';
import { sfx, hold } from './audio.js';

const STYLE = { knife: 'stab', spear: 'stab', gloves: 'punch', cleaver: 'hack', axe: 'hack', sword: 'slice', katana: 'slice', scythe: 'slice', hammer: 'smash', nailbat: 'smash', durian: 'smash', thor: 'thor',
  pistol: 'head', smg: 'head', crossbow: 'head', shotgun: 'blast', saw: 'saw', flame: 'burn', bazooka: 'rocket', mortar: 'rocket' };
const NAME = { stab: ['ควักไส้!', 'GUTTED!'], punch: ['หัวหลุด!', 'HEAD OFF!'], hack: ['ผ่าซีก!', 'SPLIT!'], slice: ['ขาดสองท่อน!', 'CUT IN HALF!'], smash: ['บี้แบน!', 'CRUSHED!'], thor: ['สายฟ้าฟาด!', 'STRUCK DOWN!'], head: ['หัวระเบิด!', 'HEADSHOT!'], blast: ['แหลกคามือ!', 'BLOWN APART!'], saw: ['เลื่อยครึ่งตัว!', 'SAWN IN HALF!'], burn: ['เผาเป็นตอตะโก!', 'BURNED TO ASH!'], rocket: ['ไม่เหลือซาก!', 'NOTHING LEFT!'] };
const big = e => e.def.boss || e.def.hunter || e.elite, tall = e => e.def.h * (e.big || 1), dry = e => e.type === 'kuman' || e.def.wood;
export const weak = e => !e.dead && !e.under && e.mode !== 'sleep' && e.hp > 0 && e.hp < e.maxHp * (e.def.boss ? 0.12 : big(e) ? 0.25 : 0.35);
const drop = e => { if (e.act?.zone) G.zones = G.zones.filter(z => z !== e.act.zone); e.act = null; }; // เลิกท่าที่กำลังง้าง
// เรียกทุกครั้งที่ผีโดนตี: ครั้งแรกที่เลือดต่ำถึงเกณฑ์จะเสียหลักชั่วครู่
export function reel(e) { if (e.reel || !weak(e)) return; e.reel = G.t; e.root = Math.max(e.root || 0, e.def.boss ? 2.8 : big(e) ? 2 : 0.7); drop(e); if (big(e)) { sfx('drum', null, 0.7); burst(e.x, e.y - tall(e) * 0.6, 14, '#ff2a3f', 200, 6); } }

function gush(e, n, dir = 0, power = 1.2) {
  const h = tall(e);
  if (dry(e)) { burst(e.x, e.y - h * 0.5, n / 2, e.def.wood ? '#a8835a' : '#2a2030', 280, 8); return; }
  bleed(e.x, e.y, h * rand(0.35, 0.7), n, dir * 190, rand(-40, 60), power); spray(e.x, e.y, rand(18, 34)); if (Math.random() < 0.6) lens(1, 0.12);
}
const bits = (e, n, v, z = 0.6) => { if (!dry(e)) for (let i = 0; i < n; i++) { const a = rand(6.28), s = rand(40, 1.2 * v); G.gibs.push({ bit: i === 1 ? 'skull' : i === 2 ? 'ribs' : ['meat', 'bone', 'guts', 'meat', 'guts', 'eye'][Math.floor(rand(6))], n: Math.floor(rand(3)), face: 1, s: rand(0.7, 1.1), x: e.x, y: e.y, z: tall(e) * z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: rand(160, 420), rot: rand(6), vr: rand(-12, 12), life: rand(6, 10) }); } };
// ชิ้นใหญ่ตัดจากภาพผี: cut = ด้านที่โดนตัด (t บน, b ล่าง, l ซ้าย, r ขวา)
function slab(e, u, v, uw, vh, cut, vx, vz, spin) {
  const h = tall(e), z = h * (1 - v - vh / 2), t = vz / 700 + Math.sqrt(Math.max(0.01, 2 * (z + vz * vz / 1400) / 700));
  G.gibs.push({ sprite: e.def.sprite, u, v, uw, vh, half: cut, h: h * vh, face: e.face, x: e.x + (u + uw / 2 - 0.5) * h * 0.5 * e.face, y: e.y + rand(-2, 2), z, vx, vy: rand(-12, 26), vz, rot: 0, vr: spin * 1.45 / t, life: 9 });
}
const S = () => G.fin.side; // ทิศจากเราไปหาผี
const END = {
  slice(e) { slab(e, 0, 0, 1, 0.47, 'b', S() * 90, 170, S()); slab(e, 0, 0.47, 1, 0.53, 't', -S() * 14, 20, -S()); bits(e, 7, 150, 0.5); },
  hack(e) { slab(e, 0, 0, 0.5, 1, 'r', -62 * e.face, 60, -1); slab(e, 0.5, 0, 0.5, 1, 'l', 62 * e.face, 60, 1); bits(e, 9, 160, 0.5); },
  stab(e) { slab(e, 0, 0, 1, 1, '', S() * 46, 40, S()); bits(e, 9, 90, 0.4); },
  punch(e) { slab(e, 0, 0, 1, 0.27, 'b', S() * 250, 430, S() * 3); slab(e, 0, 0.27, 1, 0.73, 't', S() * 40, 30, S()); bits(e, 5, 120, 0.8); },
  head(e) { slab(e, 0, 0.26, 1, 0.74, 't', S() * 50, 30, S()); bits(e, 12, 230, 0.85); },
  blast(e) { gibs(Object.assign(e, { kx: S() * 700, ky: 0 }), 1.7); slab(e, 0, 0.6, 1, 0.4, 't', S() * 30, 20, S()); },
  smash(e) { gibs(e, 1.5); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, r = e.r * rand(1.6, 3); stain(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.7, rand(12, 26)); } },
  rocket(e) { gibs(e, 1.8); explode(e.x, e.y, 150, 130); },
  burn(e) { burst(e.x, e.y - tall(e) * 0.4, 46, '#17121a', 190, 13); burst(e.x, e.y - tall(e) * 0.5, 24, '#ff8a2a', 260, 5); for (let i = 0; i < 4; i++) G.gibs.push({ bit: 'bone', n: i % 3, face: 1, s: 1, x: e.x, y: e.y, z: 30, vx: rand(-90, 90), vy: rand(-50, 50), vz: rand(80, 220), rot: rand(6), vr: rand(-9, 9), life: 9 }); sfx('candle', e); },
}; END.saw = END.hack; END.thor = END.smash;
// stage.js เรียกตอนตายด้วยท่านี้ แทนการแหลกแบบปกติ
export function finGore(e) {
  END[e.fin](e); if (e.def.boss) gibs(e, 1); if (dry(e)) { sfx(e.def.wood ? 'wood' : 'candle', e); return; }
  if (e.fin !== 'burn') { bleed(e.x, e.y, tall(e) * 0.55, e.def.boss ? 170 : 85, S() * 60, 0, 1.7); seep(e.x, e.y, e.r * 2); seep(e.x + S() * e.r, e.y + 6, e.r * 1.5); for (let i = 0; i < 7; i++) spray(e.x, e.y, rand(26, 52)); }
  sfx('gore', e); sfx('gore', e, 0.8, 0.7);
}
// ---------- จังหวะของแต่ละท่า ----------
const swing = (dir, dur = 0.2) => { G.player.sw = { t: dur, dur, dir, last: true }; };
const hit = (snd, n, pw, sh = 6) => () => { const e = G.fin.e; e.flash = 0.08; e.sway = S() * 0.16; shake(sh); sfx(snd, e, 1.2); if (!dry(e)) sfx('hit', e, 1.3); gush(e, n, S(), pw); };
const air = (dir, dur) => () => { swing(dir, dur); sfx(SOUND[G.player.weapon]?.air || 'air_blade', null, 1.3); };
const shot = (snd, n, pw) => () => { const p = G.player; p.flash = 0.06; p.recoil = 1; sfx(snd); hit('gore', n, pw, 9)(); };
const BEATS = {
  slice: () => [[0.16, air(1, 0.16)], [0.24, hit('slash', 26, 1.3)], [0.42, air(-1, 0.18)], [0.52, hit('slash', 60, 1.8, 13)], [0.82, 'kill']],
  hack: () => [[0.14, air(1, 0.18)], [0.24, hit('chop', 28, 1.3)], [0.36, air(-1, 0.18)], [0.46, hit('chop', 32, 1.4)], [0.62, air(1, 0.22)], [0.76, hit('chop', 60, 1.8, 14)], [0.8, 'kill']],
  stab: () => [...[0, 1, 2, 3].flatMap(i => [[0.12 + i * 0.13, air(1, 0.12)], [0.18 + i * 0.13, hit('stab', 18 + i * 6, 1.1)]]), [0.72, air(-1, 0.22)], [0.82, hit('stab', 70, 1.9, 13)], [0.86, 'kill']],
  punch: () => [...[0, 1, 2, 3, 4, 5].flatMap(i => [[0.08 + i * 0.09, air(i % 2 ? -1 : 1, 0.09)], [0.12 + i * 0.09, hit('punch', 9, 1)]]), [0.72, air(1, 0.2)], [0.8, hit('punch', 60, 1.9, 15)], [0.82, 'kill']],
  smash: () => [...[0, 1, 2].flatMap(i => [[0.1 + i * 0.26, air(i % 2 ? -1 : 1, 0.2)], [0.24 + i * 0.26, () => { hit('bat', 30 + i * 18, 1.3 + i * 0.25, 9 + i * 4)(); const e = G.fin.e; e.squash = [0.78, 0.5, 0.2][i]; sfx('slam', e, 0.7); G.booms.push({ x: e.x, y: e.y, r: 60 + i * 45, life: 0.3, max: 0.3, ring: true }); }]]), [0.86, 'kill']],
  thor: () => [[0.1, air(1, 0.24)], ...[0, 1, 2].map(i => [0.26 + i * 0.2, () => { const e = G.fin.e; hit('bat', 24, 1.4, 12)(); sfx('thunder', e); G.booms.push({ x: e.x + rand(-14, 14), y: e.y, h: 460, life: 0.3, max: 0.3, zap: true }); burst(e.x, e.y - 40, 16, '#bfe6ff', 320, 6); }]), [0.84, 'kill']],
  head: k => [...(k === 'smg' ? [0, 1, 2, 3, 4, 5, 6] : [0, 1]).map(i => [0.24 + i * (k === 'smg' ? 0.07 : 0.24), shot(k, k === 'smg' ? 10 : 26, 1.2)]), [0.8, shot(k, 60, 1.9)], [0.81, 'kill']],
  blast: () => [[0.26, shot('shotgun', 50, 1.6)], [0.76, shot('shotgun', 80, 2.1)], [0.78, 'kill']],
  rocket: k => [[0.16, () => { hit('punch', 14, 1.1)(); }], [0.6, () => { const p = G.player; p.flash = 0.06; p.recoil = 1; sfx(k); }], [0.68, 'kill']],
  saw: () => [[0.1, () => sfx('sawstart')], ...Array.from({ length: 11 }, (_, i) => [0.2 + i * 0.07, () => { G.player.revving = 0.15; hit('gore', 13, 1.5, 7)(); }]), [1.02, 'kill']],
  burn: () => [...Array.from({ length: 12 }, (_, i) => [0.12 + i * 0.07, () => { const e = G.fin.e, p = G.player; p.revving = 0.15; e.burn = 0.6; e.char = i / 12; shake(3); burst(e.x + rand(-14, 14), e.y - tall(e) * rand(0.1, 0.9), 7, i % 2 ? '#ff7a1f' : '#ffc53d', 150, 9); if (i % 4 === 0) sfx('hit', e); }]), [1, 'kill']],
};
// ---------- เริ่ม / เดินท่า ----------
const free = p => p.spin <= 0 && p.rush <= 0 && p.slams <= 0 && p.dash <= 0 && !p.thorn && !p.rockets && !p.bombs;
export function seekFinish(dt) {
  const p = G.player; G.finCd = Math.max(0, (G.finCd || 0) - dt); let n = null, m = 1e9;
  if (free(p) && !G.finCd) for (const e of G.enemies) if (weak(e) && e.vis > 0.5) { const d = dist(e, p) - e.r; if (d < 92 && los(p, e)) { const s = d - (e.def.boss ? 900 : big(e) ? 400 : 0); if (s < m) { m = s; n = e; } } }
  G.finAt = n; const go = take('finish'); if (n && go) begin(p, n);
}
function begin(p, e) {
  drop(e); const style = STYLE[p.weapon] || 'stab', side = p.x <= e.x ? 1 : -1, gun = !WEAPONS[p.weapon].blade, gap = e.r * 0.75 + (gun ? Math.min(74, 26 + WEAPONS[p.weapon].w * 0.55) : 38), q = clip(e.x, e.y, e.x - side * gap, e.y + 5, 20);
  if (Math.abs(q.x - e.x) < gap * 0.7 || !standable(q.x, q.y) || !los(p, q)) q.x = p.x, q.y = p.y;
  G.fin = { e, t: 0, i: 0, style, side, beats: BEATS[style](p.weapon), x0: p.x, y0: p.y, x1: q.x, y1: q.y, end: 0 }; G.finAt = null;
  Object.assign(p, { reload: 0, hit: null, sw: null, lunge: 0, walk: 0 }); Object.assign(e, { act: null, vis: 1, root: 9, kx: 0, ky: 0, face: -side }); input.pressed.clear(); sfx('drum', null, 0.8);
}
export function updateFinish(dt) {
  const f = G.fin, p = G.player, e = f.e; f.t += dt; const k = Math.min(1, f.t / 0.12);
  p.x = f.x0 + (f.x1 - f.x0) * k; p.y = f.y0 + (f.y1 - f.y0) * k; p.inv = 1; p.hurt = Math.max(0, p.hurt - dt); p.aimAt = [e.x, e.y - tall(e) * (f.style === 'head' ? 0.8 : 0.5)]; if (!f.dead) p.angle = Math.atan2(p.aimAt[1] - (p.y - 34), p.aimAt[0] - p.x); p.gunA = p.angle;
  for (const n of ['flash', 'revving']) p[n] = Math.max(0, (p[n] || 0) - dt); p.recoil *= Math.exp(-14 * dt); if (p.sw && (p.sw.t -= dt) <= 0) p.sw = null;
  hold('saw', f.style === 'saw' ? f.dead ? 0.3 : 1 : 0); hold('flame', f.style === 'burn' && !f.dead ? 1 : 0);
  e.flash = Math.max(0, e.flash - dt); e.sway = (e.sway || 0) * Math.exp(-9 * dt); e.t += dt * 0.15;
  while (f.i < f.beats.length && f.t >= f.beats[f.i][0]) { const b = f.beats[f.i++][1]; if (b === 'kill') slay(f, p, e); else b(); }
  if (f.dead && f.t > f.dead + (e.def.boss ? 0.75 : 0.34)) { G.fin = null; G.finCd = 0.35; p.inv = 0.9; p.aimAt = null; collide(p, p.r); stayReachable(p); input.pressed.clear(); }
}
function slay(f, p, e) {
  f.dead = f.t; e.fin = f.style; e.hp = 0; e.dead = true; shake(16); lens(e.def.boss ? 8 : 4, 0.2); onKill(e); G.enemies = G.enemies.filter(o => !o.dead);
  const n = e.def.boss ? 50 : big(e) ? 30 : 10, was = p.hp; p.hp = Math.min(p.maxHp, p.hp + n); if (p.hp > was) floatText(p.x, p.y - 100, '+' + Math.round(p.hp - was), '#7dff8a', 20);
  G.texts.push({ x: e.x, y: e.y - Math.min(150, tall(e)) - 14, text: tr(NAME[f.style]), color: '#ff2038', size: big(e) ? 34 : 26, life: 1.1 }); save.fins = (save.fins || 0) + 1;
}

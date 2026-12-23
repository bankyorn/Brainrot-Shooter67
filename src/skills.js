// สกิล 3 ช่องของแต่ละตัว: ช่อง 1 ใช้บ่อย ช่อง 2 กลาง ช่อง 3 ท่าไม้ตาย (อยู่ใน player.js)
import { save } from './save.js';
import { HEROES, GUN_Z } from './config.js';
import { G, clamp, dist, rand, burst, floatText, shake } from './state.js';
import { tr } from './i18n.js';
import { hurtEnemy, lob } from './projectiles.js';
import { damageMult, ult, foes } from './player.js';
import { input } from './input.js';
import { sfx } from './audio.js';
import { collide, bound, leap, clip } from './world.js';
import { noise } from './enemies.js';
import { skillLv, skillDmg, skillCd, levels } from './tree.js';

const push = (e, p, dmg, k) => { const d = dist(e, p) || 1; hurtEnemy(e, dmg * damageMult(p), (e.x - p.x) / d * k, (e.y - p.y) / d * k); };
const slash = (x, y, a, len, w, color) => G.booms.push({ x, y, a, len, w, life: 0.28, max: 0.28, slash: true, own: true, color });
// ฟันเป็นพัดด้านหน้า คืนจำนวนที่โดน
function cone(p, range, half, dmg, knock, color) {
  let n = 0;
  G.booms.push({ x: p.x, y: p.y - 18, a: p.angle, r: range, half, life: 0.26, max: 0.26, arc: true, color });
  for (const e of foes(p)) {
    const a = Math.atan2(e.y - p.y, e.x - p.x) - p.angle, d = dist(e, p);
    if (d < range + e.r && (d < e.r + 24 || Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < half)) { push(e, p, dmg, knock); n++; }
  }
  return n;
}
// โดนทุกตัวบนแนวเส้น
function line(p, len, w, dmg, knock, extra) {
  const c = Math.cos(p.angle), s = Math.sin(p.angle);
  for (const e of foes(p)) {
    const dx = e.x - p.x, dy = e.y - p.y, u = dx * c + dy * s, v = Math.abs(-dx * s + dy * c);
    if (u > -e.r && u < len + e.r && v < w / 2 + e.r) { hurtEnemy(e, dmg * damageMult(p), c * knock, s * knock); extra?.(e); }
  }
}
const shot = (p, kind, a, speed, life, dmg, o = {}) => G.shots.push({ kind, x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, z: GUN_Z, a, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life, dmg: dmg * damageMult(p), knock: 120, blast: 0, pierce: true, through: true, wide: 14, ...o });
const move = (p, x, y) => { leap(p, x, y, p.r); for (let i = 0; i < 3; i++) collide(p, p.r); bound(p, p.r); };
// ระยะจุดตกของสกิล: ลากเล็ง > เป้าที่ล็อก > ตำแหน่งเมาส์
function reach(p, max, min = 80) {
  if (p.aimK != null) return Math.max(min, max * p.aimK);
  if (p.target) return clamp(dist(p.target, p), min, max);
  if (input.touch) return max * 0.65;
  const c = G.cam; return clamp(Math.hypot(input.sx / c.zoom + c.x - p.x, input.sy / c.zoom + c.y - p.y), min, max);
}
const at = (p, d) => { const q = clip(p.x, p.y, p.x + Math.cos(p.angle) * d, p.y + Math.sin(p.angle) * d); return [q.x, q.y]; };
const heal = (p, n) => { p.hp = Math.min(p.maxHp, p.hp + n); floatText(p.x, p.y - 110, '+' + Math.round(n), '#6dff8a', 22); };

const EXTRA = {
  tungtung: [
    { name: ['หวดไม้', 'Home Run'], cd: 4, desc: ['หวดไม้เป็นวงกว้างด้านหน้า ผีกระเด็นไกล', 'A wide swing that sends ghosts flying.'], icon: '<path d="M8 40 30 10l8 6L15 45Z"/><path d="M6 20C10 9 18 4 27 4" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
      use: p => { p.swing = 0.24; sfx('tung'); shake(7); cone(p, 185, 1.15, 60, 850, '#ffd08a'); } },
    { name: ['ไม้บูมเมอแรง', 'Bat Boomerang'], cd: 8, desc: ['ขว้างไม้ทะลุฝูงผีแล้ววกกลับมาโดนซ้ำ', 'Throw the bat through the horde. It hits again on the way back.'], icon: '<path d="M6 34 22 6l7 4-9 18 18 8-3 8L10 40Z"/>',
      use: p => { sfx('throw'); shot(p, 'bat', p.angle, 780, 1.1, 55, { boom: 0.55, wide: 34, knock: 200 }); } }],
  tralalero: [
    { name: ['งับ', 'Shark Bite'], cd: 4, desc: ['งับผีด้านหน้า โดนแล้วเลือดเพิ่ม', 'Bite ahead of you and heal for each ghost you hit.'], icon: '<path d="M4 10h40l-5 11-5-8-5 10-5-10-5 10-5-10-5 8ZM4 40h40l-5-11-5 8-5-10-5 10-5-10-5 10-5-8Z"/>',
      use: p => { sfx('gore'); shake(6); const n = cone(p, 145, 0.95, 70, 260, '#ff4a5e'); if (n) heal(p, Math.min(20, 5 * n)); } },
    { name: ['คลื่นยักษ์', 'Tidal Wave'], cd: 9, desc: ['ซัดคลื่นไปข้างหน้า กวาดผีถอยทั้งแถว', 'A wave that sweeps the whole line back.'], icon: '<path d="M4 38c0-18 10-30 24-30 9 0 15 6 15 13-4-4-10-4-13 0-4 6 2 13 14 13v6H4Z"/>',
      use: p => { sfx('step_water', null, 4, 0.7); sfx('slam'); shake(8); for (let i = -3; i <= 3; i++) shot(p, 'wave', p.angle + i * 0.13, 560, 0.85, 32, { knock: 620, wide: 24 }); } }],
  bombardiro: [
    { name: ['ปืนหัวเครื่อง', 'Nose Cannon'], cd: 5, desc: ['สาดกระสุนหนัก 11 นัดเป็นพัด', 'Spray 11 heavy rounds in a fan.'], icon: '<path d="M4 20h22v8H4ZM30 8l14-4-10 14ZM32 21h13v6H32ZM30 40l14 4-10-14Z"/>',
      use: p => { sfx('shotgun'); sfx('smg'); shake(9); for (let i = -5; i <= 5; i++) shot(p, 'slug', p.angle + i * 0.085, 900, 0.6, 19, { through: false, wide: 4, knock: 200 }); } },
    { name: ['นาปาล์ม', 'Napalm'], cd: 9, desc: ['ทิ้งระเบิดเพลิง 3 ลูก เผาผีต่อเนื่อง', 'Drop 3 firebombs that leave ghosts burning.'], icon: '<path d="M25 3c2 10 15 14 15 27a16 16 0 0 1-32 0c0-8 5-12 7-18 3 3 4 6 4 9 5-4 7-10 6-18Z"/>',
      use: p => { sfx('mortar'); const [x, y] = at(p, reach(p, 400)); for (let i = 0; i < 3; i++) { const a = p.angle + i * 2.094; lob('bomb', p.x, p.y, x + Math.cos(a) * 62, y + Math.sin(a) * 62, 0.4 + i * 0.14, { r: 105, dmg: 45 * damageMult(p), burn: 4 }); } } }],
  ballerina: [
    { name: ['กร็องเฌอเต', 'Grand Jeté'], cd: 4, desc: ['กระโดดพุ่งผ่านฝูงผี ฟันทุกตัวตามทาง', 'Leap through the crowd and cut everything on the way.'], icon: '<circle cx="31" cy="9" r="5"/><path d="M4 26c10 2 14-6 23-10l6 4c-3 6-6 9-10 11l21 9-2 4-26-8C11 34 6 31 4 26Z"/>',
      use: p => { sfx('dash'); const x = p.x, y = p.y, d = reach(p, 300, 110); line(p, d, 90, 55, 180); slash(x, y - 18, p.angle, d, 70, '#ff6f8b'); move(p, x + Math.cos(p.angle) * d, y + Math.sin(p.angle) * d); p.inv = Math.max(p.inv, 0.5); } },
    { name: ['พายุจานรอง', 'Saucer Storm'], cd: 8, desc: ['ร่อนจานคมกริบ 10 ใบรอบตัว ทะลุผี', 'Fling 10 razor saucers in every direction.'], icon: '<ellipse cx="24" cy="16" rx="19" ry="8"/><ellipse cx="14" cy="36" rx="11" ry="5"/><ellipse cx="37" cy="34" rx="8" ry="4"/>',
      use: p => { sfx('throw'); sfx('glass'); for (let i = 0; i < 10; i++) shot(p, 'saucer', p.angle + i * 0.6283, 520, 0.8, 38); } }],
  patapim: [
    { name: ['หอกราก', 'Root Spear'], cd: 5, desc: ['รากแหลมแทงเป็นแนวยาว ตรึงผีที่โดน', 'Spear a long line and pin whatever it hits.'], icon: '<path d="m44 4-8 19-7-3L8 44l-4-4 24-21-3-7Z"/>',
      use: p => { sfx('slam'); sfx('wood'); shake(7); line(p, 430, 74, 62, 60, e => { e.root = e.def.boss ? 0.4 : 1.6; e.act = null; }); slash(p.x, p.y, p.angle, 430, 70, '#7a5230'); for (let i = 1; i < 9; i++) burst(p.x + Math.cos(p.angle) * i * 48, p.y + Math.sin(p.angle) * i * 48, 4, '#6b4a2a', 130, 8); } },
    { name: ['เกราะเปลือกไม้', 'Bark Skin'], cd: 12, desc: ['ฟื้น 25 HP และไม่รับดาเมจ 3 วินาที', 'Heal 25 HP and take no damage for 3 seconds.'], icon: '<path d="M24 3 42 9v14c0 11-7 18-18 23C13 41 6 34 6 23V9Z"/>',
      use: p => { sfx('heal'); sfx('wood'); heal(p, 25); p.shield = 3; burst(p.x, p.y - 40, 22, '#7a5230', 190, 9); } }],
  lirili: [
    { name: ['หนามกระบองเพชร', 'Cactus Needles'], cd: 4.5, desc: ['ยิงหนามรอบตัว 18 ทิศ', 'Fire needles in 18 directions.'], icon: '<path d="M24 2l4 15 13-9-9 13 14 3-14 3 9 13-13-9-4 15-4-15-13 9 9-13-14-3 14-3-9-13 13 9Z"/>',
      use: p => { sfx('crossbow'); for (let i = 0; i < 18; i++) shot(p, 'needle', p.angle + i * 0.349, 760, 0.5, 30, { wide: 6 }); } },
    { name: ['ย้อนเวลา', 'Rewind'], cd: 14, desc: ['ย้อนกลับไปตำแหน่งและเลือดเมื่อ 4 วินาทีก่อน แล้วระเบิดเวลาใส่ผี', 'Return to where you were 4 seconds ago, with the health you had, and blast nearby ghosts.'], icon: '<path d="M24 5a19 19 0 1 1-18 13l5 2a14 14 0 1 0 13-10v7L11 8 24 0Z"/><path d="M22 15h4v9l7 5-3 3-8-6Z"/>',
      use: p => { const h = p.trail[0]; sfx('switch'); sfx('drum'); burst(p.x, p.y - 40, 24, '#4aa8ff', 220, 9); if (h) { const up = h.hp - p.hp; p.x = p.gx = h.x; p.y = p.gy = h.y; if (up > 0) heal(p, up); } p.trail = []; p.inv = Math.max(p.inv, 0.7); G.booms.push({ x: p.x, y: p.y, r: 190, life: 0.35, max: 0.35, ring: true }); for (const e of foes(p)) if (dist(e, p) < 190 + e.r) push(e, p, 50, 380); } }],
  assassino: [
    { name: ['ดาวกระจาย', 'Shuriken'], cd: 4, desc: ['ปาดาวกระจาย 5 แฉก ทะลุผี', 'Throw 5 piercing stars.'], icon: '<path d="M24 2 30 18 46 24 30 30 24 46 18 30 2 24 18 18Z"/><circle cx="24" cy="24" r="4" fill="#0008"/>',
      use: p => { sfx('throw'); const k = p.sneak ? 2 : 1; for (let i = -2; i <= 2; i++) shot(p, 'star', p.angle + i * 0.14, 860, 0.7, 40 * k); } },
    { name: ['วาร์ปสังหาร', 'Blink Slash'], cd: 7, desc: ['วาร์ปไปหาผีที่ใกล้แนวเล็งที่สุดแล้วฟันรอบตัว', 'Blink to a ghost near your aim and slash around you.'], icon: '<path d="M44 3 20 30l-6-6ZM12 27l9 9-5 2-3 7-10-10 7-3Z"/><path d="M29 41c8-2 13-8 14-16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
      use: p => {
        let best = null, bd = 1e9;
        if (p.aimK != null) { const [x, y] = at(p, reach(p, 480)); burst(p.x, p.y - 40, 18, '#2a2030', 160, 11); move(p, x, y); } // ลากเล็ง: ไปจุดนั้นเลย
        else for (const e of foes(p)) { const d = dist(e, p), a = Math.atan2(e.y - p.y, e.x - p.x) - p.angle, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (!e.under && d < 480 && d + off * 200 < bd) { bd = d + off * 200; best = e; } }
        burst(p.x, p.y - 40, 18, '#2a2030', 160, 11);
        if (best) move(p, best.x + Math.cos(p.angle) * (best.r + 26), best.y + Math.sin(p.angle) * (best.r + 26));
        sfx('dash'); sfx('gore'); shake(7); p.inv = Math.max(p.inv, 0.6); cone(p, 140, 3.2, 85, 220, '#c79bff');
      } }],
  bananini: [
    { name: ['กล้วยสามลูก', 'Triple Banana'], cd: 4, desc: ['ขว้างกล้วยระเบิด 3 ลูกไปข้างหน้า', 'Lob 3 exploding bananas ahead.'], icon: '<path d="M32 3c8 16-4 30-24 28l-1-4C18 26 25 16 26 4ZM43 18c4 15-8 27-25 25l-1-4c11 0 19-9 20-20Z"/>',
      use: p => { sfx('throw'); const [x, y] = at(p, reach(p, 360)); for (let i = 0; i < 3; i++) { const a = p.angle + i * 2.094; lob('banana', p.x, p.y, x + Math.cos(a) * 55, y + Math.sin(a) * 55, 0.45 + i * 0.05, { r: 90, dmg: 48 * damageMult(p) }); } } },
    { name: ['ลิงคลั่ง', 'Monkey Frenzy'], cd: 12, desc: ['ยิงรัวและวิ่งเร็วขึ้น 5 วินาที', 'Shoot and run faster for 5 seconds.'], icon: '<path d="M29 2 9 27h12l-4 19 22-27H26Z"/>',
      use: p => { sfx('laugh'); p.rapid = Math.max(p.rapid, 5); p.haste = Math.max(p.haste, 5); burst(p.x, p.y - 50, 20, '#ffd43b', 200, 8); } }],
  leo: [
    { name: ['ลูกซองจ่อหน้า', 'Point Blank'], cd: 5, desc: ['ยิงลูกซองเป็นพัดกว้าง ผีใกล้ ๆ กระเด็น', 'A wide shotgun blast that throws nearby ghosts back.'], icon: '<path d="M3 17h30v5H3ZM8 24h22v4H8ZM30 17l15 8v12h-6l-3-9h-6Z"/>',
      use: p => { sfx('shotgun'); shake(9); p.recoil = 1; for (let i = -4; i <= 4; i++) shot(p, 'slug', p.angle + i * 0.09, 950, 0.36, 18, { through: false, wide: 5, knock: 420 }); } },
    { name: ['ระเบิดแสง', 'Flashbang'], cd: 10, desc: ['ขว้างระเบิดแสง ผีในวงมึน 2.4 วินาที', 'Ghosts in the blast are stunned for 2.4 seconds.'], icon: '<path d="M18 14h12v5h3v25H15V19h3ZM17 6h12v6H17ZM31 7l8 6-2 8-3-1 1-5-5-4Z"/>',
      use: p => { sfx('throw'); const [x, y] = at(p, reach(p, 420)); lob('bomb', p.x, p.y, x, y, 0.4, { r: 185, dmg: 15 * damageMult(p), flash: true }); } }],
};
// รูปบอกระยะตอนลากเล็ง: cone พัด, line แนวตรง, spot จุดตก, self รอบตัว
const AIM = {
  tungtung: [{ cone: 1.15, r: 185 }, { line: 100, r: 430 }, { self: 400 }],
  tralalero: [{ cone: 0.95, r: 145 }, { cone: 0.45, r: 480 }, { line: 180, r: 760 }],
  bombardiro: [{ cone: 0.45, r: 540 }, { spot: 160, r: 400 }, { line: 480, r: 820 }],
  ballerina: [{ line: 90, r: 300, var: 110 }, { self: 410 }, { self: 215 }],
  patapim: [{ line: 74, r: 430 }, { self: 50 }, { self: 420 }],
  lirili: [{ self: 380 }, { self: 190 }, { self: 420 }],
  assassino: [{ cone: 0.32, r: 600 }, { spot: 140, r: 480 }, { self: 50 }],
  leo: [{ cone: 0.42, r: 340 }, { spot: 185, r: 420 }, { line: 200, r: 800 }],
  bananini: [{ spot: 140, r: 360 }, { self: 50 }, { self: 420 }],
};
export function aimShape(p, i, k) { const s = AIM[p.key][i]; return { ...s, d: s.spot ? Math.max(80, s.r * k) : s.var ? Math.max(s.var, s.r * k) : s.r }; }
export const KIT = Object.fromEntries(Object.entries(HEROES).map(([k, h]) => [k, [...EXTRA[k], { name: h.skill, desc: h.desc, cd: h.cd, use: ult }]]));
export const skillCooldown = (p, i) => KIT[p.key][i].cd * 0.9 ** p.up.cd * 0.96 ** levels(p.key)[4] * skillCd(skillLv(p.key, i));
export function useSkill(p, i) {
  if (!skillLv(p.key, i)) { if (!(p.nag > G.t)) { p.nag = G.t + 0.8; sfx('empty'); floatText(p.x, p.y - 120, tr(['ยังไม่ปลดล็อก', 'Locked']), '#ff8a94', 20); } return; }
  if (p.cds[i] > 0 || p.spin > 0 || p.rockets || p.slams > 0 || p.rush > 0) return;
  const s = KIT[p.key][i];
  p.cds[i] = save.cheat.cd ? 0.5 : skillCooldown(p, i); noise(420); p.skK = i < 2 ? skillDmg(skillLv(p.key, i)) : 1; s.use(p); p.skK = 1;
  if (i < 2) floatText(p.x, p.y - 135, tr(s.name), '#ffd08a', 20);
}

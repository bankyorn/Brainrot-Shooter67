// จังหวะหลอก: ไฟกะพริบ เงาวิ่งผ่าน เสียงกระซิบ รอยมือ ผีหลอกโผล่ ไม่ทำดาเมจ ไม่เกิดตอนกำลังสู้
import { tr } from './i18n.js';
import { PLACES, ENEMIES } from './config.js';
import { G, rand, dist, shake, clamp } from './state.js';
import { L, los, clip, roomAt } from './world.js';
import { save } from './save.js';
import { sfx } from './audio.js';

const pick = a => a[Math.floor(Math.random() * a.length)], calmEyes = matchMedia('(prefers-reduced-motion: reduce)');
export function resetScares() { Object.assign(G, { shades: [], face: null, flick: 0, prints: null, scare: { t: rand(16, 26), last: '', big: 45 } }); }
export function flicker(t) { if (save.scare) { G.flick = G.flickMax = Math.max(G.flick, t); sfx('switch', null, 0.5, 0.8); } }
// ไฟหรี่ลง 2-3 ครั้งช้า ๆ ไม่ใช่กะพริบถี่ คืนค่า 0-1 (1 = สว่างปกติ)
export const dimming = () => G.flick > 0 ? 1 - 0.85 * Math.max(0, Math.sin((G.flickMax - G.flick) * 8.5)) * Math.min(1, G.flick * 3) : 1;
const ghostly = () => { const k = pick(PLACES[G.map].lurk.filter(k => ENEMIES[k].h > 60)) || PLACES[G.map].lurk[0]; return { type: k, sprite: ENEMIES[k].sprite, h: ENEMIES[k].h * 1.15 }; };
const line = (p, a, d) => clip(p.x, p.y, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 40);
const WORDS = [['อย่าหันมา...', "Don't turn around..."], ['ข้างหลัง...', 'Behind you...'], ['กลับบ้านไม่ได้แล้ว...', "You can't go home..."], ['เห็นนะ...', 'I see you...'], ['อยู่ด้วยกันนะ...', 'Stay with us...'], ['หก... เจ็ด...', 'Six... seven...']];
const SCARES = {
  flicker(p) { // ไฟดับวูบ แล้วมีเงายืนอยู่ตรงขอบแสง
    flicker(2); const q = line(p, p.angle + rand(-0.5, 0.5), 300); if (dist(p, q) > 130) G.shades.push({ ...ghostly(), x: q.x, y: q.y, vx: 0, vy: 0, t: 0, wait: 0.5, life: 0.9, dark: true, face: q.x < p.x ? 1 : -1 }); return true;
  },
  runner(p) { // เงาวิ่งตัดผ่านหน้าไฟฉาย
    const s = Math.random() < 0.5 ? 1 : -1, m = line(p, p.angle, 210), d = dist(p, m); if (d < 110) return false;
    const a = p.angle + Math.PI / 2, A = line(m, a, 340 * s), B = line(m, a, -340 * s), w = dist(A, B); if (w < 260) return false;
    const v = 620; G.shades.push({ ...ghostly(), x: A.x, y: A.y, vx: (B.x - A.x) / w * v, vy: (B.y - A.y) / w * v, t: 0, life: w / v, dark: true, run: true, face: B.x > A.x ? 1 : -1 });
    sfx('air_heavy', A, 0.8, 0.7); sfx('breath', B, 0.8, 1.3); return true;
  },
  whisper(p) { // กระซิบข้างหู
    const s = Math.random() < 0.5 ? 1 : -1; sfx('whisper', { x: p.x + s * 420, y: p.y }, 1.5); G.texts.push({ x: p.x + s * 105, y: p.y - 60, text: tr(pick(WORDS)), color: '#d9b8bd', size: 21, life: 2.4 }); return true;
  },
  knock(p) { // ของใกล้ ๆ สั่นเหมือนมีอะไรอยู่ข้างใน
    const l = L.props.filter(o => !o.flat && o.h > 50 && !o.shake && dist(o, p) > 90 && dist(o, p) < 340 && los(p, { x: o.x, y: o.y + 24 })); if (!l.length) return false;
    const o = pick(l); o.shake = 1; G.scare.prop = { o, t: 1.3 }; sfx('knock', o, 1.3); return true;
  },
  hands(p) { // รอยมือเปื้อนเลือดคลานเข้ามาหา
    const a = p.angle + rand(-0.9, 0.9), q = line(p, a, 360), d = dist(p, q); if (d < 190) return false; G.prints = { x: q.x, y: q.y, n: 0, t: 0 }; return true;
  },
  behind(p) { // ผีหลอกโผล่ข้างหลังแล้วพุ่งทะลุตัว
    const q = line(p, p.angle + Math.PI, 150), d = dist(p, q); if (d < 90) return false;
    G.shades.push({ ...ghostly(), x: q.x, y: q.y, vx: (p.x - q.x) / 0.42, vy: (p.y - q.y) / 0.42, t: 0, life: 0.55, face: p.x > q.x ? 1 : -1, grow: 0.6 }); sfx('jump', q, 0.9); shake(9); return true;
  },
  face() { // หน้าผีเต็มจอแวบเดียว
    if (calmEyes.matches) return false; const k = PLACES[G.map].boss[G.floor - 1]; G.face = { type: k, sprite: ENEMIES[k].sprite, t: 0.75, max: 0.75 }; sfx('jump', null, 1); sfx('drum'); shake(8); return true;
  },
};
const BIG = ['behind', 'face'], SMALL = ['flicker', 'runner', 'runner', 'whisper', 'whisper', 'knock', 'hands'];
export function scare(k) { return SCARES[k](G.player); }
export function updateScares(dt) {
  const p = G.player, S = G.scare; if (!S) return;
  G.flick = Math.max(0, G.flick - dt);
  for (const s of G.shades) { if (s.wait > 0) { s.wait -= dt; continue; } s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; } G.shades = G.shades.filter(s => s.t < s.life);
  if (G.face && (G.face.t -= dt) <= 0) G.face = null;
  if (S.prop && (S.prop.t -= dt) <= 0) { S.prop.o.shake = 0; S.prop = null; }
  const h = G.prints; if (h && (h.t -= dt) <= 0) {
    h.t = 0.24; const d = dist(h, p), a = Math.atan2(p.y - h.y, p.x - h.x), s = h.n++ % 2 ? 1 : -1; if (d < 62 || h.n > 14) { G.prints = null; sfx('breath', null, 1.2, 1.1); shake(3); }
    else { G.stains.push({ x: h.x - Math.sin(a) * 11 * s, y: h.y + Math.cos(a) * 11 * s, r: 25, hand: a + Math.PI / 2 }); sfx('gore', h, 0.22, 1.3); h.x += Math.cos(a) * 34; h.y += Math.sin(a) * 34; }
  }
  if (!save.scare) return;
  S.big -= dt; const room = L.rooms[roomAt(p.x, p.y)]?.type;
  if ((S.t -= dt) > 0) return;
  if (G.sealed || G.freeze > 0 || G.black > 0 || room === 'start' || p.hide > 0 || G.enemies.some(e => e.mode === 'hunt' && dist(e, p) < 460)) { S.t = 2.5; return; } // กำลังสู้อยู่ ไม่หลอก
  const big = S.big <= 0 && Math.random() < 0.5, l = (big ? BIG : SMALL).filter(k => k !== S.last && !(k === 'face' && G.floor === 1 && S.faced)), k = pick(l);
  if (!scare(k)) { S.t = 1.5; return; }
  S.last = k; if (big) { S.big = 55; S.faced ||= k === 'face'; } S.t = clamp(rand(17, 34) - G.floor * 2, 12, 34);
}

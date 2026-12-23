// แขนของตัวละคร: ตัดจากภาพเดิมแล้วหมุนรอบไหล่ให้มือไปถึงด้ามอาวุธ
// ทุกค่าเป็นหน่วยโลก หันขวา จุดศูนย์อยู่ที่เท้า  at = ไหล่ [x, สูงจากพื้น], px = จุดไหล่ในภาพแขน, to = จากไหล่ถึงมือ, h = ความสูงภาพแขน
import { WEAPONS, GRIP } from './config.js';
export const RIG = {
  tungtung: {"near": {"at": [-13.1, 57.9], "px": [8.4, 3.9], "to": [-2.6, 28.6], "h": 40.6}, "far": {"at": [11.0, 48.2], "px": [1.0, 3.7], "to": [6.3, 18.9], "h": 27.8}, "chest": [3, 44]},
  tralalero: {"near": {"at": [-5.9, 45.0], "px": [13.3, 5.0], "to": [-9.5, 12.6], "h": 21.4}, "far": {"at": [20.8, 42.3], "px": [5.0, 3.4], "to": [6.5, 9.9], "h": 17.2}, "chest": [8, 32]},
  bombardiro: {"near": {"at": [1.0, 33.3], "px": [6.9, 3.0], "to": [0.8, 12.6], "h": 19.8}, "far": {"at": [19.5, 33.3], "px": [9.5, 5.2], "to": [1.4, 13.8], "h": 24.8}, "chest": [20, 27]},
  ballerina: {"near": {"at": [-6.5, 71.9], "px": [27.9, 4.7], "to": [-22.7, 15.8], "h": 27.7}, "far": {"at": [8.4, 74.9], "px": [1.7, 20.8], "to": [19.6, -16.3], "h": 25.1}, "chest": [4, 58]},
  patapim: {"near": {"at": [-13.9, 65.7], "px": [17.0, 6.1], "to": [-5.7, 35.9], "h": 53.9}, "far": {"at": [12.8, 57.2], "px": [3.5, 5.2], "to": [13.5, 24.1], "h": 38.8}, "chest": [4, 50]},
  lirili: {"near": {"at": [-18.8, 61.8], "px": [13.2, 7.7], "to": [-1.8, 30.0], "h": 48.0}, "far": {"at": [21.7, 56.8], "px": [10.6, 6.2], "to": [-1.4, 24.0], "h": 38.4, "copy": 1}, "chest": [6, 42]},
  assassino: {"near": {"at": [-11.4, 54.3], "px": [14.0, 6.2], "to": [-7.6, 22.7], "h": 37.6}, "far": {"at": [15.6, 50.3], "px": [3.1, 5.3], "to": [12.2, 14.3], "h": 25.6}, "chest": [5, 42]},
  bananini: {"near": {"at": [-8.8, 54.3], "px": [5.8, 5.8], "to": [1.3, 27.2], "h": 41.6}, "far": {"at": [24.6, 50.3], "px": [2.0, 3.1], "to": [2.7, 20.0], "h": 30.1}, "chest": [8, 46]},
  leo: {"near": {"at": [-13.5, 68.1], "px": [5.9, 7.6], "to": [34.0, -1.4], "h": 19.6}, "chest": [0, 60]},
};
// จุดจับ [x, y] เป็นสัดส่วนของภาพอาวุธ ตัวที่สองคือมืออีกข้าง (ไม่มี = ถือมือเดียว)
const FORE = { smg: [0.62, 0.44], shotgun: [0.6, 0.62], saw: [0.4, 0.22], crossbow: [0.62, 0.52], flame: [0.42, 0.7], bazooka: [0.57, 0.8], mortar: [0.38, 0.66] };
const HOLD = { knife: [[0.2, 0.5]], cleaver: [[0.22, 0.42]], sword: [[0.17, 0.42]], thor: [[0.32, 0.5]], durian: [[0.13, 0.48]],
  nailbat: [[0.1, 0.5], [0.25, 0.5]], katana: [[0.07, 0.3], [0.2, 0.36]], axe: [[0.13, 0.55], [0.4, 0.5]], hammer: [[0.14, 0.5], [0.4, 0.5]], spear: [[0.22, 0.43], [0.47, 0.43]], scythe: [[0.14, 0.24], [0.42, 0.22]] };
export const gripOf = k => HOLD[k] || [GRIP[k], FORE[k]];
const LOW = { flame: 0.34, bazooka: 0.42, mortar: 0.3, saw: 0.3, smg: 0.12 }; // ลีโอลดปืนใหญ่ลงไม่ให้บังหน้า
const DOWN = { bazooka: 11, mortar: 3, smg: 5 }; // ปืนที่ลำกล้องอยู่สูงกว่าด้ามมาก ถือต่ำลงให้เห็นหน้า
const len = a => Math.hypot(a.to[0], a.to[1]);
export const faceOf = p => (Math.cos(p.angle) >= 0 ? 1 : -1);
export const tilt = (a, face) => Math.atan2(Math.sin(a), Math.cos(a) * face); // มุมในกรอบที่ตัวละครหันขวา

// มือหลักอยู่ตรงไหน (หันขวา, y ลงล่าง) และอาวุธประชิดเอียงเท่าไร
export function handOf(p) {
  const R = RIG[p.key], w = WEAPONS[p.weapon], face = faceOf(p), f = tilt(p.angle, face), two = !!gripOf(p.weapon)[1], solo = !R.far;
  const arm = solo ? R.near : R.far, at = two && !solo ? [R.chest[0], (DOWN[p.weapon] || 0) - R.chest[1]] : [arm.at[0], -arm.at[1]], reach = two && !solo ? 14 : Math.min(26, Math.max(17, len(arm))) + (solo ? 8 : 0);
  const out = (a, d) => [at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d];
  if (!w.blade) {
    let r = reach; // เป้าอยู่ใกล้กว่าปลายปืน: หดแขนเข้ามา กระสุนจะได้ไม่เริ่มเลยเป้า
    if (p.aimAt) { const D = Math.hypot((p.aimAt[0] - p.x) * face - at[0], p.aimAt[1] - p.y - at[1]), far = r + w.w * (1 - GRIP[p.weapon][0]) + 34; if (D < far) r = Math.max(2, r - (far - D)); }
    const [x, y] = out(f + (solo ? LOW[p.weapon] || 0 : 0), r); return { x, y, face, f };
  }
  const s = p.sw, k = s ? 1 - s.t / s.dur : 1, e = 1 - (1 - k) ** 3;
  if (w.blade === 'stab') { const [x, y] = out(f, two && !solo ? 4 + (s ? Math.sin(k * Math.PI) * 44 : 0) : reach - 10 + (s ? Math.sin(k * Math.PI) * 30 : 0)); return { x, y, face, f, a: f }; }
  // ท่าพัก: แขนลดลง ปลายอาวุธชี้ขึ้น  ตอนเหวี่ยง: แขนนำอาวุธไปตามวง แล้วค่อย ๆ กลับมาท่าพัก
  const rest = -0.95, low = solo ? 0.2 : 0.55; let a = rest, h = low;
  if (s) {
    const dir = s.dir * face, m = Math.min(w.arc || 1, 1.7);
    a = w.blade === 'spin' ? e * Math.PI * 2 * dir : w.blade === 'smash' ? -2 + Math.min(1, k * 1.5) * 2.2 : (-m + e * m * 2) * dir; h = w.blade === 'spin' ? a : a * 0.75;
    const q = w.blade === 'spin' ? 0 : Math.max(0, (k - 0.72) / 0.28); a += (rest - a) * q; h += (low - h) * q;
  }
  const [x, y] = out(f + h, reach); return { x, y, face, f, a: f + a };
}

const KEY = 'brainrot-shooter-67';
const base = { best: 0, bestWave: 0, unlocked: ['tungtung'], endless: false, sound: true, shake: true, lock: false, hero: 'tungtung', lang: 'th', xp: 0, seen: {}, map: 'village', cleared: {}, bank: 0, guns: ['pistol'], gun: 'pistol' };
let stored = {};
try { stored = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* ใช้ค่าเริ่มต้น */ }
export const save = { ...base, ...stored };
// เซฟเก่าก่อนมีกระเป๋าเงิน: แปลงคะแนนเดิมเป็นเหรียญให้
if (stored.bank === undefined) save.bank = Math.min(1500, Math.round(save.xp / 15));
save.guns = [...save.guns]; save.cleared = { ...save.cleared };
export function store() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* โหมดส่วนตัวอาจบันทึกไม่ได้ */ }
}
export function unlock(hero) {
  if (save.unlocked.includes(hero)) return false;
  save.unlocked.push(hero); store();
  return true;
}

const KEY = 'brainrot-shooter-67';
const base = { best: 0, bestWave: 0, unlocked: ['tungtung'], endless: false, sound: true, shake: true, hero: 'tungtung', lang: 'th', xp: 0, seen: {}, map: 'village', cleared: {} };
let stored = {};
try { stored = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* ใช้ค่าเริ่มต้น */ }
export const save = { ...base, ...stored };
save.cleared = { ...save.cleared };
export function store() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* โหมดส่วนตัวอาจบันทึกไม่ได้ */ }
}
export function unlock(hero) {
  if (save.unlocked.includes(hero)) return false;
  save.unlocked.push(hero); store();
  return true;
}

const KEY = 'brainrot-67-escape';
const base = { run: null, bestTime: 0, clears: 0, vol: 7, shake: true, lock: false, scare: true, hero: 'tungtung', lang: 'th', seen: {}, souls: 0, smooth: false, res: 0, tree: {}, map: 'village', best: {}, coins: 0, owned: null, blades: ['knife'], blade: 'knife', mode: 'hunt', waves: {}, wrun: null, told: {}, notes: {}, kits: {}, cheat: {} };
let stored = {};
try { stored = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* ใช้ค่าเริ่มต้น */ }
export const save = { ...base, ...stored };
if (stored.vol === undefined && stored.sound === false) save.vol = 0; delete save.sound; delete save.song; delete save.pace; // เซฟเก่าที่เคยปิดเสียงไว้
save.vol = Math.max(0, Math.min(10, Math.round(+save.vol) || 0));
if (save.bestTime && !save.best.hospital) save.best.hospital = { n: save.clears, t: save.bestTime }; // เซฟเก่ามีแผนที่เดียว
// เซฟเก่า: ตัวละครที่เคยอัพพลังไว้ถือว่ามีแล้ว ที่เหลือซื้อจากร้าน
if (!Array.isArray(save.owned)) save.owned = ['tungtung', ...Object.keys(save.tree).filter(k => k !== 'tungtung' && save.tree[k].some(v => v > 0))];
if (!save.owned.includes(save.hero)) save.hero = 'tungtung';
if (!Array.isArray(save.blades)) save.blades = ['knife']; if (!save.blades.includes(save.blade)) save.blade = 'knife';
export function store() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* โหมดส่วนตัวอาจบันทึกไม่ได้ */ }
}

// สายพลังของแต่ละตัวละคร: 6 ช่อง ต้องอัพเรียงกัน ใช้วิญญาณที่ได้จากการฆ่าผี และเก็บไว้ถาวรแม้ตาย
import { HEROES } from './config.js';
import { save, store } from './save.js';
export const NODES = [
  { id: 'hp', name: ['ร่างกาย', 'Body'], desc: ['HP สูงสุดเพิ่มขึ้น 10 ต่อเลเวล', 'Raises max HP by 10 per level.'], cost: [10, 15, 20], per: l => '+' + l * 10 + ' HP' },
  { id: 's0', skill: 0, cost: [50, 90, 140] },
  { id: 'dmg', name: ['พลังโจมตี', 'Power'], desc: ['อาวุธและสกิลทุกอย่างแรงขึ้น 6% ต่อเลเวล', 'Every weapon and skill hits 6% harder per level.'], cost: [35, 45, 60], per: l => '+' + l * 6 + '%' },
  { id: 's1', skill: 1, cost: [100, 150, 200] },
  { id: 'spd', name: ['ความว่องไว', 'Agility'], desc: ['วิ่งเร็วขึ้น 3% และคูลดาวน์สกิลสั้นลง 4% ต่อเลเวล', 'Run 3% faster and cut skill cooldowns by 4% per level.'], cost: [60, 75, 90], per: l => `+${l * 3}% / -${l * 4}%` },
  { id: 'ult', skill: 2, cost: [200, 280, 380] },
];
export const MAX = 3;
export const levels = key => (save.tree[key] ??= [0, 0, 0, 0, 0, 0]);
export const skillLv = (key, i) => levels(key)[i * 2 + 1];
export const total = key => levels(key).reduce((a, b) => a + b);
// ช่องถัดไปเปิดเมื่อช่องก่อนหน้าพร้อม: ค่าพลังต้องเต็ม สกิลแค่ปลดล็อกก็พอ
export const opened = (key, n) => n === 0 || levels(key)[n - 1] >= (NODES[n - 1].skill === undefined ? MAX : 1);
export function state(key, n) {
  const l = levels(key)[n], cost = NODES[n].cost[l];
  return l >= MAX ? 'max' : !opened(key, n) ? 'locked' : save.souls < cost ? 'poor' : 'ready';
}
export const anyReady = key => NODES.some((_, n) => state(key, n) === 'ready');
export function buy(key, n) {
  if (state(key, n) !== 'ready') return false;
  save.souls -= NODES[n].cost[levels(key)[n]]; levels(key)[n]++; store(); return true;
}
export const skillDmg = l => 1 + 0.25 * Math.max(0, l - 1);
export const skillCd = l => 0.92 ** Math.max(0, l - 1);
export const baseHp = (key, up = 0) => HEROES[key].hp + levels(key)[0] * 10 + up * 20;

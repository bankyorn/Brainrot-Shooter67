// ค่าสมดุลทั้งหมดของเกมอยู่ในไฟล์นี้
export const MAP = { w: 2400, h: 1800 };
export const FINAL_WAVE = 10;
export const MAX_ALIVE = 60;
export const GUN_Z = 34; // ความสูงของปืนเหนือพื้น

export const HEROES = {
  tungtung: { name: 'Tung Tung Tung Sahur', sprite: 'player_tungtung', h: 98, hp: 100, speed: 215,
    skill: 'ตุง ตุง ตุง!', desc: 'ฟาดไม้ 3 จังหวะ กระแทกผีรอบตัว', cd: 12 },
  tralalero: { name: 'Tralalero Tralala', sprite: 'player_tralalero', h: 82, hp: 80, speed: 265,
    skill: 'Sneaker Rush', desc: 'พุ่งชนทะลุฝูงผี ไม่โดนดาเมจ', cd: 12, lock: 'ผ่าน wave 5' },
  bombardiro: { name: 'Bombardiro Crocodilo', sprite: 'player_bombardiro', h: 80, hp: 140, speed: 180,
    skill: 'Air Strike', desc: 'ทิ้งระเบิดเป็นแนวยาว', cd: 12, lock: 'ชนะบอส wave 10' },
};

export const WEAPONS = {
  pistol:  { name: 'ปืนพก', sprite: 'weapon_pistol', w: 40, dmg: 12, rate: 4, mag: 12, reserve: Infinity, reload: 0.9, speed: 820, spread: 0.03, pellets: 1, range: 700, price: 0, shake: 1.5, knock: 60 },
  smg:     { name: 'ปืนกล', sprite: 'weapon_smg', w: 58, dmg: 9, rate: 11, mag: 40, reserve: 240, reload: 1.3, speed: 900, spread: 0.09, pellets: 1, range: 700, price: 150, shake: 1.5, knock: 35 },
  shotgun: { name: 'ลูกซอง', sprite: 'weapon_shotgun', w: 72, dmg: 9, rate: 1.3, mag: 6, reserve: 42, reload: 1.4, speed: 800, spread: 0.2, pellets: 7, range: 380, price: 250, shake: 5, knock: 130 },
  bazooka: { name: 'บาซูก้ารองเท้าแตะ', sprite: 'weapon_slipper_bazooka', w: 84, dmg: 90, rate: 0.8, mag: 3, reserve: 15, reload: 1.8, speed: 520, spread: 0, pellets: 1, range: 800, price: 500, shake: 6, knock: 0, blast: 115 },
};
export const WEAPON_KEYS = Object.keys(WEAPONS);

export const ENEMIES = {
  ghost:     { name: 'ผีผ้าขาว', sprite: 'enemy_ghost', h: 74, r: 24, hp: 25, speed: 72, dmg: 10, coin: 2, score: 10, from: 1, weight: 10, floats: true },
  kuman:     { name: 'กุมาร', sprite: 'enemy_kuman', h: 58, r: 17, hp: 15, speed: 160, dmg: 7, coin: 2, score: 15, from: 2, weight: 7 },
  krasue:    { name: 'กระสือ', sprite: 'enemy_krasue', h: 74, r: 24, hp: 35, speed: 110, dmg: 8, shot: 10, coin: 4, score: 25, from: 3, weight: 4, floats: true },
  jiangshi:  { name: 'ผีจีน', sprite: 'enemy_jiangshi', h: 88, r: 23, hp: 60, speed: 330, dmg: 14, coin: 5, score: 30, from: 4, weight: 4 },
  pret:      { name: 'เปรต', sprite: 'enemy_pret', h: 180, r: 34, hp: 180, speed: 52, dmg: 24, coin: 12, score: 80, from: 6, weight: 1.5 },
  phitakhon: { name: 'ผีตาโขนยักษ์', sprite: 'boss_phitakhon', h: 200, r: 52, hp: 1400, speed: 95, dmg: 20, coin: 100, score: 1000, boss: true },
  king:      { name: 'ราชาผี 67', sprite: 'boss_king67', h: 240, r: 70, hp: 2600, speed: 80, dmg: 22, shot: 12, coin: 200, score: 6700, boss: true, floats: true },
};

export const waveCount = w => 8 + 5 * w;
export const hpScale = w => 1 + 0.08 * (w - 1);
export const bossFor = w => (w % 10 === 0 ? 'king' : w % 5 === 0 ? 'phitakhon' : null);

export const COMBO = { window: 3, step: 8, maxMult: 5, special: 67, specialTime: 6.7 };
export const DASH = { time: 0.18, speed: 900, cd: 1.6 };

export const UPGRADES = {
  dmg:   { name: 'ดาเมจ +15%', icon: '💥', price: 70, max: 8 },
  speed: { name: 'ความเร็ว +6%', icon: '👟', price: 50, max: 5 },
  hp:    { name: 'HP สูงสุด +20', icon: '❤️', price: 60, max: 6 },
  cd:    { name: 'คูลดาวน์สกิล -10%', icon: '⏱️', price: 60, max: 5 },
};
export const upgradePrice = (k, lv) => Math.round(UPGRADES[k].price * 1.45 ** lv / 5) * 5;

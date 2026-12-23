// ค่าสมดุลทั้งหมดของเกมอยู่ในไฟล์นี้
export const MAP = { w: 2400, h: 1800 }; // ขนาดเปลี่ยนตามผังแต่ละด่าน
export const MAX_ALIVE = 70;
export const MOVE_K = 1.08; // ตัวคูณความเร็วเดินของทุกตัวละคร
// จุดที่มือจับปืนในรูปปืน [x, y] และแนวลำกล้อง (สัดส่วนของรูป) ตัวท้ายคือสูง/กว้างของรูป
export const GRIP = { pistol: [0.17, 0.62, 0.2, 0.781], smg: [0.13, 0.65, 0.27, 0.765], shotgun: [0.27, 0.5, 0.4, 0.307], saw: [0.1, 0.62, 0.72, 0.345], crossbow: [0.36, 0.6, 0.38, 0.436], flame: [0.07, 0.72, 0.42, 0.377], bazooka: [0.32, 0.8, 0.4, 0.524], mortar: [0.14, 0.76, 0.45, 0.484] };
export const GUN_Z = 34; // ความสูงของปืนเหนือพื้น

export const HEROES = {
  tungtung: { bio: ['ท่อนไม้มีชีวิตที่ตื่นมาตีกลองปลุกคนกินข้าวก่อนฟ้าสาง คืนนี้ไม่มีใครตื่น มีแต่ผี', 'A living log who drums the village awake before dawn. Tonight nobody woke up. Only the ghosts did.'],
    name: 'Tung Tung Tung Sahur', sprite: 'player_tungtung', h: 98, hp: 100, speed: 215,
    skill: ['ตุง ตุง ตุง!', 'TUNG TUNG TUNG!'], desc: ['ฟาดพื้น 7 จังหวะไล่กระแทกทั้งห้อง จังหวะสุดท้ายแรงสุด', 'Seven slams that shake the whole room. The last one hits hardest.'], cd: 45 },
  tralalero: { bio: ['ฉลามใส่รองเท้าผ้าใบที่วิ่งเร็วกว่าความตาย เลือดน้อย แต่จับตัวไม่ทัน', 'A shark in sneakers who outruns death itself. Fragile, but good luck catching him.'],
    name: 'Tralalero Tralala', sprite: 'player_tralalero', h: 82, hp: 80, speed: 265,
    skill: 'Sneaker Rush', desc: ['พุ่งชน 2.4 วินาที ชนซ้ำได้ ไม่โดนดาเมจ และได้เลือดทุกตัวที่ชน', 'Charge for 2.4 seconds, hitting again and again. No damage taken, and every hit heals.'], cd: 42 },
  bombardiro: { bio: ['ครึ่งจระเข้ครึ่งเครื่องบินทิ้งระเบิด ช้าแต่อึด และไม่เคยถามก่อนทิ้ง', 'Half crocodile, half bomber. Slow, tough, and never asks before dropping.'],
    name: 'Bombardiro Crocodilo', sprite: 'player_bombardiro', h: 80, hp: 140, speed: 180,
    skill: 'Air Strike', desc: ['ปูพรมระเบิด 30 ลูกเป็นแนวกว้าง ผีที่รอดติดไฟ', 'Carpet-bomb a wide lane with 30 bombs. Survivors burn.'], cd: 45 },
  ballerina: { bio: ['นักบัลเลต์หัวถ้วยกาแฟที่เต้นอยู่บนเวทีร้าง ผู้ชมทุกคนตายไปนานแล้ว', 'A coffee-cup ballerina still dancing on an empty stage. Her audience died long ago.'],
    name: 'Ballerina Cappuccina', sprite: 'player_ballerina', h: 104, hp: 75, speed: 255,
    skill: 'Danse Macabre', desc: ['หมุนฟัน 4.5 วินาที ดูดผีเข้ามา ปัดกระสุน ไม่โดนดาเมจ', 'Spin for 4.5 seconds, pulling ghosts in and shredding bullets. No damage taken.'], cd: 45 },
  patapim: { bio: ['ครึ่งลิงครึ่งต้นไม้ รากของเขาหยั่งลงไปถึงหลุมศพทุกหลุม', 'Half monkey, half tree. His roots reach down into every grave.'],
    name: 'Brr Brr Patapim', sprite: 'player_patapim', h: 104, hp: 160, speed: 178,
    skill: 'Root Trap', desc: ['รากไม้ตรึงผีทั้งจอ 5 วินาที แทงซ้ำ 5 ครั้ง พร้อมเกราะกันดาเมจ', 'Roots pin everything on screen for 5 seconds and stab 5 times while bark shields you.'], cd: 50 },
  lirili: { bio: ['ช้างกระบองเพชรใส่รองเท้าแตะ เดินช้าเพราะเวลารอเขาอยู่', 'A cactus elephant in sandals. He walks slowly because time waits for him.'],
    name: 'Lirilì Larilà', sprite: 'player_lirili', h: 100, hp: 125, speed: 192,
    skill: 'Time Stop', desc: ['หยุดเวลา 6 วินาที ระหว่างนั้นผีโดนดาเมจ 2.5 เท่าและเลือดไหลไม่หยุด', 'Freeze time for 6 seconds. Frozen ghosts bleed and take 2.5x damage.'], cd: 50 },
  assassino: { bio: ['นินจาถ้วยกาแฟ ไม่มีใครเคยเห็นหน้า เพราะคนที่เห็นไม่รอด', 'A coffee-cup ninja. Nobody who saw his face lived to describe it.'],
    name: 'Cappuccino Assassino', sprite: 'player_assassino', h: 98, hp: 80, speed: 248,
    skill: 'Shadow Step', desc: ['ฟันผีทุกตัวที่เห็น แล้วหายตัว 6 วินาที ทุกการโจมตีแรง 4 เท่า', 'Cut every ghost in sight, then vanish for 6 seconds. Every attack deals 4x damage.'], cd: 48 },
  bananini: { bio: ['ลิงในเปลือกกล้วยที่ยิ้มตลอดเวลา แม้ตอนที่ไม่มีอะไรน่ายิ้มเลย', 'A chimp in a banana peel who never stops grinning, even when he should.'],
    name: 'Chimpanzini Bananini', sprite: 'player_bananini', h: 98, hp: 105, speed: 220,
    skill: 'Banana Barrage', desc: ['ฝนกล้วยระเบิด 36 ลูกรอบตัว 3 ชั้น', 'A storm of 36 exploding bananas in three rings around you.'], cd: 45 },
  leo: { bio: ['เจ้าหน้าที่มือใหม่ที่ถูกส่งมาทำงานวันแรกในคืนที่แย่ที่สุด เจอผีมาเยอะจนไม่ตกใจแล้ว', 'A rookie agent whose first day on the job was the worst night possible. Ghosts no longer impress him.'],
    name: 'Leo Kennady', sprite: 'player_leo', h: 104, hp: 100, speed: 225,
    skill: ['จรวดปิดเกม', 'Last Rocket'], desc: ['ยิงจรวดยักษ์ 5 ลูกรวด หันเล็งระหว่างยิงได้', 'Fire five huge rockets in a row. You can turn while firing.'], cd: 45 },
};

export const WEAPONS = {
  knife:   { name: ['มีดทื่อขึ้นสนิม', 'Rusty Dull Knife'], sprite: 'melee_knife', blade: 'swing', w: 50, dmg: 14, rate: 3, range: 74, arc: 0.7, knock: 60, shake: 1, tip: ['อาวุธเริ่มต้น กากที่สุดในเกม เจออะไรดีกว่าก็ทิ้งได้เลย', 'Your starting weapon and the worst one. Drop it for anything better.'] },
  pistol:  { name: ['ปืนพก', 'Pistol'], sprite: 'weapon_pistol', w: 40, dmg: 12, rate: 4, mag: 12, reserve: Infinity, reload: 0.9, speed: 820, spread: 0.012, pellets: 1, range: 700, price: 0, shake: 1.5, knock: 60 },
  smg:     { name: ['ปืนกล', 'SMG'], sprite: 'weapon_smg', w: 58, dmg: 9, rate: 11, mag: 40, reserve: 240, reload: 1.3, speed: 900, spread: 0.04, pellets: 1, range: 700, price: 90, shake: 1.5, knock: 35 },
  shotgun: { name: ['ลูกซอง', 'Shotgun'], sprite: 'weapon_shotgun', w: 72, dmg: 9, rate: 1.3, mag: 6, reserve: 42, reload: 1.4, speed: 800, spread: 0.2, pellets: 7, range: 380, price: 150, shake: 5, knock: 130 },
  saw:     { name: ['เลื่อยไฟฟ้า', 'Chainsaw'], sprite: 'weapon_chainsaw', w: 86, dmg: 11, rate: 10, mag: 120, reserve: 360, reload: 1.2, speed: 0, spread: 0, pellets: 1, range: 95, price: 120, shake: 2.5, knock: 45, melee: true },
  crossbow:{ name: ['หน้าไม้ลงอาคม', 'Cursed Crossbow'], sprite: 'weapon_crossbow', w: 84, dmg: 62, rate: 1.7, mag: 5, reserve: 50, reload: 1.3, speed: 1100, spread: 0, pellets: 1, range: 1000, price: 180, shake: 3, knock: 160, pierce: true },
  flame:   { name: ['ปืนพ่นไฟ', 'Flamethrower'], sprite: 'weapon_flamethrower', w: 88, dmg: 4, rate: 18, mag: 90, reserve: 360, reload: 1.6, speed: 430, spread: 0.13, pellets: 1, range: 270, price: 240, shake: 0.6, knock: 10, pierce: true, flame: true },
  bazooka: { name: ['บาซูก้ารองเท้าแตะ', 'Slipper Bazooka'], sprite: 'weapon_slipper_bazooka', w: 84, dmg: 90, rate: 0.8, mag: 3, reserve: 15, reload: 1.8, speed: 520, spread: 0, pellets: 1, range: 800, price: 300, shake: 6, knock: 0, blast: 115 },
  mortar:  { name: ['ครกส้มตำ', 'Som Tam Mortar'], sprite: 'weapon_mortar', w: 74, dmg: 150, rate: 0.7, mag: 2, reserve: 16, reload: 1.7, speed: 0, spread: 0, pellets: 1, range: 520, price: 360, shake: 8, knock: 0, blast: 165, lob: true },
  // อาวุธประชิด: ไม่ใช้กระสุน ฟันปัดกระสุนผีได้ ถืออยู่รับดาเมจน้อยลง
  // blade = ท่า (swing กวาด, stab แทง, smash ทุบ, punch ชก, spin เหวี่ยงรอบตัว)  arc = ครึ่งมุมกวาด (เรเดียน)
  cleaver: { name: ['มีดปังตอ', 'Cleaver'], sprite: 'melee_cleaver', blade: 'swing', w: 56, dmg: 24, rate: 4.2, range: 82, arc: 0.8, knock: 70, crit: 0.3, shake: 1.5, tip: ['ฟันไว ติดคริบ่อย', 'Fast, with frequent critical hits.'] },
  gloves:  { name: ['นวมมวยไทย', 'Muay Thai Gloves'], sprite: 'melee_gloves', blade: 'punch', w: 46, dmg: 20, rate: 5.6, range: 80, arc: 0.7, knock: 190, lunge: 26, shake: 1.5, tip: ['รัวหมัดเร็วที่สุด ผีถอยทุกหมัด', 'The fastest. Every punch pushes ghosts back.'] },
  nailbat: { name: ['ไม้เบสบอลตะปู', 'Nail Bat'], sprite: 'melee_nailbat', blade: 'swing', w: 92, dmg: 40, rate: 2.3, range: 104, arc: 1.15, knock: 430, shake: 4, tip: ['หวดผีกระเด็นไกล', 'Sends ghosts flying.'] },
  sword:   { name: ['ดาบไทย', 'Thai Sword'], sprite: 'melee_sword', blade: 'swing', w: 104, dmg: 40, rate: 2.7, range: 112, arc: 1.2, knock: 120, shake: 2.5, tip: ['สมดุล ฟันได้กว้าง', 'Balanced, with a wide cut.'] },
  katana:  { name: ['คาตานะ', 'Katana'], sprite: 'melee_katana', blade: 'swing', w: 116, dmg: 46, rate: 2.9, range: 124, arc: 1.05, knock: 90, crit: 0.2, lunge: 46, shake: 3, tip: ['พุ่งฟัน คมและไกล', 'Dashes into each slash. Long and sharp.'] },
  axe:     { name: ['ขวานดับเพลิง', 'Fire Axe'], sprite: 'melee_axe', blade: 'swing', w: 100, dmg: 88, rate: 1.4, range: 110, arc: 0.95, knock: 280, wind: 0.09, shake: 6, tip: ['หนัก แรงต่อครั้งสูง', 'Heavy, with big damage per hit.'] },
  hammer:  { name: ['ค้อนปอนด์', 'Sledgehammer'], sprite: 'melee_hammer', blade: 'smash', w: 108, dmg: 118, rate: 0.95, range: 84, blast: 100, knock: 240, stun: 0.9, wind: 0.16, shake: 10, tip: ['ทุบพื้นเป็นวง ผีมึน', 'Slams an area and stuns ghosts.'] },
  spear:   { name: ['หอกยันต์', 'Talisman Spear'], sprite: 'melee_spear', blade: 'stab', w: 150, dmg: 50, rate: 2.2, range: 185, wide: 30, knock: 170, shake: 2.5, tip: ['แทงไกลสุด ทะลุทั้งแถว', 'The longest reach. Pierces the whole line.'] },
  scythe:  { name: ['เคียวยมทูต', 'Reaper Scythe'], sprite: 'melee_scythe', blade: 'swing', w: 124, dmg: 74, rate: 1.55, range: 136, arc: 1.9, knock: 130, wind: 0.06, shake: 5, tip: ['กวาดเกือบรอบตัว เหมาะกับฝูง', 'Sweeps almost all around you.'] },
  thor:    { name: ['ค้อนธอร์', "Thor's Hammer"], sprite: 'melee_thor', blade: 'smash', min: 3, w: 104, dmg: 112, rate: 1.25, range: 92, blast: 112, knock: 300, stun: 1.1, wind: 0.12, shake: 11, chain: 5, tip: ['Legendary เท่านั้น ทุบแล้วสายฟ้าฟาดต่อไปหาผีอีก 5 ตัว', 'Legendary only. Each slam chains lightning to 5 more ghosts.'] },
  durian:  { name: ['ทุเรียนติดโซ่', 'Durian Flail'], sprite: 'melee_durian', blade: 'spin', w: 118, dmg: 64, rate: 1.4, range: 132, arc: 3.2, knock: 330, shake: 5, tip: ['เหวี่ยงรอบตัว ไม่มีใครเข้าใกล้ได้', 'Spins all the way around you.'] },
};
for (const w of Object.values(WEAPONS)) if (w.blade) Object.assign(w, { mag: 1, reserve: 0, reload: 0.1, pellets: 1 });
// ระดับอาวุธ: ตัวคูณดาเมจ ความเร็วโจมตี และขนาดแม็ก
export const RARITY = [
  { name: 'Common', color: '#b3bac0', dmg: 1, rate: 1, mag: 1 },
  { name: 'Rare', color: '#3fa9ff', dmg: 1.25, rate: 1.05, mag: 1.15 },
  { name: 'Epic', color: '#bb66ff', dmg: 1.5, rate: 1.1, mag: 1.3 },
  { name: 'Legendary', color: '#ffc22e', dmg: 1.85, rate: 1.15, mag: 1.5 },
];
// เสียงของแต่ละอาวุธ: air = ตอนเหวี่ยง, hit = ตอนโดนผี, draw = ตอนหยิบ, load = ตอนรีโหลด, k = ความเร็วเสียง (ต่ำ = หนัก)
export const SOUND = {
  knife: { air: 'air_small', hit: 'slash', draw: 'eq_blade', k: 1.12 }, cleaver: { air: 'air_blade', hit: 'chop', draw: 'eq_blade', k: 1.15 }, gloves: { air: 'air_fist', hit: 'punch', draw: 'eq_glove' },
  nailbat: { air: 'air_heavy', hit: 'bat', draw: 'eq_heavy', k: 1.25 }, sword: { air: 'air_blade', hit: 'slash', draw: 'eq_blade' }, katana: { air: 'air_blade', hit: 'slash', draw: 'eq_blade', k: 1.1 },
  axe: { air: 'air_heavy', hit: 'chop', draw: 'eq_heavy', k: 0.95 }, hammer: { air: 'air_heavy', hit: 'clang', draw: 'eq_heavy', k: 0.82 }, spear: { air: 'air_small', hit: 'stab', draw: 'eq_blade', k: 0.8 },
  scythe: { air: 'air_blade', hit: 'slash', draw: 'eq_blade', k: 0.75 }, thor: { air: 'air_heavy', hit: 'clang', draw: 'eq_heavy', k: 0.95 }, durian: { air: 'chain', hit: 'bat', draw: 'chain', k: 0.9 },
  bash: { air: 'air_heavy', hit: 'bat', k: 1.3 }, saw: { draw: 'sawstart' }, shotgun: { draw: 'eq_heavy', load: 'reload_shell' }, crossbow: { draw: 'eq_heavy', load: 'reload_bow' },
  flame: { draw: 'eq_heavy', load: 'reload_heavy' }, bazooka: { draw: 'eq_heavy', load: 'reload_heavy' }, mortar: { draw: 'eq_heavy', load: 'reload_heavy' },
};
// กระสุนหมดทุกกระบอกและไม่มีอาวุธประชิด: เอาปืนฟาดแทน
export const BASH = { blade: 'swing', dmg: 11, rate: 2.2, range: 78, arc: 0.8, knock: 170, shake: 1.5 };
export const magOf = (k, r = 0) => Math.round(WEAPONS[k].mag * (WEAPONS[k].blade ? 1 : RARITY[r].mag));
export const reserveOf = (k, r = 0) => WEAPONS[k].reserve === Infinity ? Infinity : Math.round(WEAPONS[k].reserve * RARITY[r].mag);
export const loot = (k, r = 0, fill = 0.35) => ({ mag: magOf(k, r), reserve: Math.round(reserveOf(k, r) * fill), r });
// โอกาสได้แต่ละระดับ [common, rare, epic, legendary] ตามด่าน 1-5 (โซนหลัง ๆ ขยับไปทางด่านถัดไป)
export const RARE_ODDS = {
  box: [[95, 5, 0, 0], [76, 22, 2, 0], [54, 37, 8.5, 0.5], [34, 46, 18, 2], [18, 46, 30, 6]],
  rare: [[55, 43, 2, 0], [18, 68, 14, 0], [0, 66, 31, 3], [0, 42, 50, 8], [0, 20, 62, 18]],
  boss: [[30, 64, 6, 0], [0, 68, 31, 1], [0, 42, 52, 6], [0, 18, 66, 16], [0, 0, 68, 32]],
};
// ระดับของด่านแบบทศนิยม 0-4 ใช้ไล่ความดีของของดรอป
export const lootTier = (m, f) => Math.min(4, stageNo(m) + (f - 1) * 0.3);
export const blend = (rows, t) => { const i = Math.floor(t), k = t - i, a = rows[i], b = rows[Math.min(4, i + 1)]; return Array.isArray(a) ? a.map((v, n) => v + (b[n] - v) * k) : a + (b - a) * k; };
export const WEAPON_KEYS = Object.keys(WEAPONS);

export const ENEMIES = {
  ghost:     { bio: ['ลอยช้า ๆ แต่ไม่เคยหยุดตาม', 'Slow, but it never stops following.'],
    name: ['ผีผ้าขาว', 'Sheet Ghost'], sprite: 'enemy_ghost', voice: 'moan', h: 74, r: 24, hp: 60, speed: 112, dmg: 14, coin: 2, score: 10, floats: true },
  kuman:     { bio: ['วิ่งซิกแซกมาเป็นฝูง ตายแล้วเป็นเถ้า', 'Zigzags in packs and crumbles to ash.'],
    name: ['กุมาร', 'Kuman'], sprite: 'enemy_kuman', voice: 'ash', h: 58, r: 17, hp: 36, speed: 165, dmg: 9, coin: 2, score: 15, pack: 3 },
  krasue:    { bio: ['รักษาระยะแล้วพ่นลูกไฟ', 'Keeps its distance and spits fire.'],
    name: ['กระสือ', 'Krasue'], sprite: 'enemy_krasue', voice: 'scream', h: 74, r: 24, hp: 72, speed: 115, dmg: 11, shot: 12, coin: 4, score: 25, floats: true },
  jiangshi:  { bio: ['หยุดนิ่ง แล้วกระโดดใส่ในพริบตา', 'Stands still, then leaps at you.'],
    name: ['ผีจีน', 'Jiangshi'], sprite: 'enemy_jiangshi', voice: 'zombie', h: 88, r: 23, hp: 120, speed: 350, dmg: 17, coin: 5, score: 30 },
  pret:      { bio: ['ตัวสูงใหญ่ ทุบพื้นเป็นวงกว้าง ดูวงแดงให้ดี', 'Towering. Watch for the red circle before it slams.'],
    name: ['เปรต', 'Pret'], sprite: 'enemy_pret', voice: 'ogre', h: 180, r: 34, hp: 360, speed: 74, dmg: 28, coin: 12, score: 80 },
  pob:       { bio: ['ผีกินตับ ย่อตัวแล้วพุ่งกัด กัดโดนแล้วเลือดมันเพิ่ม', 'A liver-eater. It crouches, lunges, and heals when it bites.'],
    name: ['ผีปอบ', 'Phi Pob'], sprite: 'enemy_pob', h: 92, r: 24, hp: 108, speed: 135, dmg: 17, coin: 5, score: 30, voice: 'zombie' },
  dancer:    { bio: ['รำวนรอบตัวเรา แล้วซัดกลีบบัวเป็นพัด', 'Circles you while dancing, then flings a fan of petals.'],
    name: ['นางรำผี', 'Ghost Dancer'], sprite: 'enemy_dancer', h: 104, r: 22, hp: 96, speed: 130, dmg: 12, shot: 11, coin: 5, score: 35, floats: true, voice: 'scream' },
  nurse:     { bio: ['ขว้างเข็มฉีดยา โดนแล้วเดินช้าลง', 'Throws syringes that slow you down.'],
    name: ['พยาบาลไร้หน้า', 'Faceless Nurse'], sprite: 'enemy_nurse', h: 96, r: 22, hp: 108, speed: 112, dmg: 14, shot: 12, coin: 5, score: 35, voice: 'scream' },
  crawler:   { bio: ['คลานเร็วกว่าคนวิ่ง และมาเป็นคู่', 'Crawls faster than you can run, and never alone.'],
    name: ['คนไข้คลาน', 'Crawling Patient'], sprite: 'enemy_crawler', h: 62, r: 26, hp: 48, speed: 200, dmg: 12, coin: 3, score: 20, pack: 2, voice: 'zombie' },
  clown:     { bio: ['โยนระเบิด ตายแล้วระเบิดตัวเองด้วย ล่อให้มันระเบิดใส่ผีตัวอื่นได้', 'Lobs bombs and explodes when killed. Make it blow up its friends.'],
    name: ['ตัวตลกผี', 'Ghost Clown'], sprite: 'enemy_clown', h: 98, r: 26, hp: 120, speed: 85, dmg: 12, shot: 18, coin: 6, score: 40, voice: 'laugh' },
  doll:      { bio: ['หยุดนิ่งเมื่อโดนไฟฉายส่อง อย่าหันหลังให้มัน', 'Freezes in your flashlight. Never turn your back on it.'],
    name: ['ตุ๊กตาเชิดผี', 'Cursed Marionette'], sprite: 'enemy_doll', h: 92, r: 20, hp: 84, speed: 235, dmg: 13, coin: 5, score: 35, floats: true, voice: 'wood', wood: true },
  prai:      { bio: ['ดำลงไปแล้วโผล่ใต้เท้าเรา เห็นวงน้ำให้รีบหนี', 'Dives, then rises under your feet. Run from the ripples.'],
    name: ['ผีพราย', 'Drowned Prai'], sprite: 'enemy_prai', h: 96, r: 22, hp: 96, speed: 95, dmg: 10, coin: 5, score: 35, voice: 'scream' },
  krahang:   { bio: ['บินด้วยกระด้ง โฉบลงมาเป็นเส้นตรง', 'Flies on rice baskets and swoops in a straight line.'],
    name: ['ผีกระหัง', 'Krahang'], sprite: 'enemy_krahang', h: 96, r: 26, hp: 108, speed: 130, dmg: 14, coin: 6, score: 40, floats: true, voice: 'zombie' },
  phitakhon: { bio: ['พุ่งชนเป็นเส้นตรงและเรียกกุมาร', 'Charges in a line and summons Kuman.'],
    name: ['ผีตาโขนยักษ์', 'Giant Phi Ta Khon'], sprite: 'boss_phitakhon', h: 200, r: 52, hp: 5400, speed: 95, dmg: 20, coin: 100, score: 1000, boss: true },
  king:      { bio: ['มี 3 เฟส ยิงกระสุนเป็นเลข 6 และ 7', 'Three phases, and bullets shaped like 6 and 7.'],
    name: ['ราชาผี 67', 'Ghost King 67'], sprite: 'boss_king67', h: 240, r: 70, hp: 9000, speed: 80, dmg: 22, shot: 12, coin: 200, score: 6700, boss: true, floats: true },
  maenak:    { bio: ['รักไม่ยอมตาย ยืดแขนคว้าได้ไกลสุดจอ', 'Love that refused to die. Her arms reach across the whole graveyard.'],
    name: ['แม่นาคแขนยาว', 'Mae Nak the Long-Armed'], sprite: 'boss_maenak', h: 215, r: 46, hp: 9000, speed: 85, dmg: 20, shot: 11, coin: 200, score: 5000, boss: true, floats: true, color: '#ff5a6e', minion: 'ghost',
    moves: [['line', 'fan', 'summon', 'line'], ['blink', 'line3', 'ring', 'blink', 'line3', 'summon']], rage: ['คืนพี่มากมาให้ข้า!', 'GIVE HIM BACK TO ME!'] },
  surgeon:   { bio: ['คนไข้ทุกคนตายบนเตียงเขา แล้วเขาก็ผ่าต่อ', 'Every patient died on his table. He kept operating.'],
    name: ['หมอผ่าตัดคลั่ง', 'The Mad Surgeon'], sprite: 'boss_surgeon', h: 215, r: 54, hp: 9000, speed: 102, dmg: 24, shot: 13, coin: 200, score: 5000, boss: true, color: '#d8f3ff', minion: 'crawler',
    moves: [['fan', 'charge', 'summon', 'fan'], ['charge', 'spiral', 'charge', 'rain', 'summon']], rage: ['ถึงคิวผ่าตัดของคุณแล้ว', 'THE DOCTOR WILL SEE YOU NOW'] },
  headnurse: { bio: ['คุมเวรดึกมา 30 ปี ยังไม่มีใครมาเปลี่ยนเวร', 'Thirty years on the night shift. Nobody ever came to relieve her.'],
    name: ['หัวหน้าพยาบาล', 'The Head Nurse'], sprite: 'boss_headnurse', h: 185, r: 42, hp: 2600, speed: 100, dmg: 19, shot: 11, boss: true, color: '#b9e86a', needle: true, minion: 'nurse',
    moves: [['fan', 'line', 'summon', 'fan', 'ring'], ['fan', 'line3', 'blink', 'ring', 'summon']], rage: ['ได้เวลาฉีดยาแล้ว!', 'TIME FOR YOUR SHOT!'] },
  stitched:  { bio: ['หมอเอาคนไข้ห้าคนมาเย็บเป็นคนเดียว ทั้งห้าคนยังโกรธอยู่', 'Five patients sewn into one. All five are still angry.'],
    name: ['คนไข้เย็บร่าง', 'The Stitched One'], sprite: 'boss_stitched', h: 200, r: 52, hp: 5400, speed: 108, dmg: 23, shot: 12, boss: true, color: '#c8f07a', minion: 'crawler',
    moves: [['charge', 'whip', 'charge', 'summon'], ['charge', 'charge', 'whip', 'rain', 'summon', 'charge']], rage: ['ด้ายขาดหมดแล้ว!', 'THE STITCHES ARE COMING OUT!'] },
  ringmaster:{ bio: ['เจ้าของงานที่ไม่เคยปิดงาน ตีแส้ไฟเป็นวง', 'Owner of the show that never ends. His whip burns in circles.'],
    name: ['หัวหน้าคณะสยอง', 'The Ringmaster'], sprite: 'boss_ringmaster', h: 225, r: 46, hp: 9000, speed: 90, dmg: 20, shot: 11, coin: 200, score: 5000, boss: true, color: '#ff7a2a', minion: 'doll',
    moves: [['ring', 'whip', 'rain', 'summon'], ['whip', 'spiral', 'rain', 'ring', 'summon', 'whip']], rage: ['การแสดงรอบสุดท้าย!', 'FINAL ACT!'] },
  naga:      { bio: ['นอนใต้บึงมาร้อยปี ตื่นเพราะกลิ่นเลือด', 'It slept under the swamp for a century. Blood woke it up.'],
    name: ['พญานาคเลือด', 'Blood Naga'], sprite: 'boss_naga', h: 240, r: 64, hp: 9000, speed: 82, dmg: 22, shot: 11, coin: 200, score: 5000, boss: true, color: '#ff2a3f', minion: 'prai',
    moves: [['rain', 'fan', 'charge', 'summon'], ['spiral', 'rain', 'charge', 'ring', 'rain', 'summon']], rage: ['บึงทั้งบึงเดือดเป็นเลือด', 'THE SWAMP BOILS WITH BLOOD'] },
  magistrate: { bio: ['เคยตัดสินคนตายทั้งหมู่บ้าน ตอนนี้กลับมาเก็บศพที่หนีไป', 'He once sentenced this whole village. Now he collects the ones that got away.'],
    name: ['นายด่านผีจีน', 'The Hopping Magistrate'], sprite: 'boss_magistrate', h: 200, r: 42, hp: 2600, speed: 108, dmg: 20, shot: 11, boss: true, color: '#7dff9a', minion: 'kuman', voice: 'zombie',
    moves: [['charge', 'ring', 'charge', 'summon'], ['charge', 'charge', 'ring', 'line3', 'summon']], rage: ['ประหารให้หมด!', 'EXECUTE THEM ALL!'] },
  elder:     { bio: ['ปอบตัวแรกของหมู่บ้าน กินตับมาแล้วสามร้อยคน', 'The first liver-eater. Three hundred victims and still hungry.'],
    name: ['ปอบเฒ่า', 'Old Pob'], sprite: 'boss_elder', h: 200, r: 44, hp: 2600, speed: 112, dmg: 20, shot: 11, boss: true, color: '#b3ff5a', minion: 'pob', voice: 'ogre',
    moves: [['charge', 'whip', 'charge', 'summon'], ['charge', 'charge', 'whip', 'rain', 'summon']], rage: ['หิว... หิวตับ!', 'SO... HUNGRY!'] },
  mistress:  { bio: ['ครูรำที่ฝึกศิษย์จนตายคาเวที แล้วรำต่อกับศพ', 'She trained her students to death, then kept dancing with the bodies.'],
    name: ['ครูนางรำ', 'The Dance Mistress'], sprite: 'boss_mistress', h: 232, r: 40, hp: 5400, speed: 104, dmg: 21, shot: 12, boss: true, floats: true, color: '#ff8ab8', minion: 'dancer', voice: 'scream',
    moves: [['fan', 'ring', 'blink', 'summon'], ['spiral', 'blink', 'fan', 'ring', 'blink', 'summon']], rage: ['รำให้ตายไปเลย!', 'DANCE UNTIL YOU DIE!'] },
  puppet:    { bio: ['หุ่นตัวใหญ่ที่เชิดคนเป็น ๆ แทนตุ๊กตา', 'A giant marionette who uses living people as her puppets.'],
    name: ['แม่หุ่นเชิด', 'Mother Marionette'], sprite: 'boss_puppet', h: 216, r: 38, hp: 2600, speed: 106, dmg: 19, shot: 11, boss: true, floats: true, color: '#e8e0ff', minion: 'doll', voice: 'laugh',
    moves: [['line', 'fan', 'blink', 'summon'], ['line3', 'blink', 'fan', 'ring', 'summon']], rage: ['ขาดเชือกแล้ว!', 'NO MORE STRINGS!'] },
  giggles:   { bio: ['หัวเราะตั้งแต่คืนที่ไฟไหม้งานวัด ยังไม่เคยหยุด', 'He started laughing the night the fair burned down, and never stopped.'],
    name: ['จอมตลกเลือด', 'Giggles the Butcher'], sprite: 'boss_giggles', h: 222, r: 50, hp: 5400, speed: 104, dmg: 23, shot: 12, boss: true, color: '#ff5a3c', minion: 'clown', voice: 'laugh',
    moves: [['rain', 'charge', 'ring', 'summon'], ['rain', 'charge', 'spiral', 'charge', 'rain', 'summon']], rage: ['ฮ่า ฮ่า ฮ่า ฮ่า!', 'HA HA HA HA HA!'] },
  flyer:     { bio: ['กระหังแก่ที่กินกระหังตัวอื่นหมดบึง', 'An old Krahang who ate every other one in the swamp.'],
    name: ['กระหังเฒ่า', 'The Old Krahang'], sprite: 'boss_flyer', h: 196, r: 44, hp: 2600, speed: 118, dmg: 20, shot: 11, boss: true, floats: true, color: '#ffb04a', minion: 'krasue', voice: 'zombie',
    moves: [['charge', 'fan', 'charge', 'summon'], ['charge', 'charge', 'rain', 'fan', 'charge', 'summon']], rage: ['บินไม่รอดหรอก!', 'NOWHERE TO RUN!'] },
  drowned:   { bio: ['คนแรกที่จมบึงนี้ ทุกดอกบัวงอกจากผมของนาง', 'The first to drown here. Every lotus grows from her hair.'],
    name: ['แม่ย่าบึง', 'Grandmother of the Mire'], sprite: 'boss_drowned', h: 216, r: 42, hp: 5400, speed: 100, dmg: 22, shot: 12, boss: true, floats: true, color: '#7df0e0', minion: 'prai', voice: 'scream',
    moves: [['rain', 'ring', 'whip', 'summon'], ['rain', 'spiral', 'whip', 'line3', 'rain', 'summon']], rage: ['ลงมาอยู่ด้วยกัน!', 'COME DOWN WITH ME!'] },
  // ผู้ล่า: โผล่กลางด่าน 2 และ 3 (hunters.js)
  mask:      { bio: ['ไม่พูด ไม่หยุด ไม่เหนื่อย เดินตามเสียงหัวใจของเรามาเรื่อย ๆ', 'It never speaks, stops or tires. It just follows the sound of your heart.'],
    name: ['ไอ้หน้ากากพรุน', 'Hollow Mask'], sprite: 'hunter_mask', h: 162, r: 34, hp: 800, speed: 112, dmg: 26, hunter: true, color: '#ff5a3c', voice: 'ogre' },
  quiet:     { bio: ['ส่องไฟใส่ มันจะยืนจ้องนิ่ง ๆ หันไปทางอื่นเมื่อไร มันจะเข้ามาใกล้กว่าเดิม', 'Shine a light and it just stands there, staring. Look away and it gets closer.'],
    name: ['ไอ้หน้าขาว', 'Pale Face'], sprite: 'hunter_quiet', h: 152, r: 28, hp: 560, speed: 104, dmg: 28, hunter: true, color: '#dfe6ff', voice: 'ash' },
  leech:     { bio: ['คนขุดโคลนที่จมไปกับบ่อ ปลิงกินจนพุงกลวง แต่เคียวยังคมอยู่', 'A mud digger who sank with his pit. Leeches hollowed him out, but the sickle is still sharp.'],
    name: ['ยักษ์ปลิง', 'The Leech Giant'], sprite: 'boss_leech', h: 186, r: 42, hp: 950, speed: 84, dmg: 26, shot: 9, hunter: true, color: '#a8e04a', voice: 'ogre' },
};

// แมป: roster คือ { ผี: [เริ่ม wave, ความถี่] }  tint คือสีคูณบนพื้น  dark คือความมืดปกติ
export const MAPS = {
  village: { name: ['หมู่บ้านผีดุ', 'Haunted Village'], key: 'village_key', tile: 'carnival_tile', extra: ['swamp_tile'], ready: true, tint: '#b08c98', night: '9,3,8', dark: 0.82, fog: 0.8, step: 'gravel', hero: 'tralalero', boss: ['phitakhon', 'king'],
    bio: ['หมู่บ้านที่ทุกคนหายไปในคืนเดียว เหลือแต่ไฟในบ้านที่ยังไม่ดับ', 'Everyone vanished in a single night. The house lights are still on.'],
    gimmick: ['ไม่มีกับดัก เหมาะกับการเริ่มเล่น', 'No traps. A good place to start.'],
    roster: { ghost: [1, 10], kuman: [2, 7], krasue: [3, 4], jiangshi: [4, 4], pret: [6, 1.5] } },
  graveyard: { name: ['ป่าช้าวัดร้าง', 'Temple Graveyard'], key: 'graveyard_key', tile: 'graveyard_tile', extra: ['swamp_tile'], ready: true, tint: '#9a8fa6', night: '4,4,14', dark: 0.84, fog: 1.3, step: 'gravel', hero: 'ballerina', boss: ['maenak', 'maenak'],
    bio: ['วัดเก่ากลางป่าช้า เทียนนับร้อยเล่มยังติดไฟอยู่ทั้งที่ไม่มีคน', 'A ruined temple among the graves. Hundreds of candles burn, and nobody lit them.'],
    gimmick: ['เทียนคือแสงของเรา ยิงโดนแล้วดับ', 'Candles are your light. Hit them and they go out.'],
    roster: { ghost: [1, 10], kuman: [2, 5], pob: [3, 6], dancer: [4, 4], krasue: [6, 2], pret: [7, 1.2] } },
  hospital: { name: ['โรงพยาบาลร้าง', 'Dead Hospital'], key: 'hospital_key', tile: 'hospital_tile', blackout: true, ready: true, plain: true, tint: '#a9b4ac', night: '2,8,9', dark: 0.8, fog: 0.4, step: 'tile', hero: 'patapim', boss: ['surgeon', 'surgeon'],
    bio: ['ตึกผู้ป่วยที่ถูกทิ้งไว้ 30 ปี ไฟนีออนยังกะพริบ และยังมีคนกดเรียกพยาบาล', 'Abandoned for 30 years. The lights still flicker, and someone still rings for the nurse.'],
    gimmick: ['ไฟดับทั้งตึกเป็นช่วง ๆ เห็นแค่ไฟฉายกับตาผี', 'Blackouts. Only your flashlight and their eyes remain.'],
    roster: { ghost: [1, 7], crawler: [2, 6], nurse: [3, 4], jiangshi: [5, 3], pob: [6, 2], pret: [8, 1] } },
  carnival: { name: ['งานวัดสยอง', 'Midnight Carnival'], key: 'carnival_key', tile: 'carnival_tile', ready: true, tint: '#b59a94', night: '14,2,6', dark: 0.81, fog: 0.6, step: 'gravel', hero: 'lirili', boss: ['ringmaster', 'ringmaster'],
    bio: ['ไฟยังเปิด ชิงช้ายังหมุน แต่ไม่มีใครได้กลับบ้าน', 'The lights are on and the wheel still turns, but nobody ever went home.'],
    gimmick: ['รถไฟผีวิ่งผ่านทางเดินกลางเป็นระยะ เห็นรางแดงให้หลบ ล่อผีไปโดนชนได้', 'A ghost train tears down the main corridor. Leave the rails when they glow red, and lure ghosts onto them.'],
    roster: { ghost: [1, 8], doll: [2, 5], clown: [3, 4], kuman: [4, 4], jiangshi: [6, 3], pret: [8, 1] } },
  swamp: { name: ['บึงบัวเลือด', 'Blood Lotus Swamp'], key: 'swamp_key', tile: 'swamp_tile', extra: ['swamp_water'], ready: true, tint: '#b3a6a0', night: '8,3,8', dark: 0.82, fog: 1.2, step: 'gravel', hero: 'assassino', boss: ['naga', 'naga'],
    bio: ['บึงน้ำสีแดงใต้พระจันทร์เลือด บัวบานทุกครั้งที่มีคนจม', 'Red water under a blood moon. A lotus blooms every time someone drowns.'],
    gimmick: ['เดินในน้ำเลือดช้าลง และผีพรายดำมาโผล่ใต้เท้า', 'Bloody water slows you down, and the Prai rises under your feet.'],
    roster: { ghost: [1, 8], prai: [2, 4], krahang: [3, 4], krasue: [4, 3], dancer: [6, 2], pret: [7, 1] } },
};

// ลำดับด่าน: ต้องผ่านด่านก่อนหน้าถึงจะเปิดด่านถัดไป แต่ละด่านมี 3 โซน
export const ORDER = ['village', 'hospital', 'graveyard', 'carnival', 'swamp'];
export const stageNo = m => Math.max(0, ORDER.indexOf(m));
const HARD = { hp: [1, 1.35, 1.75, 2.25, 2.8], dmg: [1, 1.2, 1.42, 1.66, 1.92], boss: [0.62, 1, 1.5, 2.1, 2.8], coin: [1, 1.3, 1.6, 2, 2.5] };
export const hpScale = (f, m) => [0.95, 1.2, 1.5][f - 1] * HARD.hp[stageNo(m)]; // ผียิ่งด่านลึกยิ่งอึดและตีแรง
export const bossScale = m => HARD.boss[stageNo(m)];
export const coinScale = m => HARD.coin[stageNo(m)];
export const crowd = (F, m) => { const s = stageNo(m); return { ...F, count: Math.round(F.count * [0.85, 0.93, 1, 1.08, 1.16][s]), elite: Math.max(1, F.elite + s - 1), trap: F.trap + (s >> 1) }; };
// ราคาตัวละครในร้าน (เหรียญ)
export const PRICE = { tungtung: 0, tralalero: 300, ballerina: 450, patapim: 600, lirili: 800, assassino: 1000, bananini: 1300, bombardiro: 1600, leo: 3500 };
export const dmgScale = (f, m) => [0.95, 1.1, 1.25][f - 1] * HARD.dmg[stageNo(m)];
export const FOE_SPEED = 1.07;
export const DASH = { time: 0.18, speed: 900, cd: 1.6 };

export const UPGRADES = {
  dmg:   { name: ['ดาเมจ +15%', 'Damage +15%'], icon: '💥', price: 70, max: 8 },
  speed: { name: ['ความเร็ว +6%', 'Speed +6%'], icon: '👟', price: 50, max: 5 },
  hp:    { name: ['HP สูงสุด +20', 'Max HP +20'], icon: '❤️', price: 60, max: 6 },
  cd:    { name: ['คูลดาวน์สกิล -10%', 'Skill cooldown -10%'], icon: '⏱️', price: 60, max: 5 },
};
// สถานที่: ชนิดห้อง ของในห้อง และจำนวนผีกับกล่องต่อด่าน
// foes [ผี, ความถี่], furnish [ของ, ตำแหน่ง, จำนวน], lurk ผีดักซุ่ม
export const PLACES = {
  hospital: { boss: ['headnurse', 'stitched', 'surgeon'], search: 'cabinet', lurk: ['crawler', 'pob', 'ghost'], rooms: ['ward', 'ward', 'surgery', 'storage', 'lounge'],
    furnish: { start: [['bed', 'top', 1], ['wheelchair', 'mid', 1]], corridor: [['wheelchair', 'mid', 2], ['bed', 'top', 2], ['wheelchair', 'bot', 1]], ward: [['bed', 'top', 3], ['curtain', 'mid', 1], ['bed', 'bot', 2]],
      surgery: [['operating', 'mid', 1], ['cabinet', 'top', 1], ['curtain', 'mid', 1], ['wheelchair', 'bot', 1]], storage: [['cabinet', 'top', 3], ['bed', 'bot', 1], ['wheelchair', 'mid', 1]], lounge: [['wheelchair', 'mid', 2], ['curtain', 'mid', 1], ['bed', 'top', 1]],
      vault: [['cabinet', 'top', 2]], boss: [['operating', 'top', 2], ['cabinet', 'top', 3], ['bed', 'bot', 3]] },
    floors: [
      { count: 17, elite: 2, trap: 2, box: 7, gun: 2, rare: 1, foes: [['ghost', 4], ['crawler', 4], ['nurse', 3], ['pob', 1.5]] },
      { count: 27, elite: 3, trap: 4, box: 9, gun: 3, rare: 2, foes: [['ghost', 2], ['crawler', 4], ['nurse', 4], ['pob', 3], ['jiangshi', 3]] },
      { count: 37, elite: 5, trap: 5, box: 11, gun: 4, rare: 2, foes: [['ghost', 2], ['crawler', 3], ['nurse', 3], ['pob', 3], ['jiangshi', 3], ['pret', 1.5]] }] },
  village: { boss: ['magistrate', 'phitakhon', 'king'], search: 'jar', lurk: ['kuman', 'ghost', 'pob'], rooms: ['yard', 'house', 'yard', 'kitchen', 'market'],
    furnish: { start: [['jar', 'top', 2], ['fence', 'mid', 1]], corridor: [['jar', 'top', 3], ['tree', 'mid', 1], ['fence', 'bot', 3]], yard: [['house', 'top', 1], ['tree', 'mid', 1], ['jar', 'top', 2], ['fence', 'bot', 2]], house: [['jar', 'top', 4], ['jar', 'mid', 1], ['fence', 'mid', 1]],
      kitchen: [['jar', 'top', 4], ['jar', 'bot', 3]], market: [['house', 'top', 1], ['jar', 'mid', 2], ['fence', 'mid', 1], ['fence', 'bot', 1]], vault: [['jar', 'top', 3]], boss: [['house', 'top', 2], ['tree', 'top', 1], ['jar', 'bot', 5]] },
    floors: [
      { count: 17, elite: 2, trap: 2, box: 7, gun: 2, rare: 1, foes: [['ghost', 4], ['kuman', 4], ['krasue', 2.5], ['pob', 1.5]] },
      { count: 27, elite: 3, trap: 4, box: 9, gun: 3, rare: 2, foes: [['ghost', 3], ['kuman', 3], ['krasue', 3], ['jiangshi', 3], ['pob', 2]] },
      { count: 37, elite: 5, trap: 5, box: 11, gun: 4, rare: 2, foes: [['ghost', 2], ['kuman', 3], ['krasue', 3], ['jiangshi', 3], ['pob', 3], ['pret', 1.5]] }] },
  graveyard: { boss: ['elder', 'mistress', 'maenak'], search: 'coffin', lurk: ['pob', 'ghost', 'kuman'], rooms: ['graves', 'sala', 'graves', 'crypt', 'pagoda'],
    furnish: { start: [['candles', 'mid', 1], ['grave', 'top', 1]], corridor: [['candles', 'mid', 3], ['grave', 'top', 3], ['coffin', 'bot', 1]], graves: [['grave', 'top', 2], ['deadtree', 'mid', 1], ['grave', 'mid', 1], ['candles', 'mid', 1], ['grave', 'bot', 1]], sala: [['sala', 'top', 1], ['coffin', 'mid', 1], ['candles', 'mid', 2]],
      crypt: [['coffin', 'top', 2], ['coffin', 'bot', 2], ['candles', 'mid', 1]], pagoda: [['chedi', 'top', 2], ['candles', 'mid', 1], ['deadtree', 'bot', 1]], vault: [['coffin', 'top', 1], ['candles', 'mid', 1]], boss: [['chedi', 'top', 3], ['candles', 'bot', 4], ['deadtree', 'top', 1]] },
    floors: [
      { count: 17, elite: 2, trap: 2, box: 7, gun: 2, rare: 1, foes: [['ghost', 4], ['kuman', 4], ['pob', 2], ['krasue', 1.5]] },
      { count: 27, elite: 3, trap: 4, box: 9, gun: 3, rare: 2, foes: [['ghost', 3], ['pob', 4], ['dancer', 3], ['krasue', 2], ['kuman', 2]] },
      { count: 37, elite: 5, trap: 5, box: 11, gun: 4, rare: 2, foes: [['ghost', 2], ['pob', 4], ['dancer', 3], ['krasue', 3], ['jiangshi', 2], ['pret', 1.5]] }] },
  carnival: { boss: ['puppet', 'giggles', 'ringmaster'], search: 'cotton', lurk: ['doll', 'kuman', 'ghost'], rooms: ['games', 'tent', 'ride', 'candy', 'games'],
    furnish: { start: [['lights', 'top', 1], ['cotton', 'top', 1]], corridor: [['lights', 'top', 4]], games: [['booth', 'top', 2], ['lights', 'mid', 1], ['cotton', 'bot', 1]], tent: [['tent', 'top', 1], ['cotton', 'mid', 1], ['lights', 'mid', 1]], ride: [['carousel', 'mid', 1], ['ferris', 'top', 1], ['lights', 'bot', 1]],
      candy: [['cotton', 'top', 2], ['cotton', 'mid', 1], ['booth', 'top', 1]], vault: [['cotton', 'top', 1], ['lights', 'top', 1]], boss: [['tent', 'top', 1], ['ferris', 'top', 1], ['carousel', 'top', 1], ['lights', 'bot', 3]] },
    floors: [
      { count: 17, elite: 2, trap: 2, box: 7, gun: 2, rare: 1, foes: [['ghost', 4], ['doll', 4], ['kuman', 2], ['clown', 2]] },
      { count: 27, elite: 3, trap: 4, box: 9, gun: 3, rare: 2, foes: [['ghost', 2], ['doll', 4], ['clown', 3], ['kuman', 3], ['jiangshi', 2]] },
      { count: 37, elite: 5, trap: 5, box: 11, gun: 4, rare: 2, foes: [['ghost', 2], ['doll', 4], ['clown', 4], ['kuman', 2], ['jiangshi', 3], ['pret', 1.5]] }] },
  swamp: { boss: ['flyer', 'drowned', 'naga'], hunter: 'leech', search: 'boat', lurk: ['prai', 'ghost', 'pob'], rooms: ['pool', 'hut', 'pool', 'grove', 'shrine'],
    furnish: { start: [['shrine', 'top', 1], ['boat', 'mid', 1]], corridor: [['mangrove', 'top', 2], ['shrine', 'mid', 1], ['boat', 'bot', 2]], pool: [['mangrove', 'top', 1], ['boat', 'mid', 1], ['shrine', 'mid', 1]], hut: [['stilt', 'top', 1], ['shrine', 'mid', 1], ['boat', 'bot', 1]],
      grove: [['mangrove', 'top', 2], ['mangrove', 'mid', 1], ['shrine', 'bot', 1]], shrine: [['shrine', 'top', 3], ['shrine', 'mid', 1], ['boat', 'bot', 1]], vault: [['shrine', 'top', 1], ['boat', 'top', 1]], boss: [['stilt', 'top', 1], ['mangrove', 'top', 2], ['shrine', 'bot', 3]] },
    floors: [
      { count: 17, elite: 2, trap: 2, box: 7, gun: 2, rare: 1, foes: [['ghost', 4], ['prai', 3], ['krahang', 2.5], ['kuman', 2]] },
      { count: 27, elite: 3, trap: 4, box: 9, gun: 3, rare: 2, foes: [['ghost', 3], ['prai', 4], ['krahang', 3], ['krasue', 3], ['pob', 2]] },
      { count: 37, elite: 5, trap: 5, box: 11, gun: 4, rare: 2, foes: [['ghost', 2], ['prai', 4], ['krahang', 3], ['krasue', 3], ['dancer', 2], ['pret', 1.5]] }] },
};
// อาวุธที่ออกได้ในแต่ละด่าน 1-5: ด่านแรกมีแต่ของพื้น ๆ ของแรงเริ่มออกด่านหลัง
export const GUN_POOL = [['pistol', 'pistol', 'smg'], ['pistol', 'smg', 'shotgun', 'saw'], ['smg', 'shotgun', 'saw', 'crossbow', 'flame'], ['shotgun', 'crossbow', 'flame', 'bazooka'], ['shotgun', 'crossbow', 'flame', 'bazooka', 'mortar']];
export const RARE_GUNS = [['smg', 'shotgun'], ['shotgun', 'saw', 'crossbow'], ['crossbow', 'flame'], ['flame', 'bazooka', 'mortar'], ['flame', 'bazooka', 'mortar']];
export const BLADE_POOL = [['cleaver', 'gloves', 'nailbat'], ['gloves', 'nailbat', 'sword', 'axe'], ['sword', 'axe', 'spear', 'katana'], ['katana', 'axe', 'spear', 'hammer', 'scythe'], ['katana', 'hammer', 'scythe', 'durian']];
export const RARE_BLADES = [['nailbat', 'sword'], ['sword', 'axe', 'spear'], ['katana', 'spear', 'hammer'], ['katana', 'hammer', 'scythe', 'durian'], ['hammer', 'scythe', 'durian']];
// โอกาสได้ค้อนธอร์ต่อหนึ่งครั้งที่สุ่มอาวุธ แยกตามด่าน
export const THOR_ODDS = { box: [0, 0, 0.002, 0.006, 0.012], rare: [0, 0, 0.03, 0.07, 0.12], boss: [0, 0.01, 0.06, 0.12, 0.22] };
export const NOISE = { pistol: 520, smg: 620, shotgun: 800, saw: 420, crossbow: 170, flame: 300, bazooka: 1100, mortar: 1100 }; // เสียงปืนดังไปไกลแค่ไหน (วัดตามทางเดิน)

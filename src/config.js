// ค่าสมดุลทั้งหมดของเกมอยู่ในไฟล์นี้
export const MAP = { w: 2400, h: 1800 };
export const FINAL_WAVE = 10;
export const MAX_ALIVE = 90;
export const GUN_Z = 34; // ความสูงของปืนเหนือพื้น

export const HEROES = {
  tungtung: { bio: ['ท่อนไม้มีชีวิตที่ตื่นมาตีกลองปลุกคนกินข้าวก่อนฟ้าสาง คืนนี้ไม่มีใครตื่น มีแต่ผี', 'A living log who drums the village awake before dawn. Tonight nobody woke up. Only the ghosts did.'],
    name: 'Tung Tung Tung Sahur', sprite: 'player_tungtung', h: 98, hp: 100, speed: 215,
    skill: ['ตุง ตุง ตุง!', 'TUNG TUNG TUNG!'], desc: ['ฟาดไม้ 3 จังหวะ กระแทกผีรอบตัว', 'Three bat slams that crush every ghost around you.'], cd: 16 },
  tralalero: { bio: ['ฉลามใส่รองเท้าผ้าใบที่วิ่งเร็วกว่าความตาย เลือดน้อย แต่จับตัวไม่ทัน', 'A shark in sneakers who outruns death itself. Fragile, but good luck catching him.'],
    name: 'Tralalero Tralala', sprite: 'player_tralalero', h: 82, hp: 80, speed: 265,
    skill: 'Sneaker Rush', desc: ['พุ่งชนทะลุฝูงผี ไม่โดนดาเมจ', 'Charge straight through the horde without taking damage.'], cd: 16, lock: ['ผ่าน wave 3 ที่หมู่บ้านผีดุ', 'Clear wave 3 in Haunted Village'] },
  bombardiro: { bio: ['ครึ่งจระเข้ครึ่งเครื่องบินทิ้งระเบิด ช้าแต่อึด และไม่เคยถามก่อนทิ้ง', 'Half crocodile, half bomber. Slow, tough, and never asks before dropping.'],
    name: 'Bombardiro Crocodilo', sprite: 'player_bombardiro', h: 80, hp: 140, speed: 180,
    skill: 'Air Strike', desc: ['ทิ้งระเบิดเป็นแนวยาว', 'Carpet-bomb a long line in front of you.'], cd: 16, lock: ['ผ่าน wave 5 ที่หมู่บ้านผีดุ', 'Clear wave 5 in Haunted Village'] },
  ballerina: { bio: ['นักบัลเลต์หัวถ้วยกาแฟที่เต้นอยู่บนเวทีร้าง ผู้ชมทุกคนตายไปนานแล้ว', 'A coffee-cup ballerina still dancing on an empty stage. Her audience died long ago.'],
    name: 'Ballerina Cappuccina', sprite: 'player_ballerina', h: 104, hp: 75, speed: 255,
    skill: 'Danse Macabre', desc: ['หมุนตัวฟันผีรอบทิศ 2 วินาที เดินไปด้วยได้', 'Spin for 2 seconds and shred everything close to you.'], cd: 16, lock: ['ผ่าน wave 3 ที่ป่าช้าวัดร้าง', 'Clear wave 3 in Temple Graveyard'] },
  patapim: { bio: ['ครึ่งลิงครึ่งต้นไม้ รากของเขาหยั่งลงไปถึงหลุมศพทุกหลุม', 'Half monkey, half tree. His roots reach down into every grave.'],
    name: 'Brr Brr Patapim', sprite: 'player_patapim', h: 104, hp: 160, speed: 178,
    skill: 'Root Trap', desc: ['รากไม้พุ่งตรึงผีทั้งจอ 3 วินาที', 'Roots burst up and pin every ghost on screen for 3 seconds.'], cd: 18, lock: ['ผ่าน wave 3 ที่โรงพยาบาลร้าง', 'Clear wave 3 in Dead Hospital'] },
  lirili: { bio: ['ช้างกระบองเพชรใส่รองเท้าแตะ เดินช้าเพราะเวลารอเขาอยู่', 'A cactus elephant in sandals. He walks slowly because time waits for him.'],
    name: 'Lirilì Larilà', sprite: 'player_lirili', h: 100, hp: 125, speed: 192,
    skill: 'Time Stop', desc: ['หยุดเวลา 3 วินาที ผีและกระสุนค้างกลางอากาศ', 'Freeze ghosts and their bullets in place for 3 seconds.'], cd: 20, lock: ['ผ่าน wave 3 ที่งานวัดสยอง', 'Clear wave 3 in Midnight Carnival'] },
  assassino: { bio: ['นินจาถ้วยกาแฟ ไม่มีใครเคยเห็นหน้า เพราะคนที่เห็นไม่รอด', 'A coffee-cup ninja. Nobody who saw his face lived to describe it.'],
    name: 'Cappuccino Assassino', sprite: 'player_assassino', h: 98, hp: 80, speed: 248,
    skill: 'Shadow Step', desc: ['หายตัว 3 วินาที นัดถัดไปแรง 5 เท่า', 'Vanish for 3 seconds. Your next shot deals 5x damage.'], cd: 16, lock: ['ผ่าน wave 3 ที่บึงบัวเลือด', 'Clear wave 3 in Blood Lotus Swamp'] },
  bananini: { bio: ['ลิงในเปลือกกล้วยที่ยิ้มตลอดเวลา แม้ตอนที่ไม่มีอะไรน่ายิ้มเลย', 'A chimp in a banana peel who never stops grinning, even when he should.'],
    name: 'Chimpanzini Bananini', sprite: 'player_bananini', h: 98, hp: 105, speed: 220,
    skill: 'Banana Barrage', desc: ['ขว้างกล้วยระเบิด 10 ลูกรอบตัว', 'Hurl 10 exploding bananas around you.'], cd: 16, lock: ['ฆ่าผีสะสมครบ 100 ตัว', 'Kill 100 ghosts in total'] },
};

export const WEAPONS = {
  pistol:  { name: ['ปืนพก', 'Pistol'], sprite: 'weapon_pistol', w: 40, dmg: 12, rate: 4, mag: 12, reserve: Infinity, reload: 0.9, speed: 820, spread: 0.03, pellets: 1, range: 700, price: 0, shake: 1.5, knock: 60 },
  smg:     { name: ['ปืนกล', 'SMG'], sprite: 'weapon_smg', w: 58, dmg: 9, rate: 11, mag: 40, reserve: 240, reload: 1.3, speed: 900, spread: 0.09, pellets: 1, range: 700, price: 90, shake: 1.5, knock: 35 },
  shotgun: { name: ['ลูกซอง', 'Shotgun'], sprite: 'weapon_shotgun', w: 72, dmg: 9, rate: 1.3, mag: 6, reserve: 42, reload: 1.4, speed: 800, spread: 0.2, pellets: 7, range: 380, price: 150, shake: 5, knock: 130 },
  saw:     { name: ['เลื่อยไฟฟ้า', 'Chainsaw'], sprite: 'weapon_chainsaw', w: 86, dmg: 11, rate: 10, mag: 120, reserve: 360, reload: 1.2, speed: 0, spread: 0, pellets: 1, range: 95, price: 120, shake: 2.5, knock: 45, melee: true },
  crossbow:{ name: ['หน้าไม้ลงอาคม', 'Cursed Crossbow'], sprite: 'weapon_crossbow', w: 84, dmg: 62, rate: 1.7, mag: 5, reserve: 50, reload: 1.3, speed: 1100, spread: 0, pellets: 1, range: 1000, price: 180, shake: 3, knock: 160, pierce: true },
  flame:   { name: ['ปืนพ่นไฟ', 'Flamethrower'], sprite: 'weapon_flamethrower', w: 88, dmg: 4, rate: 18, mag: 90, reserve: 360, reload: 1.6, speed: 430, spread: 0.13, pellets: 1, range: 270, price: 240, shake: 0.6, knock: 10, pierce: true, flame: true },
  bazooka: { name: ['บาซูก้ารองเท้าแตะ', 'Slipper Bazooka'], sprite: 'weapon_slipper_bazooka', w: 84, dmg: 90, rate: 0.8, mag: 3, reserve: 15, reload: 1.8, speed: 520, spread: 0, pellets: 1, range: 800, price: 300, shake: 6, knock: 0, blast: 115 },
  mortar:  { name: ['ครกส้มตำ', 'Som Tam Mortar'], sprite: 'weapon_mortar', w: 74, dmg: 150, rate: 0.7, mag: 2, reserve: 16, reload: 1.7, speed: 0, spread: 0, pellets: 1, range: 520, price: 360, shake: 8, knock: 0, blast: 165, lob: true },
};
export const WEAPON_KEYS = Object.keys(WEAPONS);

export const ENEMIES = {
  ghost:     { bio: ['ลอยช้า ๆ แต่ไม่เคยหยุดตาม', 'Slow, but it never stops following.'],
    name: ['ผีผ้าขาว', 'Sheet Ghost'], sprite: 'enemy_ghost', voice: 'moan', h: 74, r: 24, hp: 25, speed: 72, dmg: 10, coin: 2, score: 10, floats: true },
  kuman:     { bio: ['วิ่งซิกแซกมาเป็นฝูง ตายแล้วเป็นเถ้า', 'Zigzags in packs and crumbles to ash.'],
    name: ['กุมาร', 'Kuman'], sprite: 'enemy_kuman', voice: 'ash', h: 58, r: 17, hp: 15, speed: 160, dmg: 7, coin: 2, score: 15, pack: 3 },
  krasue:    { bio: ['รักษาระยะแล้วพ่นลูกไฟ', 'Keeps its distance and spits fire.'],
    name: ['กระสือ', 'Krasue'], sprite: 'enemy_krasue', voice: 'scream', h: 74, r: 24, hp: 35, speed: 110, dmg: 8, shot: 10, coin: 4, score: 25, floats: true },
  jiangshi:  { bio: ['หยุดนิ่ง แล้วกระโดดใส่ในพริบตา', 'Stands still, then leaps at you.'],
    name: ['ผีจีน', 'Jiangshi'], sprite: 'enemy_jiangshi', voice: 'zombie', h: 88, r: 23, hp: 60, speed: 330, dmg: 14, coin: 5, score: 30 },
  pret:      { bio: ['ตัวสูงใหญ่ ทุบพื้นเป็นวงกว้าง ดูวงแดงให้ดี', 'Towering. Watch for the red circle before it slams.'],
    name: ['เปรต', 'Pret'], sprite: 'enemy_pret', voice: 'ogre', h: 180, r: 34, hp: 180, speed: 52, dmg: 24, coin: 12, score: 80 },
  pob:       { bio: ['ผีกินตับ ย่อตัวแล้วพุ่งกัด กัดโดนแล้วเลือดมันเพิ่ม', 'A liver-eater. It crouches, lunges, and heals when it bites.'],
    name: ['ผีปอบ', 'Phi Pob'], sprite: 'enemy_pob', h: 92, r: 24, hp: 55, speed: 108, dmg: 14, coin: 5, score: 30, voice: 'zombie' },
  dancer:    { bio: ['รำวนรอบตัวเรา แล้วซัดกลีบบัวเป็นพัด', 'Circles you while dancing, then flings a fan of petals.'],
    name: ['นางรำผี', 'Ghost Dancer'], sprite: 'enemy_dancer', h: 104, r: 22, hp: 48, speed: 125, dmg: 9, shot: 9, coin: 5, score: 35, floats: true, voice: 'scream' },
  nurse:     { bio: ['ขว้างเข็มฉีดยา โดนแล้วเดินช้าลง', 'Throws syringes that slow you down.'],
    name: ['พยาบาลไร้หน้า', 'Faceless Nurse'], sprite: 'enemy_nurse', h: 96, r: 22, hp: 60, speed: 80, dmg: 12, shot: 8, coin: 5, score: 35, voice: 'scream' },
  crawler:   { bio: ['คลานเร็วกว่าคนวิ่ง และมาเป็นคู่', 'Crawls faster than you can run, and never alone.'],
    name: ['คนไข้คลาน', 'Crawling Patient'], sprite: 'enemy_crawler', h: 62, r: 26, hp: 24, speed: 185, dmg: 9, coin: 3, score: 20, pack: 2, voice: 'zombie' },
  clown:     { bio: ['โยนระเบิด ตายแล้วระเบิดตัวเองด้วย ล่อให้มันระเบิดใส่ผีตัวอื่นได้', 'Lobs bombs and explodes when killed. Make it blow up its friends.'],
    name: ['ตัวตลกผี', 'Ghost Clown'], sprite: 'enemy_clown', h: 98, r: 26, hp: 70, speed: 85, dmg: 12, shot: 18, coin: 6, score: 40, voice: 'laugh' },
  doll:      { bio: ['หยุดนิ่งเมื่อโดนไฟฉายส่อง อย่าหันหลังให้มัน', 'Freezes in your flashlight. Never turn your back on it.'],
    name: ['ตุ๊กตาเชิดผี', 'Cursed Marionette'], sprite: 'enemy_doll', h: 92, r: 20, hp: 42, speed: 235, dmg: 13, coin: 5, score: 35, floats: true, voice: 'wood', wood: true },
  prai:      { bio: ['ดำลงไปแล้วโผล่ใต้เท้าเรา เห็นวงน้ำให้รีบหนี', 'Dives, then rises under your feet. Run from the ripples.'],
    name: ['ผีพราย', 'Drowned Prai'], sprite: 'enemy_prai', h: 96, r: 22, hp: 52, speed: 95, dmg: 10, coin: 5, score: 35, voice: 'scream' },
  krahang:   { bio: ['บินด้วยกระด้ง โฉบลงมาเป็นเส้นตรง', 'Flies on rice baskets and swoops in a straight line.'],
    name: ['ผีกระหัง', 'Krahang'], sprite: 'enemy_krahang', h: 96, r: 26, hp: 58, speed: 130, dmg: 14, coin: 6, score: 40, floats: true, voice: 'zombie' },
  phitakhon: { bio: ['บอส wave 5 พุ่งชนเป็นเส้นตรงและเรียกกุมาร', 'Wave 5 boss. Charges in a line and summons Kuman.'],
    name: ['ผีตาโขนยักษ์', 'Giant Phi Ta Khon'], sprite: 'boss_phitakhon', h: 200, r: 52, hp: 1400, speed: 95, dmg: 20, coin: 100, score: 1000, boss: true },
  king:      { bio: ['บอส wave 10 มี 3 เฟส ยิงกระสุนเป็นเลข 6 และ 7', 'Wave 10 boss. Three phases, and bullets shaped like 6 and 7.'],
    name: ['ราชาผี 67', 'Ghost King 67'], sprite: 'boss_king67', h: 240, r: 70, hp: 2600, speed: 80, dmg: 22, shot: 12, coin: 200, score: 6700, boss: true, floats: true },
  maenak:    { bio: ['รักไม่ยอมตาย ยืดแขนคว้าได้ไกลสุดจอ', 'Love that refused to die. Her arms reach across the whole graveyard.'],
    name: ['แม่นาคแขนยาว', 'Mae Nak the Long-Armed'], sprite: 'boss_maenak', h: 215, r: 46, hp: 2400, speed: 85, dmg: 20, shot: 11, coin: 200, score: 5000, boss: true, floats: true, color: '#ff5a6e', minion: 'ghost',
    moves: [['line', 'fan', 'summon', 'line'], ['blink', 'line3', 'ring', 'blink', 'line3', 'summon']], rage: ['คืนพี่มากมาให้ข้า!', 'GIVE HIM BACK TO ME!'] },
  surgeon:   { bio: ['คนไข้ทุกคนตายบนเตียงเขา แล้วเขาก็ผ่าต่อ', 'Every patient died on his table. He kept operating.'],
    name: ['หมอผ่าตัดคลั่ง', 'The Mad Surgeon'], sprite: 'boss_surgeon', h: 215, r: 54, hp: 2600, speed: 92, dmg: 22, shot: 11, coin: 200, score: 5000, boss: true, color: '#d8f3ff', minion: 'crawler',
    moves: [['fan', 'charge', 'summon', 'fan'], ['charge', 'spiral', 'charge', 'rain', 'summon']], rage: ['ถึงคิวผ่าตัดของคุณแล้ว', 'THE DOCTOR WILL SEE YOU NOW'] },
  ringmaster:{ bio: ['เจ้าของงานที่ไม่เคยปิดงาน ตีแส้ไฟเป็นวง', 'Owner of the show that never ends. His whip burns in circles.'],
    name: ['หัวหน้าคณะสยอง', 'The Ringmaster'], sprite: 'boss_ringmaster', h: 225, r: 46, hp: 2500, speed: 90, dmg: 20, shot: 11, coin: 200, score: 5000, boss: true, color: '#ff7a2a', minion: 'doll',
    moves: [['ring', 'whip', 'rain', 'summon'], ['whip', 'spiral', 'rain', 'ring', 'summon', 'whip']], rage: ['การแสดงรอบสุดท้าย!', 'FINAL ACT!'] },
  naga:      { bio: ['นอนใต้บึงมาร้อยปี ตื่นเพราะกลิ่นเลือด', 'It slept under the swamp for a century. Blood woke it up.'],
    name: ['พญานาคเลือด', 'Blood Naga'], sprite: 'boss_naga', h: 240, r: 64, hp: 2500, speed: 82, dmg: 22, shot: 11, coin: 200, score: 5000, boss: true, color: '#ff2a3f', minion: 'prai',
    moves: [['rain', 'fan', 'charge', 'summon'], ['spiral', 'rain', 'charge', 'ring', 'rain', 'summon']], rage: ['บึงทั้งบึงเดือดเป็นเลือด', 'THE SWAMP BOILS WITH BLOOD'] },
};

// แมป: roster คือ { ผี: [เริ่ม wave, ความถี่] }  tint คือสีคูณบนพื้น  dark คือความมืดปกติ
export const MAPS = {
  village: { name: ['หมู่บ้านผีดุ', 'Haunted Village'], key: 'village_key', tile: 'tile_ground', tint: '#b08c98', night: '9,2,10', dark: 0.9, fog: 1, step: 'gravel', hero: 'tralalero', boss: ['phitakhon', 'king'],
    bio: ['หมู่บ้านที่ทุกคนหายไปในคืนเดียว เหลือแต่ไฟในบ้านที่ยังไม่ดับ', 'Everyone vanished in a single night. The house lights are still on.'],
    gimmick: ['ไม่มีกับดัก เหมาะกับการเริ่มเล่น', 'No traps. A good place to start.'],
    roster: { ghost: [1, 10], kuman: [2, 7], krasue: [3, 4], jiangshi: [4, 4], pret: [6, 1.5] } },
  graveyard: { name: ['ป่าช้าวัดร้าง', 'Temple Graveyard'], key: 'graveyard_key', tile: 'graveyard_tile', tint: '#9a8fa6', night: '4,4,14', dark: 0.93, fog: 2, step: 'gravel', hero: 'ballerina', boss: ['maenak', 'maenak'],
    bio: ['วัดเก่ากลางป่าช้า เทียนนับร้อยเล่มยังติดไฟอยู่ทั้งที่ไม่มีคน', 'A ruined temple among the graves. Hundreds of candles burn, and nobody lit them.'],
    gimmick: ['เทียนคือแสงของเรา ยิงโดนแล้วดับ', 'Candles are your light. Hit them and they go out.'],
    roster: { ghost: [1, 10], kuman: [2, 5], pob: [3, 6], dancer: [4, 4], krasue: [6, 2], pret: [7, 1.2] } },
  hospital: { name: ['โรงพยาบาลร้าง', 'Dead Hospital'], key: 'hospital_key', tile: 'hospital_tile', plain: true, tint: '#a9b4ac', night: '2,8,9', dark: 0.8, fog: 0.4, step: 'tile', hero: 'patapim', boss: ['surgeon', 'surgeon'],
    bio: ['ตึกผู้ป่วยที่ถูกทิ้งไว้ 30 ปี ไฟนีออนยังกะพริบ และยังมีคนกดเรียกพยาบาล', 'Abandoned for 30 years. The lights still flicker, and someone still rings for the nurse.'],
    gimmick: ['ไฟดับทั้งตึกเป็นช่วง ๆ เห็นแค่ไฟฉายกับตาผี', 'Blackouts. Only your flashlight and their eyes remain.'],
    roster: { ghost: [1, 7], crawler: [2, 6], nurse: [3, 4], jiangshi: [5, 3], pob: [6, 2], pret: [8, 1] } },
  carnival: { name: ['งานวัดสยอง', 'Midnight Carnival'], key: 'carnival_key', tile: 'carnival_tile', tint: '#b59a94', night: '14,2,6', dark: 0.88, fog: 0.8, step: 'gravel', hero: 'lirili', boss: ['ringmaster', 'ringmaster'],
    bio: ['ไฟยังเปิด ชิงช้ายังหมุน แต่ไม่มีใครได้กลับบ้าน', 'The lights are on and the wheel still turns, but nobody ever went home.'],
    gimmick: ['รถไฟผีวิ่งตัดฉากเป็นระยะ ชนตายทั้งเราและผี', 'A ghost train tears across the map and hits everyone.'],
    roster: { ghost: [1, 8], doll: [2, 5], clown: [3, 4], kuman: [4, 4], jiangshi: [6, 3], pret: [8, 1] } },
  swamp: { name: ['บึงบัวเลือด', 'Blood Lotus Swamp'], key: 'swamp_key', tile: 'swamp_tile', tint: '#b3a6a0', night: '8,3,8', dark: 0.9, fog: 1.7, step: 'gravel', hero: 'assassino', boss: ['naga', 'naga'],
    bio: ['บึงน้ำสีแดงใต้พระจันทร์เลือด บัวบานทุกครั้งที่มีคนจม', 'Red water under a blood moon. A lotus blooms every time someone drowns.'],
    gimmick: ['เดินในน้ำช้าลง และผีพรายโผล่ได้ทุกที่', 'Water slows you down, and the Prai can rise anywhere.'],
    roster: { ghost: [1, 8], prai: [2, 4], krahang: [3, 4], krasue: [4, 3], dancer: [6, 2], pret: [7, 1] } },
};

export const waveCount = w => 14 + 9 * w; // ผีเยอะ
export const hpScale = w => 1 + 0.08 * (w - 1);
export const GHOST_HP = 0.55, BOSS_HP = 0.85; // แต่ละตัวบางลง
// wave 5 เจอบอสตัวแรก (แมปใหม่คือร่างที่ยังอ่อนกว่า) wave 10 เจอเต็มกำลัง
export const bossFor = (w, map) => (w % 10 === 0 ? [MAPS[map].boss[1], 1] : w % 5 === 0 ? [MAPS[map].boss[0], MAPS[map].boss[0] === MAPS[map].boss[1] ? 0.5 : 1] : null);

export const COMBO = { window: 3, step: 8, maxMult: 5, special: 67, specialTime: 6.7 };
export const DASH = { time: 0.18, speed: 900, cd: 1.6 };

export const UPGRADES = {
  dmg:   { name: ['ดาเมจ +15%', 'Damage +15%'], icon: '💥', price: 70, max: 8 },
  speed: { name: ['ความเร็ว +6%', 'Speed +6%'], icon: '👟', price: 50, max: 5 },
  hp:    { name: ['HP สูงสุด +20', 'Max HP +20'], icon: '❤️', price: 60, max: 6 },
  cd:    { name: ['คูลดาวน์สกิล -10%', 'Skill cooldown -10%'], icon: '⏱️', price: 60, max: 5 },
};
export const upgradePrice = (k, lv) => Math.round(UPGRADES[k].price * 1.45 ** lv / 5) * 5;

// เลเวลผู้เล่นจากคะแนนสะสมทุกรอบ (ไม่มีผลต่อความแรง)
export function levelInfo(xp) {
  let lv = 1, need = 1000;
  while (xp >= need) { xp -= need; lv++; need = Math.round(need * 1.25 / 100) * 100; }
  return { lv, xp, need };
}

// ราคาปลดล็อกถาวรจากหน้าหลัก จ่ายด้วยเหรียญสะสมข้ามรอบ
export const HERO_PRICE = { tungtung: 0, tralalero: 200, ballerina: 300, patapim: 300, lirili: 400, assassino: 400, bananini: 500, bombardiro: 600 };
export const ownPrice = k => (WEAPONS[k].price || 0) * 2;

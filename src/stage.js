// ด่าน: ประตู กล่อง ของดรอป กุญแจ ทางออก ผีดักซุ่ม
import { tr } from './i18n.js';
import { WEAPONS, UPGRADES, GUN_POOL, RARE_GUNS, BLADE_POOL, RARE_BLADES, THOR_ODDS, RARITY, RARE_ODDS, lootTier, blend, coinScale, stageNo, loot, magOf, reserveOf, MAPS } from './config.js';
import { G, rand, clamp, burst, bleed, gibs, stain, seep, lens, floatText, banner, dist, shake } from './state.js';
import { skillLv } from './tree.js';
import { L, T, wallAt, clip, los, look, track, roomAt, mapReach, nearStand } from './world.js';
import { build } from './gen.js';
import { spawnEnemy, noise } from './enemies.js';
import { giveWeapon, refillAmmo, hurtPlayer } from './player.js';
import { hurtEnemy, spray } from './projectiles.js';
import { input, take as pressed } from './input.js';
import { save, store } from './save.js';
import { sfx } from './audio.js';
import { planHunt, updateHunt } from './hunters.js';
import { resetScares, updateScares } from './scares.js';
import { seekFinish, finGore } from './finisher.js';
import { noteId, noteText } from './story.js';
import { waveKill, waveTick } from './wave.js';

export const KEYS = { exit: ['กุญแจทางออก', 'Exit key'], boss: ['กุญแจห้องบอส', 'Boss room key'], vault: ['กุญแจห้องเก็บของ', 'Vault key'], fuse: ['ฟิวส์', 'Fuse'] };
const pick = a => a[Math.floor(Math.random() * a.length)];
const odds = o => { let t = rand(Object.values(o).reduce((a, b) => a + b, 0)); for (const k in o) if ((t -= o[k]) <= 0) return k; };
const say = (t, c = '#ffe9c4', s = 19) => floatText(G.player.x, G.player.y - 118, tr(t), c, s);

export function startFloor(floor) {
  build(G.map, floor); mapReach(L.start.x, L.start.y); const p = G.player;
  Object.assign(p, { x: L.start.x, y: L.start.y, gx: L.start.x, gy: L.start.y, safeX: L.start.x, safeY: L.start.y, keys: {}, trail: [], cds: [0, 0, 0] });
  Object.assign(G, { floor, boss: null, sealed: false, power: floor !== 2, black: 0, gimT: rand(24, 36), time: 0, floorKills: 0, opened: 0, near: null, useT: 0, dimT: 0, train: null });
  G.fin = G.finAt = null; planHunt(floor); resetScares();
  L.items.forEach(i => { Object.assign(i, { t: 0, vx: 0, vy: 0 }); });
  G.items = L.items;
  for (const f of L.foes) { const e = spawnEnemy(f.type, f); e.home = { x: f.x, y: f.y }; if (f.elite) Object.assign(e, { elite: true, big: 1.22, hp: e.hp * 2.4, maxHp: e.maxHp * 2.4 }); if (f.boss) { G.boss = e; e.mode = 'sleep'; } }
  // ผีเฝ้าห้องอาจพกกุญแจไว้เอง
  for (const i of [...G.items]) { const e = Math.random() < 0.45 && i.key !== 'vault' && G.enemies.find(e => !e.def.boss && !e.holds && L.rooms[i.room].id === roomAt(e.x, e.y)); if (e) { e.holds = i.key; G.items.splice(G.items.indexOf(i), 1); } }
  // บันทึกประจำโซน: อยู่ในห้องธรรมดาห้องหนึ่ง เก็บแล้วไม่โผล่อีก
  if (!save.notes[noteId(G.map, floor)]) { const l = L.rooms.filter(m => !['start', 'boss', 'vault', 'corridor'].includes(m.type)), m = pick(l); if (m) drop({ kind: 'note' }, m.cx + rand(-90, 90), m.cy + rand(-50, 50), 0, 0); }
  G.note = null;
  track(p); look(p); banner(tr(['โซน ', 'Zone ']) + floor + '/3', objective(), 2.6); sfx('drum');
}
export function objective() {
  const k = G.player.keys;
  const F = L.fuse, d = L.doors.find(d => d.kind === 'boss'), todo = [];
  if (L.exit.open) return tr(['ทางออกเปิดแล้ว ไปที่ประตูเขียว', 'The exit is open. Get to the green door.']);
  if (G.sealed) return tr(['ฆ่าบอสให้ได้', 'Kill the boss']);
  if (F && F.n < 2) todo.push((k.fuse || 0) + F.n >= 2 ? tr(['ใส่ฟิวส์ที่ตู้ไฟหน้าห้องบอส', 'Put the fuses in the box by the boss room']) : tr(['หาฟิวส์ ', 'Find fuses ']) + ((k.fuse || 0) + F.n) + '/2');
  if (L.need.key && !k.boss && !d?.open) todo.push(tr(KEYS.boss.map((n, i) => ['หา', 'Find the '][i] + n)));
  return todo.join(' + ') || tr(['ไปห้องบอส ประตูแดง', 'Go to the boss room, the red door']);
}
export const drop = (o, x, y, a = rand(6.28), s = rand(70, 130)) => G.items.push({ ...nearStand(x, y), vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, ...o });
// สุ่มอาวุธ: ประชิดกับปืนออกพอ ๆ กัน ถ้ายังไม่มีชนิดไหนจะออกชนิดนั้นง่ายขึ้น  luck = box | rare | boss
export const weaponName = (k, r = 0) => tr(WEAPONS[k].name) + ' (' + RARITY[r].name + ')';
function weapon(luck = 'box') {
  const p = G.player, f = lootTier(G.map, G.floor), s = Math.min(4, Math.floor(f + rand(0.5))), own = p.slots.filter(k => k !== 'knife'), b = own.some(k => WEAPONS[k].blade), g = own.some(k => !WEAPONS[k].blade), blade = Math.random() < (b === g ? 0.52 : b ? 0.3 : 0.72);
  if (Math.random() < blend(THOR_ODDS[luck], f) && !p.ammo.thor && !G.items.some(i => i.gun === 'thor')) return { kind: 'gun', gun: 'thor', ammo: loot('thor', 3) };
  const pool = luck === 'box' ? (blade ? BLADE_POOL : GUN_POOL)[s] : (blade ? RARE_BLADES : RARE_GUNS)[s], l = pool.filter(k => !p.ammo[k] && !G.items.some(i => i.gun === k)), k = pick(l.length ? l : pool);
  return { kind: 'gun', gun: k, ammo: loot(k, +odds(blend(RARE_ODDS[luck], f))) };
}
export const charm = () => { const u = G.player.up, l = Object.keys(UPGRADES).filter(k => u[k] < UPGRADES[k].max && (k !== 'cd' || skillLv(G.player.key, 0))); return { kind: 'charm', up: pick(l.length ? l : ['hp']) }; };
function common() { // ของในกล่องปรับตามสภาพผู้เล่น ไม่ให้ซวยเกินไป
  const p = G.player, hurt = p.hp / p.maxHp, armed = p.slots.some(k => WEAPONS[k].reserve !== Infinity && !WEAPONS[k].blade);
  return { kind: odds({ ammo: armed ? 34 : 0, bandage: hurt < 0.5 ? 40 : 20, medkit: hurt < 0.35 ? 18 : 6, armor: p.armor < 25 ? 14 : 5, rapid: 7, coffee: 8, energy: 8, stone: 3, yantra: p.life ? 0 : 2 }) };
}
function openChest(c) {
  c.open = true; G.opened++; sfx('chest', c); burst(c.x, c.y - 30, 12, c.kind === 'rare' ? '#ff4a5e' : '#d9b27a', 150, 5);
  const out = [];
  if (c.kind === 'box') { out.push(Math.random() < 0.16 ? weapon() : common()); if (Math.random() < 0.6) out.push(common()); }
  if (c.kind === 'gun') { out.push(weapon()); if (Math.random() < 0.5) out.push(common()); }
  if (c.kind === 'rare') { out.push(charm()); out.push(weapon('rare')); if (Math.random() < 0.5) out.push({ kind: pick(['armor', 'stone', 'yantra']) }); out.push(common()); }
  out.forEach((o, i) => drop(o, c.x, c.y + 22, 1.57 + (i - (out.length - 1) / 2) * 0.8, 150));
  for (const t of L.traps) if (t.chest === c && !t.t) { t.t = 0.95; sfx('growl', t); if (t.prop) t.prop.shake = 1; G.zones.push({ x: t.x, y: t.y, r: 46, time: 0.95, max: 0.95 }); }
}
export function gore(e) {
  const d = e.def;
  if (d.voice !== 'ash' && d.voice !== 'wood') sfx(d.boss ? 'roar' : d.voice || 'zombie', e, 1, d.boss ? 0.8 : 1);
  if (d.wood) { burst(e.x, e.y - 45, 26, '#a8835a', 260, 7); sfx('wood', e); } // ตุ๊กตาไม้แตกเป็นเศษ
  if (e.type === 'clown') { G.zones.push({ x: e.x, y: e.y, r: 95, time: 0.55, max: 0.55, dmg: d.shot, all: true }); }
  if (e.fin) return finGore(e);
  // กุมารสลายเป็นเถ้าดำ ไม่มีเลือดและชิ้นส่วน
  if (e.type === 'kuman') { burst(e.x, e.y - 28, 16, '#1d1522', 170, 11); burst(e.x, e.y - 28, 6, '#ffd35c', 110, 4); sfx('candle', e); return; }
  const k = (d.boss ? 2.2 : d.hunter ? 1.8 : d.h > 150 ? 1.5 : 1) * (e.hp < -e.maxHp * 0.4 ? 1.3 : 1); // ตีแรงเกินเลือดที่เหลือ ยิ่งกระจาย
  bleed(e.x, e.y, d.h * 0.5, d.boss ? 200 : 44 * k, e.kx * 0.8, e.ky * 0.7, k);
  gibs(e, k);
  seep(e.x, e.y, d.r * 1.5); for (let i = 0; i < 2 + k; i++) spray(e.x, e.y, rand(20, 42) * Math.sqrt(k));
  stain(e.x, e.y, d.r * 1.9);
  for (let i = 0; i < 4 * k; i++) stain(e.x + rand(-1, 1) * d.r * 2.2, e.y + rand(-1, 1) * d.r * 1.5, d.r * rand(0.4, 1));
  sfx('gore', e);
}
const COINS = { boss: [60, 90, 150], hunter: 30, elite: 12, pret: 10, foe: 3 };
export function earn(n) { save.coins += n; G.coins = (G.coins || 0) + n; }
// สูตรโกง: เสกของลงข้างตัว
export const conjure = o => { const p = G.player, a = rand(6.28); drop({ ...o, wait: 0.6 }, p.x + Math.cos(a) * 50, p.y + Math.sin(a) * 40, a, 30); };
const SOULS = { boss: [110, 150, 200], hunter: 50, elite: 20, pret: 15, foe: 5 };
export function onKill(e) {
  if (G.wave) return waveKill(e);
  const p = G.player, d = e.def;
  G.kills++; G.floorKills++; save.seen[e.type] = (save.seen[e.type] || 0) + 1;
  if (G.kills % 67 === 0) { p.six7 = 6.7; banner('SIX SEVEN!', tr(['ยิงแรง 2 เท่า', 'Double damage']), 2); sfx('laugh'); shake(12); }
  const got = e.def.boss ? SOULS.boss[G.floor - 1] : e.minion ? 0 : d.hunter ? SOULS.hunter : e.elite ? SOULS.elite : SOULS[e.type] || SOULS.foe;
  if (got) { save.souls += got; G.gain = (G.gain || 0) + got; floatText(e.x, e.y - 30, '+' + got, '#8fe9ff', got > 5 ? 24 : 17); }
  if (!e.minion) { const c = Math.round((d.boss ? COINS.boss[G.floor - 1] : d.hunter ? COINS.hunter : e.elite ? COINS.elite : COINS[e.type] || COINS.foe) * coinScale(G.map)); earn(c); floatText(e.x + 26, e.y - 52, '+' + c, '#ffc93c', c > 9 ? 22 : 15); }
  gore(e);
  const near = dist(e, p); if (near < 170 || d.boss) lens(d.boss ? 8 : near < 90 ? 3 : 1, 0.17);
  if (e.holds) drop({ kind: 'key', key: e.holds }, e.x, e.y, 0, 0);
  if (d.boss) {
    sfx('boom', e); shake(18); G.boss = null; G.sealed = false; L.exit.open = true; sfx('switch');
    for (const o of L.doors) if (o.kind === 'boss') openDoor(o);
    for (const o of [charm(), charm(), { kind: 'medkit' }, { kind: 'armor' }, weapon('boss')]) drop(o, e.x, e.y);
    for (const o of [...G.enemies]) if (!o.dead && o.minion) { o.dead = true; gore(o); }
    banner(tr(['บอสตายแล้ว!', 'BOSS DOWN!']), objective(), 2.6); return;
  }
  if (e.minion) return;
  if (d.hunter) { sfx('drum'); shake(12); banner(tr(['ล่ามันกลับได้แล้ว', 'THE HUNTER IS DEAD']), tr(d.name), 2); for (const o of [weapon('rare'), charm(), { kind: 'medkit' }]) drop(o, e.x, e.y); return; }
  if (e.elite) { drop(Math.random() < 0.45 ? weapon(Math.random() < 0.35 ? 'rare' : 'box') : Math.random() < 0.4 ? charm() : common(), e.x, e.y); drop(common(), e.x, e.y); }
  else if (e.type === 'pret') { drop(charm(), e.x, e.y); drop({ kind: 'medkit' }, e.x, e.y); }
  else if (Math.random() < 0.24) drop(common(), e.x, e.y);
}
// ---------- เก็บของ ----------
function take(i) {
  const p = G.player;
  if (i.kind === 'bandage' || i.kind === 'medkit') { if (p.hp >= p.maxHp) return false; const n = i.kind === 'medkit' ? 60 : 25; p.hp = Math.min(p.maxHp, p.hp + n); sfx('heal'); say(['+' + n, '+' + n], '#7dff8a', 22); }
  else if (i.kind === 'ammo') { if (!refillAmmo(p)) return false; sfx('ammo'); say(['+กระสุน', '+Ammo'], '#c5e07a'); }
  else if (i.kind === 'coin') { G.cash += i.value; sfx('coin'); }
  else if (i.kind === 'armor') { if (p.armor >= 50) return false; p.armor = 50; sfx('swap'); say(['+เกราะ', '+Armor'], '#9fd0ff'); }
  else if (i.kind === 'rapid') { p.rapid = 8; sfx('heal'); say(['ยิงรัว!', 'Rapid fire!'], '#ffe14d', 22); }
  else if (i.kind === 'coffee') { p.haste = 12; sfx('drink'); say(['กาแฟเย็น! วิ่งเร็ว', 'Iced coffee! Run!'], '#e0b27a', 22); }
  else if (i.kind === 'energy') { p.power = 12; sfx('drink'); say(['ชูกำลัง! ตีแรง +50%', 'Energy drink! +50% damage'], '#ff8a4a', 22); }
  else if (i.kind === 'yantra') { if (p.life) return false; p.life = 1; sfx('buy'); say(['ยันต์คืนชีพ! ตายแล้วฟื้น 1 ครั้ง', 'Talisman! Revive once'], '#ffd35c', 21); }
  else if (i.kind === 'stone') { // เพิ่มระดับอาวุธที่ถืออยู่ได้ถึง Epic (Legendary ต้องหาเอง) ถ้าเต็มแล้วเลือกชิ้นอื่น
    const can = k => (p.ammo[k].r || 0) < Math.min(2, stageNo(G.map) + 1), k = can(p.weapon) ? p.weapon : p.slots.find(can); if (!k) { if (!(i.nag > G.t)) { i.nag = G.t + 4; say(['อาวุธแรงสุดเท่าที่หินลับทำได้แล้ว', 'Your weapons are already as sharp as a whetstone can make them'], '#ffd9d9', 16); } return false; }
    const a = p.ammo[k]; a.r = (a.r || 0) + 1; a.mag = magOf(k, a.r); sfx('buy'); sfx('glass'); burst(p.x, p.y - 40, 20, RARITY[a.r].color, 240, 6); floatText(p.x, p.y - 118, weaponName(k, a.r), RARITY[a.r].color, 22);
  }
  else if (i.kind === 'charm') { p.up[i.up]++; if (i.up === 'hp') { p.maxHp += 20; p.hp += 20; } sfx('buy'); say(UPGRADES[i.up].name, '#ffb3ff', 21); }
  else if (i.kind === 'note') { save.notes[noteId(G.map, G.floor)] = 1; store(); sfx('swap'); G.note = { text: noteText(G.map, G.floor), n: G.floor, t: G.t }; }
  else if (i.kind === 'key') { p.keys[i.key] = (p.keys[i.key] || 0) + 1; sfx('key'); banner(tr(['ได้', 'Got the ']) + tr(KEYS[i.key]), objective(), 1.8); if (i.key !== 'vault') { noise(1300); sfx('scream', null, 0.7); } } // ผีรอบ ๆ ได้ยินและแห่มา
  else if (i.kind === 'gun') {
    const r = i.ammo.r || 0, own = p.ammo[i.gun], show = () => floatText(p.x, p.y - 118, weaponName(i.gun, r), RARITY[r].color, 22);
    if (own && r > (own.r || 0)) { own.r = r; own.mag = magOf(i.gun, r); own.reserve = Math.max(own.reserve, Math.round(reserveOf(i.gun, r) * 0.35)); sfx('buy'); show(); } // ชิ้นเดิมแต่ระดับสูงกว่า
    else if (own) { if (WEAPONS[i.gun].blade || !refillAmmo(p, i.gun)) return false; sfx('ammo'); say(['+กระสุน', '+Ammo'], '#c5e07a'); }
    else if (i.left) return false; // ชิ้นที่ทิ้งเอง ต้องกดเก็บเท่านั้น
    else if (p.slots.length < 3) { giveWeapon(p, i.gun, i.ammo); show(); }
    else return false;
  }
  return true;
}
export function updateItems(dt) {
  const p = G.player;
  for (const i of G.items) {
    i.t += dt; const f = Math.exp(-6 * dt); i.vx *= f; i.vy *= f;
    if (!wallAt(i.x + i.vx * dt, i.y)) i.x += i.vx * dt; if (!wallAt(i.x, i.y + i.vy * dt)) i.y += i.vy * dt;
    if (i.t < 0.45 || i.wait > i.t) continue;
    const d = dist(i, p);
    if (G.wave && (i.pull || (d < 130 && i.kind === 'coin'))) { const k = Math.min(1, (i.pull ? 1100 : 480) * dt / (d || 1)); i.x += (p.x - i.x) * k; i.y += (p.y - i.y) * k; if (d < 34 && take(i)) i.dead = true; continue; }
    if (i.kind === 'coin' && i.t > 30) { i.dead = true; continue; }
    if (d < 58 && los(p, i) && take(i)) i.dead = true;
  }
  G.items = G.items.filter(i => !i.dead);
}
// ---------- ประตู ----------
const setDoor = (d, v) => { for (let y = d.r; y < d.r + d.h; y++) for (let x = d.c; x < d.c + d.w; x++) L.solid[y * L.w + x] = v; L.flowAt = -1; };
export function openDoor(d) { if (d.open) return; d.open = true; setDoor(d, 0); sfx('door', d); }
const gap = (d, e) => Math.hypot(Math.max(d.l - e.x, 0, e.x - d.R), Math.max(d.t - e.y, 0, e.y - d.B));
// ของที่ยังขาดก่อนเปิดห้องบอสได้
const missing = p => [L.need.key && !p.keys.boss && KEYS.boss, L.need.fuse && L.fuse.n < 2 && ['ไฟ (ฟิวส์)', 'power (fuses)']].filter(Boolean);
function updateDoors(dt) {
  const p = G.player;
  for (const d of L.doors) {
    d.o += ((d.open ? 1 : 0) - d.o) * Math.min(1, dt * 11); d.nag = Math.max(0, (d.nag || 0) - dt);
    if (d.open || (d.kind === 'boss' && G.sealed)) continue;
    if (gap(d, p) < p.r + 12) {
      if (d.kind === 'door') openDoor(d);
      else if (d.kind === 'boss' ? !missing(p).length : p.keys[d.kind]) { if (p.keys[d.kind]) p.keys[d.kind]--; openDoor(d); sfx('reload', d); say(['ไขกุญแจแล้ว', 'Unlocked'], '#ffe14d'); }
      else if (!d.nag) { d.nag = 2.5; sfx('empty'); say(d.kind === 'boss' ? [0, 1].map(n => ['ล็อก ขาด', 'Locked. Needs '][n] + missing(p).map(m => m[n]).join(' + ')) : ['ล็อก ต้องใช้กุญแจห้องเก็บของ', 'Locked. Needs the vault key.'], '#ff8a98', 17); }
    } else if (d.kind === 'door' && G.freeze <= 0) for (const e of G.enemies) if ((e.mode === 'hunt' || e.mode === 'home') && gap(d, e) < Math.min(e.r, 30) + 14) { openDoor(d); break; }
  }
}
// วางอาวุธที่ถืออยู่ลงพื้น
function putDown(p) {
  const k = p.weapon, at = p.slots.indexOf(k); G.items.push({ kind: 'gun', gun: k, ammo: p.ammo[k], x: p.x, y: p.y + 4, vx: 0, vy: 0, t: 0, left: true });
  delete p.ammo[k]; p.slots.splice(at, 1); p.hit = p.sw = null; p.reload = 0; return at;
}
function dropWeapon(p) {
  if (p.slots.length < 2) { say(['เหลือชิ้นสุดท้ายแล้ว', 'This is your last weapon'], '#ffd9d9'); return; }
  const at = putDown(p); p.weapon = p.slots[Math.min(at, p.slots.length - 1)]; sfx('drop');
}
// ---------- กดค้างเพื่อค้น ----------
function updateUse(dt) {
  const p = G.player; if (pressed('drop')) dropWeapon(p); let n = null, m = 98;
  const test = (o, y, info) => { const d = Math.hypot(o.x - p.x, y - p.y); if (d < m) { m = d; n = { o, ...info }; } };
  for (const c of L.chests) if (!c.open) test(c, c.y, { do: 'chest', time: c.kind === 'box' ? 0.7 : 1, label: { box: ['ค้น', 'Search'], gun: ['เปิดกล่องอาวุธ', 'Open weapon case'], rare: ['เปิดกล่องหายาก', 'Open rare chest'] }[c.kind] });
  if (L.fuse && L.fuse.n < 2 && p.keys.fuse) test(L.fuse, L.fuse.y + 30, { do: 'fuse', time: 0.8, label: ['ใส่ฟิวส์', 'Insert fuse'] });
  const full = p.slots.length >= 3;
  if (!n) for (const i of G.items) if (i.kind === 'gun' && (full || i.left) && !p.ammo[i.gun]) test(i, i.y, { do: 'gun', time: 0.3, label: [(full ? 'สลับเป็น' : 'เก็บ') + weaponName(i.gun, i.ammo.r), (full ? 'Swap for ' : 'Take ') + weaponName(i.gun, i.ammo.r)] });
  if (n && !los(p, { x: n.o.x, y: n.do === 'fuse' ? n.o.y + 10 : n.o.y })) n = null;
  if (!input.use) G.useT = 0; else if (G.useT > 0 && n?.o !== G.near?.o) G.useT = 0;
  G.near = n;
  if (!n || !input.use || G.useT < 0) return; // หลังเปิดหรือสลับปืน ต้องปล่อยปุ่มก่อน ไม่งั้นจะสลับกลับไปมา
  if ((G.useT += dt) < n.time) return;
  G.useT = n.do === 'fuse' ? 0 : -1;
  if (n.do === 'chest') openChest(n.o);
  if (n.do === 'gun') { // ช่องเต็ม: ชิ้นที่ถืออยู่วางลงพื้น ไม่ว่าอยู่ช่องไหน
    const i = n.o, at = full ? p.slots.indexOf(p.weapon) : p.slots.length;
    if (full) putDown(p); giveWeapon(p, i.gun, i.ammo, at); i.dead = true; G.items = G.items.filter(x => x !== i); floatText(p.x, p.y - 118, weaponName(i.gun, i.ammo.r), RARITY[i.ammo.r || 0].color, 22);
  }
  if (n.do === 'fuse') {
    p.keys.fuse--; L.fuse.n++; sfx('switch', L.fuse); burst(L.fuse.x, L.fuse.y - 40, 18, '#ffe14d', 220, 5);
    if (L.fuse.n === 2) { G.power = true; shake(6); banner(tr(['ไฟมาแล้ว!', 'POWER ON!']), objective(), 2.4); }
  }
}
// รถไฟผี: รางแดงเตือนก่อน แล้ววิ่งผ่านทางเดิน ชนทุกอย่างบนราง
export const CAR = 150, CARS = 5;
function updateTrain(dt) {
  const q = L.track; if (!q || G.freeze > 0) return; const m = L.rooms[q.room], p = G.player, t = G.train;
  if (!t) { if ((G.gimT -= dt) > 0) return; const dir = Math.random() < 0.5 ? 1 : -1; G.train = { dir, wait: 2.4, x: dir > 0 ? m.l : m.r, y: q.y, l: m.l, r: m.r, hit: new Set() }; sfx('train', { x: clamp(p.x, m.l, m.r), y: q.y }); G.zones.push({ x: m.l, y: q.y, a: 0, len: m.r - m.l, w: 74, time: 2.4, max: 2.4 }); return; }
  if ((t.wait -= dt) > 0) return;
  t.x += t.dir * 1000 * dt; const tail = t.x - t.dir * CAR * CARS, lo = Math.min(t.x, tail), hi = Math.max(t.x, tail), on = o => o.x > lo && o.x < hi && Math.abs(o.y - q.y) < 42;
  if (hi > G.cam.x && lo < G.cam.x + G.cam.w && Math.abs(p.y - q.y) < 500) shake(4);
  if (on(p) && !t.hit.has(p)) { t.hit.add(p); hurtPlayer(35); }
  for (const e of [...G.enemies]) if (!t.hit.has(e) && on(e)) { t.hit.add(e); hurtEnemy(e, 500, t.dir * 700, rand(-300, 300)); }
  if (lo > m.r + 60 || hi < m.l - 60) { G.train = null; G.gimT = rand(16, 26); }
}
export function updateStage(dt) {
  const p = G.player; G.time += dt;
  track(p); updateDoors(dt); updateItems(dt); updateUse(dt);
  for (const t of L.traps) if (t.t > 0 && (t.t -= dt) <= 0) { t.t = -1; if (t.prop) t.prop.shake = 0; const e = spawnEnemy(t.type, clip(t.chest.x, t.chest.y + 20, t.x, t.y, 34)); e.home = { x: e.x, y: e.y }; e.mode = 'hunt'; sfx(e.def.voice || 'scream', e); burst(e.x, e.y - 40, 18, '#2a2030', 200, 9); }
  // เข้าห้องบอสแล้วประตูปิด
  if (G.boss && !G.sealed) { const m = L.rooms[roomAt(p.x, p.y)]; if (m?.type === 'boss') { const d = L.doors.find(d => d.kind === 'boss'); if (gap(d, p) > 60) { d.open = false; setDoor(d, 3); G.sealed = true; p.trail = []; // ย้อนเวลาออกจากห้องบอสไม่ได้

    for (const e of G.enemies) if (gap(d, e) < 30) { e.x = e.gx = d.x; e.y = e.gy = m.y0 * T > d.t ? d.B + 34 : d.t - 34; } // ใครคาประตูอยู่ให้เข้ามาข้างใน
    G.boss.mode = 'hunt'; G.boss.home = null; sfx('slam'); sfx('roar', G.boss); banner(tr(G.boss.def.name), '', 2.2); } } }
  updateTrain(dt); if (!G.wave) { updateHunt(dt); updateScares(dt); } seekFinish(dt);
  // เทียนดับเมื่อโดนกระสุน
  if (G.map === 'graveyard') for (const o of L.props) if (o.kind === 'candles' && o.lit && G.shots.some(s => Math.abs(s.x - o.x) < 40 && s.y - s.z < o.y && s.y - s.z > o.y - 60)) { o.lit = false; sfx('candle', o); burst(o.x, o.y - 40, 12, '#777088', 50, 7); }
  // ไฟดับเป็นช่วง
  if (MAPS[G.map].blackout && G.power) { G.black = Math.max(0, G.black - dt); if ((G.gimT -= dt) <= 0) { G.gimT = rand(28, 44); G.black = 5.5; sfx('switch'); banner(tr(['ไฟดับ', 'LIGHTS OUT']), '', 1.1); } }
  look(p); if (G.wave) return waveTick(dt);
  const x = L.exit;
  if (!x.open && Math.hypot(x.x - p.x, x.y + 20 - p.y) < 60 && !(x.nag > G.time)) { x.nag = G.time + 3; sfx('empty'); say(['ต้องฆ่าบอสก่อน ทางออกถึงจะเปิด', 'Kill the boss to open the exit'], '#ff8a98', 17); }
  return x.open && Math.abs(x.x - p.x) < 40 && p.y - x.y < 34 ? 'exit' : null;
}

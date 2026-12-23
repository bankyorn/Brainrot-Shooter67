// โหมดเวฟ: ลานเปิดลานเดียว ผีมาเป็นระลอก 10 เวฟ บอสที่เวฟ 5 และ 10 พักซื้อของระหว่างเวฟ (กติกาจากเกมตัวแรก)
import { tr } from './i18n.js';
import { ENEMIES, MAPS, PLACES, WEAPONS, UPGRADES, RARITY, stageNo, coinScale, loot, magOf, reserveOf } from './config.js';
import { G, rand, dist, banner, floatText, lens, shake } from './state.js';
import { L, T, mapReach, standable, track, look } from './world.js';
import { arena } from './gen.js';
import { spawnEnemy } from './enemies.js';
import { giveWeapon, refillAmmo } from './player.js';
import { resetScares } from './scares.js';
import { drop, earn, charm, gore } from './stage.js';
import { save, store } from './save.js';
import { sfx } from './audio.js';

export const LAST_WAVE = 10, CROWD = 45, COMBO = { window: 3, step: 8, maxMult: 5, special: 67 };
export const waveCount = w => Math.min(140, 14 + 9 * w);
const HARD = [1, 1.12, 1.26, 1.42, 1.6]; // ด่านลึกผีอึดขึ้น
export const foeHp = () => 0.3 * (1 + 0.08 * (G.wave - 1)) * HARD[stageNo(G.map)];
export const foeDmg = () => (0.82 + 0.03 * Math.min(20, G.wave)) * [1, 1.07, 1.14, 1.21, 1.28][stageNo(G.map)];
export const bossHp = () => (G.wave % 10 ? 0.75 : 0.42 * HARD[stageNo(G.map)]) * (1 + 0.05 * Math.max(0, G.wave - 10)) * HARD[stageNo(G.map)];
export const bossAt = (w, m) => w % 10 === 0 ? PLACES[m].boss[2] : w % 10 === 5 ? PLACES[m].boss[w > 10 ? 1 : 0] : null;
export const mult = () => Math.min(COMBO.maxMult, 1 + Math.floor(G.combo / COMBO.step));

export function openArena() {
  arena(G.map); mapReach(L.start.x, L.start.y); const p = G.player, s = L.start;
  Object.assign(p, { x: s.x, y: s.y, gx: s.x, gy: s.y, safeX: s.x, safeY: s.y, keys: {}, trail: [], cds: [0, 0, 0] });
  Object.assign(G, { floor: 1, boss: null, sealed: false, power: true, black: 0, gimT: rand(16, 24), time: 0, floorKills: 0, opened: 0, near: null, useT: 0, dimT: 0, train: null, hunt: null, note: null, fin: null, finAt: null, combo: 0, comboT: 0 });
  resetScares(); L.seen.fill(1); L.seenV++; track(p); look(p);
}
export function startWave(n) {
  Object.assign(G, { wave: n, left: waveCount(n), spawnT: 1.8, clearT: 0, boss: null, sealed: false, bossNext: bossAt(n, G.map), floor: n < 4 ? 1 : n < 8 ? 2 : 3 });
  for (const o of L.props) o.lit = true; // เทียนติดใหม่ทุกเวฟ
  const fresh = Object.entries(MAPS[G.map].roster).filter(([, r]) => r[0] === n && n > 1).map(([k]) => tr(ENEMIES[k].name));
  banner(tr(['เวฟ ', 'WAVE ']) + n, G.bossNext ? tr(['บอส: ', 'Boss: ']) + tr(ENEMIES[G.bossNext].name) : fresh.length ? tr(['ผีใหม่: ', 'New: ']) + fresh.join(', ') : tr(['เอาตัวรอดให้ได้', 'Stay alive']));
  sfx('drum'); if (G.bossNext) sfx('roar', null, 0.6, 0.8);
}
function pickFoe() {
  const l = Object.entries(MAPS[G.map].roster).filter(([k, r]) => r[0] <= G.wave && !(k === 'pret' && G.enemies.filter(e => e.type === 'pret').length > 3));
  let r = rand(l.reduce((s, [, e]) => s + e[1], 0));
  for (const [k, e] of l) if ((r -= e[1]) <= 0) return k;
  return 'ghost';
}
// จุดเกิดนอกจอ ห่างจากเราพอให้ตั้งตัวทัน
function gate() {
  const c = G.cam, p = G.player; let best = null, far = 0;
  for (let i = 0; i < 40; i++) {
    const q = { x: rand(L.rooms[0].l + 40, L.rooms[0].r - 40), y: rand(L.rooms[0].t + 50, L.rooms[0].b - 30) }, d = dist(q, p); if (!standable(q.x, q.y)) continue;
    if (d > 420 && (q.x < c.x - 30 || q.x > c.x + c.w + 30 || q.y < c.y - 20 || q.y > c.y + c.h + 90)) return q;
    if (d > far) { far = d; best = q; }
  }
  return best || { ...L.start };
}
function send(type, at) { const e = spawnEnemy(type, at); e.mode = 'hunt'; e.timer = rand(0.8, 2.2); return e; }
export function waveTick(dt) {
  const p = G.player;
  if (G.enemies.length && G.combo && (G.comboT -= dt) <= 0) G.combo = 0; // คอมโบไม่ขาดตอนไม่มีผีให้ฆ่า
  if ((G.spawnT -= dt) <= 0) {
    if (G.bossNext) { const e = G.boss = send(G.bossNext, gate()); G.bossNext = null; G.sealed = true; G.spawnT = 3; sfx('roar', e); }
    else if (G.left > 0 && G.enemies.length < CROWD) {
      const type = pickFoe(), n = Math.min(G.left, ENEMIES[type].pack || 1), q = gate();
      for (let i = 0; i < n; i++) { const x = q.x + i * 34, e = send(type, standable(x, q.y) ? { x, y: q.y } : q); G.left--; if (!i && G.wave > 3 && type !== 'pret' && Math.random() < 0.035) Object.assign(e, { elite: true, big: 1.22, hp: e.hp * 2.6, maxHp: e.maxHp * 2.6 }); }
      G.spawnT = (G.boss ? 1.9 : Math.max(0.14, 0.62 - G.wave * 0.05)) * rand(0.6, 1.3);
    }
  }
  if (G.left > 0 || G.bossNext || G.enemies.length) return null;
  if (!G.clearT) { banner(tr(['เคลียร์!', 'CLEARED!']), ''); sfx('slam'); G.foeShots = []; G.zones = []; }
  G.clearT += dt; for (const i of G.items) i.pull = i.kind === 'coin' || i.kind === 'ammo' || i.kind === 'bandage'; // ดูดเหรียญที่เหลือให้หมด
  if (G.clearT < 1.8) return null;
  for (const i of G.items) if (i.kind === 'coin') G.cash += i.value;
  G.items = G.items.filter(i => i.kind !== 'coin'); G.cash += 40 + 12 * G.wave; earn(Math.round((8 + 4 * G.wave) * coinScale(G.map)));
  return G.wave === LAST_WAVE ? 'win' : 'shop';
}
export function waveKill(e) {
  const p = G.player, d = e.def; G.kills++; save.seen[e.type] = (save.seen[e.type] || 0) + 1;
  G.combo++; G.comboT = COMBO.window; G.bestCombo = Math.max(G.bestCombo, G.combo); G.score += Math.round((d.score || (d.boss ? 3000 : 20)) * (e.elite ? 2 : 1) * mult());
  if (G.combo % COMBO.special === 0) { p.six7 = 6.7; banner('SIX SEVEN!', tr(['ยิงแรง 2 เท่า', 'Double damage']), 2); sfx('laugh'); sfx('slam'); shake(12); }
  gore(e); if (dist(e, p) < 120 || d.boss) lens(d.boss ? 8 : 1, 0.16);
  const souls = d.boss ? (G.wave % 10 ? 45 : 90) : e.minion ? 0 : e.elite ? 8 : e.type === 'pret' ? 4 : 1; save.souls += souls; G.gain += souls;
  const worth = d.boss ? (G.wave % 10 ? 100 : 200) : e.minion ? 0 : (d.coin || 3) * (e.elite ? 4 : 1), n = d.boss ? 12 : worth > 6 ? 3 : worth ? 1 : 0;
  for (let i = 0; i < n; i++) drop({ kind: 'coin', value: Math.max(1, Math.round(worth / n)) }, e.x, e.y, rand(6.28), d.boss ? rand(150, 420) : rand(60, 150));
  if (d.boss) {
    sfx('boom', e); shake(18); if (G.boss === e) { G.boss = null; G.sealed = false; } earn(Math.round((G.wave % 10 ? 40 : 100) * coinScale(G.map)));
    for (const o of [{ kind: 'medkit' }, { kind: 'ammo' }, charm()]) drop(o, e.x, e.y);
    if (G.wave % 10 === 0) { G.left = 0; for (const o of [...G.enemies]) if (!o.dead) { o.dead = true; gore(o); } } // บอสใหญ่ตาย ทั้งเวฟจบ
    banner(tr(['บอสตายแล้ว!', 'BOSS DOWN!']), '', 2); return;
  }
  if (e.minion) return; if (e.elite) drop({ kind: 'medkit' }, e.x, e.y);
  const r = Math.random(), k = r < 0.035 ? 'bandage' : r < 0.085 ? (p.slots.some(k => WEAPONS[k].reserve && WEAPONS[k].reserve !== Infinity) ? 'ammo' : null) : r < 0.1 ? 'rapid' : r < 0.11 ? 'coffee' : r < 0.12 ? 'energy' : null;
  if (k) drop({ kind: k }, e.x, e.y);
}
// ---------- ร้านระหว่างเวฟ จ่ายด้วยเงินในรอบ ----------
const PRICES = { cleaver: 40, gloves: 60, smg: 90, nailbat: 90, saw: 120, sword: 120, shotgun: 150, spear: 160, axe: 160, crossbow: 180, katana: 200, hammer: 230, flame: 240, scythe: 260, bazooka: 300, durian: 320, mortar: 360, thor: 900 };
const RANKUP = [90, 180, 380], upPrice = (k, lv) => Math.round(UPGRADES[k].price * 1.45 ** lv / 5) * 5;
const HAVE = ['มีแล้ว', 'Owned'], FULL = ['เต็มแล้ว', 'Full'];
export function goods() {
  const p = G.player, full = p.slots.length > 2, guns = p.slots.filter(k => !WEAPONS[k].blade && WEAPONS[k].reserve !== Infinity), out = [];
  for (const k of p.slots) { const r = p.ammo[k].r || 0; out.push({ id: 'rank-' + k, img: WEAPONS[k].sprite, name: WEAPONS[k].name, note: r > 2 ? [RARITY[3].name, RARITY[3].name] : [`${RARITY[r].name} → ${RARITY[r + 1].name}`, `${RARITY[r].name} → ${RARITY[r + 1].name}`], rar: RARITY[Math.min(3, r + 1)].color, price: RANKUP[r] || 0, off: r > 2 && ['สูงสุด', 'Maxed'], set: 'own' }); }
  out.push({ id: 'heal', img: 'item_medkit', name: ['เติม HP +50', 'Heal 50 HP'], note: [`${Math.ceil(p.hp)} / ${p.maxHp}`, `${Math.ceil(p.hp)} / ${p.maxHp}`], price: 25, off: p.hp >= p.maxHp && FULL, set: 'aid' },
    { id: 'ammo', img: 'item_ammo', name: ['เติมกระสุนเต็ม', 'Refill ammo'], note: ['ทุกกระบอก', 'All guns'], price: 30, off: !guns.length ? ['ยังไม่จำเป็น', 'Not needed'] : guns.every(k => p.ammo[k].reserve >= reserveOf(k, p.ammo[k].r)) && FULL, set: 'aid' },
    { id: 'armor', img: 'item_armor', name: ['เกราะ', 'Armor'], note: ['กันดาเมจ 50', 'Absorbs 50 damage'], price: 45, off: p.armor >= 50 && FULL, set: 'aid' },
    { id: 'life', img: 'item_yantra', name: ['ยันต์คืนชีพ', 'Talisman'], note: ['ตายแล้วฟื้น 1 ครั้ง', 'Revive once'], price: 220, off: p.life && HAVE, set: 'aid' });
  for (const k in UPGRADES) out.push({ id: 'up-' + k, img: 'item_charm_' + k, name: UPGRADES[k].name, note: [`เลเวล ${p.up[k]}/${UPGRADES[k].max}`, `Level ${p.up[k]}/${UPGRADES[k].max}`], price: upPrice(k, p.up[k]), off: p.up[k] >= UPGRADES[k].max && ['สูงสุด', 'Maxed'], set: 'up' });
  for (const k in PRICES) { const w = WEAPONS[k]; if (!p.ammo[k]) out.push({ id: 'gun-' + k, img: w.sprite, name: w.name, note: w.blade ? [`ประชิด ${w.dmg} · ${w.rate}/s`, `Melee ${w.dmg} · ${w.rate}/s`] : [`แรง ${w.dmg}${w.pellets > 1 ? '×' + w.pellets : ''} · ${w.rate}/s`, `Dmg ${w.dmg}${w.pellets > 1 ? '×' + w.pellets : ''} · ${w.rate}/s`], rar: RARITY[w.min || 0].color, price: PRICES[k], set: w.blade ? 'melee' : 'gun', swap: full }); }
  return out;
}
export function purchase(id) {
  const g = goods().find(g => g.id === id), p = G.player; if (!g || g.off || G.cash < g.price) return false;
  const [, what, k] = /^([a-z]+)-?(.*)$/.exec(id); G.cash -= g.price;
  if (what === 'rank') { const a = p.ammo[k], was = reserveOf(k, a.r); a.r = (a.r || 0) + 1; a.mag = magOf(k, a.r); if (Number.isFinite(a.reserve)) a.reserve += Math.max(0, reserveOf(k, a.r) - was); }
  if (what === 'heal') p.hp = Math.min(p.maxHp, p.hp + 50);
  if (what === 'ammo') while (refillAmmo(p));
  if (what === 'armor') p.armor = 50;
  if (what === 'life') p.life = 1;
  if (what === 'up') { p.up[k]++; if (k === 'hp') { p.maxHp += 20; p.hp += 20; } }
  if (what === 'gun') { // ช่องเต็ม แทนชิ้นที่เลือกไว้
    const at = p.slots.length > 2 ? p.slots.indexOf(p.weapon) : p.slots.length; if (p.slots.length > 2) { delete p.ammo[p.weapon]; p.slots.splice(at, 1); p.hit = p.sw = null; }
    giveWeapon(p, k, loot(k, WEAPONS[k].min || 0, 1), at);
  }
  return true;
}
// บันทึกผลหลังจบแต่ละเวฟ คืน true ถ้าคะแนนเป็นสถิติใหม่
export function record() {
  const b = save.waves[G.map] ||= { w: 0, n: 0, s: 0 }; if (G.player.hp > 0) b.w = Math.max(b.w, G.wave); const best = !G.cheated && G.score > b.s; if (best) b.s = G.score; store(); return best;
}

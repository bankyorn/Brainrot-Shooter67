// สูตรโกง: ปุ่มทองในหน้าตั้งค่าและหน้าหยุดเกม
import { WEAPONS, HEROES, BLADE_PRICE, RARITY, loot } from './config.js';
import { G } from './state.js';
import { tr } from './i18n.js';
import { save, store } from './save.js';
import { conjure } from './stage.js';
import { sfx } from './audio.js';
import { show } from './ui.js';
const $ = id => document.getElementById(id);
const SWITCH = {
  god: ['อมตะ', 'God mode'], one: ['นัดเดียวตาย', 'One-hit kill'], lock: ['ล็อกเป้าอัตโนมัติ', 'Auto lock-on'],
  ammo: ['กระสุนไม่หมด', 'Infinite ammo'], cd: ['สกิลไม่ต้องรอ', 'No skill cooldown'], all: ['เปิดทุกด่าน', 'Unlock all stages'],
};
const GOODS = { medkit: ['กล่องยา', 'Medkit'], armor: ['เกราะ', 'Armor'], yantra: ['ยันต์คืนชีพ', 'Talisman'], stone: ['หินปลุกเสก', 'Charmed stone'], energy: ['ชูกำลัง', 'Energy'], charm: ['เครื่องราง', 'Charm'] };
let back = 'menu', msg = '', rank = 3;
export const usingCheat = () => save.lock || ['god', 'one', 'ammo', 'cd'].some(k => save.cheat[k]);
export function openCheat() { back = G.mode === 'menu' ? 'menu' : 'pause'; msg = ''; draw(); show('cheat'); }
export function closeCheat() { show(back); return back; }
const on = k => k === 'lock' ? save.lock : save.cheat[k];
export function cheat(k) {
  const [, name, n] = /^([a-z]+)-?(.*)$/.exec(k);
  if (SWITCH[k]) { if (k === 'lock') save.lock = !save.lock; else save.cheat[k] = !save.cheat[k]; msg = `${tr(SWITCH[k])}: ${tr(on(k) ? ['เปิด', 'On'] : ['ปิด', 'Off'])}`; }
  else if (name === 'coins') { save.coins += +n; sfx('coin'); msg = tr(['ได้เหรียญ +', 'Coins +']) + n; }
  else if (name === 'souls') { save.souls += +n; sfx('coin'); msg = tr(['ได้วิญญาณ +', 'Souls +']) + n; }
  else if (name === 'cash') { G.cash += +n; sfx('coin'); msg = tr(['เงินในรอบ +', 'Run money +']) + n; }
  else if (name === 'heroes') { save.owned = Object.keys(HEROES); sfx('buy'); msg = tr(['ได้ตัวละครครบทุกตัว', 'All characters unlocked']); }
  else if (name === 'blades') { save.blades = Object.keys(BLADE_PRICE); sfx('buy'); msg = tr(['ได้อาวุธประชิดครบทุกชิ้น', 'All melee weapons unlocked']); }
  else if (name === 'rank') rank = +n;
  else if (G.mode !== 'pause') return;
  else if (name === 'gun') { const r = Math.max(rank, WEAPONS[n].min || 0); conjure({ kind: 'gun', gun: n, ammo: loot(n, r, 1) }); msg = tr(['เสก ', 'Spawned ']) + tr(WEAPONS[n].name) + ' (' + RARITY[r].name + ')'; }
  else if (name === 'item') { conjure(n === 'charm' ? { kind: 'charm', up: ['dmg', 'speed', 'hp'][Math.floor(Math.random() * 3)] } : { kind: n }); msg = tr(['เสก ', 'Spawned ']) + tr(GOODS[n]); }
  store(); draw();
}
function draw() {
  const live = back === 'pause', el = $('cheat'), y = el.querySelector('.cbody')?.scrollTop || 0;
  const btn = (k, t) => `<button class="gold" data-act="cheat:${k}">${t}</button>`;
  el.innerHTML = `<div class="panel cheats"><header><h2>${tr(['สูตรโกง', 'Cheats'])}</h2><p role="status">${msg}</p><button class="btn go" data-act="uncheat">${tr(['กลับ', 'Back'])}</button></header><div class="cbody">
    <div class="cgrid">${Object.keys(SWITCH).map(k => `<button class="set" data-act="cheat:${k}" aria-pressed="${!!on(k)}"><span>${tr(SWITCH[k])}</span><b>${tr(on(k) ? ['เปิด', 'On'] : ['ปิด', 'Off'])}</b></button>`).join('')}</div>
    <h3>${tr(['เสกเงิน', 'Money'])} <small>${tr(['เหรียญ ', 'Coins '])}${save.coins.toLocaleString()} · ${tr(['วิญญาณ ', 'Souls '])}${save.souls.toLocaleString()}</small></h3>
    <div class="row left">${btn('coins-1000', tr(['เหรียญ +1,000', 'Coins +1,000']))}${btn('coins-10000', tr(['เหรียญ +10,000', 'Coins +10,000']))}${live && G.wave ? btn('cash-1000', tr(['เงินในรอบ +1,000', 'Run money +1,000'])) : ''}${btn('souls-1000', tr(['วิญญาณ +1,000', 'Souls +1,000']))}${btn('heroes', tr(['ปลดทุกตัวละคร', 'All characters']))}${btn('blades', tr(['ปลดอาวุธประชิดทุกชิ้น', 'All melee']))}</div>
    <h3>${tr(['เสกของ', 'Spawn items'])}</h3>${live ? `<div class="row left">${RARITY.map((r, i) => `<button class="rank" data-act="cheat:rank-${i}" aria-pressed="${i === rank}" style="--rar:${r.color}">${r.name}</button>`).join('')}</div>
    <div class="spawn">${Object.entries(WEAPONS).map(([k, w]) => `<button data-act="cheat:gun-${k}"><img src="assets/${w.sprite}.webp" alt=""><span>${tr(w.name)}</span></button>`).join('')}</div>
    <div class="row left">${Object.entries(GOODS).map(([k, t]) => btn('item-' + k, tr(t))).join('')}${btn('skip', tr(G.wave ? ['ผ่านเวฟนี้เลย', 'Skip this wave'] : ['ผ่านโซนนี้เลย', 'Skip this zone']))}</div>` : `<p>${tr(['เข้าเล่นก่อน แล้วกดหยุดเกมเพื่อเสกอาวุธและของลงพื้น', 'Start a stage, then pause to spawn weapons and items at your feet.'])}</p>`}</div></div>`;
  el.querySelector('.cbody').scrollTop = y;
}

import { HEROES, WEAPONS, WEAPON_KEYS, UPGRADES, upgradePrice, COMBO } from './config.js';
import { G } from './state.js';
import { save, store } from './save.js';
import { press } from './input.js';
import { giveWeapon, refillAmmo, skillCooldown } from './player.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
let act;
const cache = {};
const set = (id, v) => { if (cache[id] !== v) { cache[id] = v; $(id).textContent = v; } };
const width = (id, k) => { $(id).style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; };
export function show(id) {
  $('loading-screen').hidden = true;
  document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
  $('hud').hidden = id === 'menu' || id === 'heroes';
  document.body.classList.toggle('playing', !id);
  if (id) $(id).querySelector('.go')?.focus({ preventScroll: true });
}
export function initUI(actions) {
  act = actions;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const [name, arg] = b.dataset.act.split(':');
    if (name === 'press') return;
    ({ ...act, sound: () => { save.sound = !save.sound; store(); toggles(); }, shake: () => { save.shake = !save.shake; store(); toggles(); }, hero: pickHero, buy })[name](arg);
  });
  document.querySelectorAll('[data-act^="press:"]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(b.dataset.act.slice(6)); }));
  $('weapons').innerHTML = WEAPON_KEYS.map((k, i) => `<button class="slot" data-w="${k}" aria-label="${WEAPONS[k].name}" hidden><b>${i + 1}</b><img src="assets/${WEAPONS[k].sprite}.png" alt=""></button>`).join('');
  $('weapons').querySelectorAll('button').forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); press('w' + i); }));
  toggles();
}
function toggles() {
  document.querySelectorAll('[data-act=sound]').forEach(b => { b.textContent = save.sound ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด'; });
  document.querySelectorAll('[data-act=shake]').forEach(b => { b.textContent = save.shake ? '📳 จอสั่น: เปิด' : '📴 จอสั่น: ปิด'; });
}
export function menu() {
  $('best').textContent = save.best ? `สถิติสูงสุด ${save.best.toLocaleString()} คะแนน · wave ${save.bestWave}` : 'ผ่านให้ครบ 10 wave ก่อนฟ้าสาง!';
  show('menu');
}
export function heroes() { drawHeroes(); show('heroes'); }
function drawHeroes() {
  $('hero-list').innerHTML = Object.entries(HEROES).map(([k, h]) => {
    const open = save.unlocked.includes(k);
    return `<button class="card hero ${save.hero === k ? 'sel' : ''}" data-act="hero:${k}" aria-pressed="${save.hero === k}" ${open ? '' : 'disabled'}>
      <img src="assets/${h.sprite}.png" alt=""><strong>${h.name}</strong>
      <span>❤️ ${h.hp} &nbsp; 👟 ${h.speed}</span><em>${h.skill}</em><small>${open ? h.desc : '🔒 ' + h.lock}</small></button>`;
  }).join('');
  $('endless').hidden = !save.endless;
}
function pickHero(k) { save.hero = k; store(); drawHeroes(); document.querySelector(`[data-act="hero:${k}"]`).focus(); }

export function shop(note = '') { $('shop-note').textContent = note; drawShop(); show('shop'); $('shop').scrollTop = 0; }
const healPrice = 25, ammoPrice = 30;
function drawShop() {
  const p = G.player;
  $('shop-title').textContent = `จบ wave ${G.wave}`; $('shop-coins').textContent = p.coins;
  const card = (id, icon, name, price, off, note) => `<button class="card buy" data-act="buy:${id}" ${off || p.coins < price ? 'disabled' : ''}>
    ${icon}<strong>${name}</strong><small>${note}</small><span class="price">${off || '🪙 ' + price}</span></button>`;
  const emo = s => `<i>${s}</i>`, pic = s => `<img src="assets/${s}.png" alt="">`;
  const extra = Object.keys(p.ammo).filter(k => k !== 'pistol');
  $('shop-list').innerHTML = WEAPON_KEYS.slice(1).map(k => { const w = WEAPONS[k];
    return card(k, pic(w.sprite), w.name, w.price, p.ammo[k] && 'มีแล้ว', w.blast ? `ระเบิดวงกว้าง ${w.dmg}` : `ดาเมจ ${w.dmg}${w.pellets > 1 ? '×' + w.pellets : ''} · ${w.rate}/วิ`); }).join('')
    + card('heal', pic('item_heart'), 'เติม HP +50', healPrice, p.hp >= p.maxHp && 'เต็มแล้ว', `${Math.ceil(p.hp)} / ${p.maxHp}`)
    + card('ammo', pic('item_ammo'), 'เติมกระสุนเต็ม', ammoPrice, !extra.length ? 'ยังไม่จำเป็น' : extra.every(k => p.ammo[k].reserve >= WEAPONS[k].reserve) && 'เต็มแล้ว', 'ทุกกระบอก')
    + Object.entries(UPGRADES).map(([k, u]) => card('up-' + k, emo(u.icon), u.name, upgradePrice(k, p.up[k]), p.up[k] >= u.max && 'สูงสุด', `เลเวล ${p.up[k]}/${u.max}`)).join('');
}
function buy(id) {
  const p = G.player;
  if (G.mode !== 'shop') return;
  const up = id.startsWith('up-') && id.slice(3);
  const price = up ? upgradePrice(up, p.up[up]) : id === 'heal' ? healPrice : id === 'ammo' ? ammoPrice : WEAPONS[id].price;
  if (p.coins < price) return;
  p.coins -= price; sfx('buy');
  if (up) { p.up[up]++; if (up === 'hp') { p.maxHp += 20; p.hp += 20; } }
  else if (id === 'heal') p.hp = Math.min(p.maxHp, p.hp + 50);
  else if (id === 'ammo') refillAmmo(p);
  else giveWeapon(p, id);
  drawShop();
  const same = document.querySelector(`[data-act="buy:${id}"]`);
  (same.disabled ? $('shop').querySelector('.go') : same).focus({ preventScroll: true });
}
export function result(win, notes) {
  $('over-title').textContent = win ? 'ฟ้าสางแล้ว! ชนะ!' : 'โดนผีหลอกซะแล้ว';
  $('over').classList.toggle('win', win);
  $('over-stats').innerHTML = [['คะแนน', G.score.toLocaleString()], ['ถึง wave', G.wave], ['ปราบผี', G.kills], ['คอมโบสูงสุด', G.bestCombo]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('over-notes').textContent = notes.join(' · ');
  $('continue').hidden = !win; show('over');
}
export function hud() {
  const p = G.player, w = WEAPONS[p.weapon], a = p.ammo[p.weapon];
  width('hp-fill', p.hp / p.maxHp); set('hp-text', `${Math.ceil(p.hp)} / ${p.maxHp}`);
  set('coins', '🪙 ' + p.coins); set('wave', `WAVE ${G.wave}${G.endless ? ' ∞' : ''}`); set('score', G.score.toLocaleString());
  set('remain', `ผีเหลือ ${G.left + G.enemies.length + (G.bossPending ? 1 : 0)}`);
  set('ammo', p.reload > 0 ? 'รีโหลด...' : `${a.mag} / ${a.reserve === Infinity ? '∞' : a.reserve}`); set('gun', w.name);
  $('weapons').querySelectorAll('.slot').forEach(b => { b.hidden = !p.ammo[b.dataset.w]; b.classList.toggle('sel', b.dataset.w === p.weapon); });
  const cd = p.skillCd / skillCooldown(p);
  document.querySelectorAll('.cd-skill').forEach(b => { b.style.setProperty('--cd', cd); b.classList.toggle('ready', cd <= 0); });
  document.querySelectorAll('.cd-dash').forEach(b => { b.style.setProperty('--cd', p.dashCd / 1.6); b.classList.toggle('ready', p.dashCd <= 0); });
  const on = G.combo > 1; $('combo').hidden = !on;
  if (on) { set('combo-n', G.combo); set('combo-x', `×${Math.min(COMBO.maxMult, 1 + Math.floor(G.combo / COMBO.step))}`); width('combo-fill', G.comboT / COMBO.window); }
  const six = p.six7 > 0 ? `67! ดาเมจ ×2 (${p.six7.toFixed(1)})` : '', rap = p.rapid > 0 ? `⚡ ยิงรัว (${p.rapid.toFixed(0)})` : '';
  set('buffs', [six, rap].filter(Boolean).join('  '));
  const b = G.boss && !G.boss.dead ? G.boss : null; $('boss').hidden = !b;
  if (b) { set('boss-name', b.def.name); width('boss-fill', b.hp / b.maxHp); }
}

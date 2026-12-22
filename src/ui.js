import { HERO_PRICE, ownPrice, HEROES, ENEMIES, MAPS, levelInfo, WEAPONS, WEAPON_KEYS, UPGRADES, upgradePrice, COMBO } from './config.js';
import { G } from './state.js';
import { tr, setLang } from './i18n.js';
import { save, store, unlock } from './save.js';
import { KIT, skillCooldown } from './skills.js';
import { press } from './input.js';
import { giveWeapon, refillAmmo } from './player.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
const cache = {};
const set = (id, v) => { if (cache[id] !== v) { cache[id] = v; $(id).textContent = v; } };
const width = (id, k) => { k = Math.round(Math.max(0, Math.min(1, k)) * 200) / 200; if (cache['w' + id] !== k) { cache['w' + id] = k; $(id).style.transform = `scaleX(${k})`; } };
export function show(id) {
  $('loading-screen').hidden = true;
  document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
  $('hud').hidden = !!id;
  document.body.classList.toggle('playing', !id);
  if (id) $(id).querySelector('.go')?.focus({ preventScroll: true });
}
export function loading() { $('loading').textContent = tr(MAPS[save.map].name) + '...'; show('loading-screen'); $('loading-screen').hidden = false; }
// เต็มจอ: iPhone ไม่ยอมให้เว็บขยายเอง ต้องเพิ่มไปหน้าจอโฮมแทน
const doc = document, root = doc.documentElement, fsReq = root.requestFullscreen || root.webkitRequestFullscreen;
const canFull = !!fsReq && (doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? false);
const iPhone = /iPhone|iPod/.test(navigator.userAgent), standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
export const isFull = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
const showFull = !standalone && (canFull || iPhone);
let tipT;
function tip(t) { $('tip').textContent = t; $('tip').hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { $('tip').hidden = true; }, 6000); }
function full() {
  if (!canFull) { tip(tr(['บน iPhone: กดปุ่มแชร์ แล้วเลือก "เพิ่มไปยังหน้าจอโฮม" จากนั้นเปิดเกมจากไอคอน จะเต็มจอเอง', 'On iPhone: tap Share, choose "Add to Home Screen", then open the game from its icon to play fullscreen.'])); return; }
  const r = isFull() ? (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc) : fsReq.call(root);
  r?.catch?.(() => tip(tr(['เบราว์เซอร์นี้ไม่อนุญาตให้เปิดเต็มจอ', 'This browser did not allow fullscreen.'])));
}
export function initUI(actions) {
  doc.body.classList.toggle('no-fs', !showFull);
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) doc.addEventListener(n, () => { toggles(); if (G.mode === 'menu') draw(); if (!isFull()) actions.pause(); });
  const flip = k => () => { save[k] = !save[k]; store(); toggles(); if (G.mode === 'menu') draw(); };
  const acts = { ...actions, sound: flip('sound'), shake: flip('shake'), lock: flip('lock'), full, tab: openTab, pick, hero: pickHero, buy, own, equip,
    lang: () => { setLang(save.lang === 'en' ? 'th' : 'en'); toggles(); if (G.mode === 'menu') draw(); } };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const [name, arg] = b.dataset.act.split(':');
    if (name === 'press') return;
    const act = b.dataset.act; if (name !== 'buy') sfx('ui');
    acts[name](arg);
    // หน้าถูกวาดใหม่ ให้โฟกัสกลับไปที่ปุ่มเดิม
    if (!b.isConnected) document.querySelector(`[data-act="${act}"]`)?.focus({ preventScroll: true });
  });
  addEventListener('keydown', e => {
    if (G.mode !== 'menu' || e.ctrlKey || e.metaKey) return;
    const d = { KeyQ: -1, KeyE: 1 }[e.code], a = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code];
    if (d) openTab(TABS[(TABS.indexOf(tab) + d + TABS.length) % TABS.length]);
    if (a && tab !== 'settings') { const l = Object.keys(LISTS[tab]); pick(l[(l.indexOf(sel[tab]) + a + l.length) % l.length]); }
  });
  document.querySelectorAll('[data-act="press:dash"]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(b.dataset.act.slice(6)); }));
  cache.owned = null;
  $('weapons').innerHTML = WEAPON_KEYS.map((k, i) => `<button class="slot" data-w="${k}" aria-label="${tr(WEAPONS[k].name)}" hidden><b>${i + 1}</b><img src="assets/${WEAPONS[k].sprite}.webp" alt=""></button>`).join('');
  $('weapons').querySelectorAll('button').forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); press('w' + i); }));
  toggles();
}
const onOff = v => tr(v ? ['เปิด', 'On'] : ['ปิด', 'Off']);
function toggles() {
  document.querySelectorAll('.box [data-act=sound]').forEach(b => { b.textContent = tr(['เสียง: ', 'Sound: ']) + onOff(save.sound); });
  document.querySelectorAll('.box [data-act=full]').forEach(b => { b.textContent = tr(['เต็มจอ: ', 'Fullscreen: ']) + onOff(isFull()); });
  document.querySelectorAll('.box [data-act=lock]').forEach(b => { b.textContent = tr(['ล็อกเป้า: ', 'Lock-on: ']) + onOff(save.lock); });
  document.querySelectorAll('.box [data-act=shake]').forEach(b => { b.textContent = tr(['จอสั่น: ', 'Shake: ']) + onOff(save.shake); });
}

// ---------- หน้าหลักแบบแท็บ ----------
const TABS = ['maps', 'heroes', 'arsenal', 'ghosts', 'settings'];
const LISTS = { maps: MAPS, heroes: HEROES, arsenal: WEAPONS, ghosts: ENEMIES };
const sel = { maps: save.map, heroes: save.hero, arsenal: 'pistol', ghosts: 'ghost' };
let tab = 'maps';
export function menu() { sel.heroes = save.hero; draw(); show('menu'); }
function openTab(t) { tab = t; draw(); $('tab-body').scrollTop = 0; }
function pick(k) { sel[tab] = k; if (tab === 'heroes' && save.unlocked.includes(k)) { save.hero = k; store(); } if (tab === 'maps') { save.map = k; store(); } draw(); }
function pickHero(k) { openTab('heroes'); pick(k); }
// ซื้อถาวรด้วยเหรียญในกระเป๋า
const priceOf = (t, k) => t === 'heroes' ? HERO_PRICE[k] : ownPrice(k);
const has = (t, k) => (t === 'heroes' ? save.unlocked : save.guns).includes(k);
function own(k) {
  const c = priceOf(tab, k);
  if (has(tab, k) || save.bank < c) return;
  save.bank -= c;
  if (tab === 'heroes') { unlock(k); save.hero = k; } else { save.guns.push(k); save.gun = k; sfx('reload'); }
  store(); sfx('buy'); draw();
}
function equip(k) { save.gun = k; store(); sfx('swap'); draw(); }
function wallet(k) {
  const c = priceOf(tab, k), purse = `<span class="purse">${tr(['กระเป๋าเงิน', 'Wallet'])} 🪙 ${save.bank.toLocaleString()}</span>`;
  if (!has(tab, k)) return `<div class="own"><button class="btn" data-act="own:${k}" ${save.bank < c ? 'disabled' : ''}>${save.bank < c ? tr(['ขาดอีก', 'Need']) + ' 🪙 ' + (c - save.bank) : tr(['ปลดล็อก', 'Unlock']) + ' 🪙 ' + c}</button>${purse}</div>`;
  if (tab === 'arsenal') return `<div class="own"><button class="btn" data-act="equip:${k}" ${save.gun === k ? 'disabled' : ''}>${save.gun === k ? tr(['ถือตอนเริ่ม', 'Starting weapon']) : tr(['ถือตอนเริ่มเกม', 'Start with this'])}</button>${purse}</div>`;
  return `<div class="own">${purse}</div>`;
}
const isOpen = (t, k) => t === 'heroes' ? save.unlocked.includes(k) : t === 'ghosts' ? !!save.seen[k] : true;
const stat = (n, v, max, label = v) => `<div class="stat"><span>${n}</span><b>${label}</b><i style="--v:${Math.min(1, v / max)}"></i></div>`;
function info(k, d, open) {
  const { lv, xp, need } = levelInfo(save.xp);
  if (tab === 'heroes') return `
    <div class="title"><div class="level"><b><em>${lv}</em></b><span>${tr(['เลเวล', 'Level'])}</span></div><div><small>${tr(['ผู้ล่าผี', 'Ghost hunter'])}</small><h2>${d.name}</h2></div></div>
    ${wallet(k)}
    <div class="xp"><span>XP</span><span>${xp.toLocaleString()} / ${need.toLocaleString()}</span><i style="--v:${xp / need}"></i></div>
    ${stat('HP', d.hp, 150)}${stat(tr(['ความเร็ว', 'Speed']), d.speed, 280)}
    <h3>${tr(['สกิลประจำตัว', 'Skill & ability'])}</h3>
    ${KIT[k].map((s, i) => `<div class="skill kit"><div class="sigil">${skillIcon(k, i)}</div><div><strong>${tr(s.name)}</strong><small>${s.cd}s</small><p>${tr(s.desc)}</p></div></div>`).join('')}
    <p>${tr(d.bio)}</p>
    ${open ? '' : `<p class="need">${LOCK} ${tr(['หรือปลดล็อกฟรี: ', 'Or free: '])}${tr(d.lock)}</p>`}
    ${save.best ? `<p class="best">${tr(['สถิติ ', 'Best '])}${save.best.toLocaleString()} · wave ${save.bestWave}</p>` : ''}`;
  if (tab === 'maps') { const b = ENEMIES[d.boss[1]], done = save.cleared[k] || 0, met = !!save.seen[d.boss[1]]; return `
    <div class="title"><div><small>${done >= 10 ? tr(['พิชิตแล้ว', 'Conquered']) : done ? tr(['ผ่านถึง wave ', 'Cleared to wave ']) + done : tr(['ยังไม่เคยรอด', 'No survivors yet'])}</small><h2>${tr(d.name)}</h2></div></div>
    <p>${tr(d.bio)}</p>
    <h3>${tr(['อันตรายในแมป', 'Map hazard'])}</h3><p>${tr(d.gimmick)}</p>
    <h3>${tr(['บอส', 'Boss'])}</h3><div class="skill foe ${met ? '' : 'dim'}"><div class="sigil"><img src="assets/${b.sprite}.webp" alt=""></div><strong>${met ? tr(b.name) : '???'}</strong></div>
    <h3>${tr(['ผ่าน wave 3 ปลดล็อกฟรี', 'Clear wave 3 to unlock free'])}</h3><div class="skill foe"><div class="sigil"><img src="assets/${HEROES[d.hero].sprite}.webp" alt=""></div><strong>${HEROES[d.hero].name}</strong></div>`; }
  if (tab === 'arsenal') return `
    <div class="title"><div><small>${has(tab, k) ? tr(['มีติดตัวทุกรอบ', 'Yours in every run']) : tr(['ปลดล็อกครั้งเดียว ติดตัวทุกรอบ', 'Unlock once, keep it every run'])}</small><h2>${tr(d.name)}</h2></div></div>
    ${wallet(k)}
    ${stat(tr(['ดาเมจ', 'Damage']), d.dmg * d.pellets, 150, d.pellets > 1 ? `${d.dmg} × ${d.pellets}` : d.dmg)}
    ${stat(tr(['ความเร็วยิง', 'Fire rate']), d.rate, 18, d.rate + '/s')}${stat(tr(['ระยะ', 'Range']), d.range, 1000)}${stat(tr(['แม็กกาซีน', 'Magazine']), d.mag, 120)}
    ${has(tab, k) ? '' : `<h3>${tr(['ซื้อใช้เฉพาะรอบ ในร้านระหว่าง wave', 'For one run, in the shop'])}</h3><p class="cost">🪙 ${d.price}</p>`}`;
  return `
    <div class="title"><div><small>${d.boss ? tr(['บอส', 'Boss']) : Object.values(MAPS).filter(m => m.roster[k]).map(m => tr(m.name)).join(' · ')}</small><h2>${open ? tr(d.name) : '???'}</h2></div></div>
    <p>${open ? tr(d.bio) : tr(['ยังไม่เคยฆ่า ออกไปล่ามันก่อน', 'Not killed yet. Go hunt it down first.'])}</p>
    ${open ? stat('HP', d.hp, d.boss ? 2800 : 180) + stat(tr(['ความเร็ว', 'Speed']), d.speed, 330) + stat(tr(['ดาเมจ', 'Damage']), d.dmg, 25) : ''}
    <h3>${tr(['ฆ่าไปแล้ว', 'Killed'])}</h3><p class="cost">${(save.seen[k] || 0).toLocaleString()}</p>`;
}
const LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1v11H6V10Zm2.500 0h5V7a2.500 2.500 0 0 0-5 0Z"/></svg>';
const ico = p => `<svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
const SIGIL = {
  tungtung: ico('<path d="M9 33 30 8l8 7L16 38Z"/><path d="M7 35l6 6-4 3-5-5Z"/><path d="M34 27l9 3M31 33l7 7M27 37l2 8" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>'),
  tralalero: ico('<path d="M14 14c4 7 9 9 17 11 9 2 13 5 13 11H13Z"/><path d="M3 18h7M1 26h9M4 34h6" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>'),
  bombardiro: ico('<path d="M17 4h14l-4 8c7 4 7 17-3 32C14 29 14 16 21 12Z"/>'),
  ballerina: ico('<path d="M24 6a18 18 0 0 1 18 18l-6-3A13 13 0 0 0 24 11ZM24 42A18 18 0 0 1 6 24l6 3a13 13 0 0 0 12 10Z"/><circle cx="24" cy="24" r="6"/>'),
  patapim: ico('<path d="M22 4h5v16l9-8 3 4-12 11v5l11 10-4 3-10-9-10 9-4-3 12-12v-3L10 16l3-4 9 8Z"/>'),
  lirili: ico('<path d="M10 4h28v5c0 7-6 10-9 15 3 5 9 8 9 15v5H10v-5c0-7 6-10 9-15-3-5-9-8-9-15Z"/>'),
  assassino: ico('<path d="m24 3 5 16 16 5-16 5-5 16-5-16-16-5 16-5Z"/>'),
  bananini: ico('<path d="M34 4c10 20-6 38-28 36l-1-5C20 34 29 22 29 5Z"/>'),
};
const skillIcon = (k, i) => i === 2 ? SIGIL[k] : ico(KIT[k][i].icon);
function draw() {
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.act === 'tab:' + tab));
  $('menu').dataset.tab = tab; $('endless').hidden = !save.endless;
  $('menu').style.setProperty('--key', `url(assets/${MAPS[save.map].key}.webp)`); $('where').textContent = `${tr(MAPS[save.map].name)} · ${HEROES[save.hero].name}`;
  document.querySelector('.hub .go').disabled = !save.unlocked.includes(sel.heroes) && tab === 'heroes';
  const el = $('tab-body');
  if (tab === 'settings') {
    const row = (act, name, on) => `<button class="set" data-act="${act}" aria-pressed="${on}"><span>${name}</span><b>${onOff(on)}</b></button>`;
    const key = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    el.innerHTML = `<div class="settings"><section><h2>${tr(['ตั้งค่า', 'Settings'])}</h2>${row('sound', tr(['เสียง', 'Sound']), save.sound)}${row('shake', tr(['จอสั่น', 'Screen shake']), save.shake)}${row('lock', tr(['ล็อกเป้าอัตโนมัติ', 'Auto lock-on']), save.lock)}${showFull ? row('full', tr(['เต็มจอ', 'Fullscreen']), isFull()) : ''}
      <button class="set" data-act="lang"><span>ภาษา / Language</span><b>${tr(['ไทย', 'English'])}</b></button></section>
      <section><h2>${tr(['วิธีเล่น', 'Controls'])}</h2><dl class="keys-list">${document.body.classList.contains('touch')
        ? key(tr(['ลากซีกซ้าย', 'Drag left side']), tr(['เดิน', 'Move'])) + key(tr(['ลากซีกขวา', 'Drag right side']), tr(['เล็งและยิง', 'Aim and fire'])) + key(tr(['กดปุ่มหมัดค้าง', 'Hold the fist']), tr(save.lock ? ['ยิงผีใกล้สุด', 'Fire at the nearest ghost'] : ['ยิงไปทางที่หัน', 'Fire where you face'])) + key(tr(['ลากปุ่มสกิล', 'Drag a skill']), tr(['เล็งจุดที่จะยิง', 'Aim it'])) + key(tr(['แตะรูปปืน', 'Tap a weapon']), tr(['เปลี่ยนปืน', 'Switch']))
        : key('WASD', tr(['เดิน', 'Move'])) + key(tr(['เมาส์', 'Mouse']), tr(['เล็งและยิง', 'Aim and fire'])) + key('Space', tr(['พุ่งหลบ', 'Dash'])) + key('Q · E · F', tr(['สกิล 1 · 2 · ท่าไม้ตาย', 'Skill 1 · 2 · ultimate'])) + key('1-8', tr(['เปลี่ยนปืน', 'Switch weapon'])) + key('R', tr(['รีโหลด', 'Reload'])) + key('Esc', tr(['หยุดเกม', 'Pause']))}</dl></section></div>`;
    // เครดิตเสียงตามสัญญาอนุญาต CC-BY
    el.insertAdjacentHTML('beforeend', `<details class="credits"><summary>${tr(['เครดิตเสียง', 'Sound credits'])}</summary><p>${tr(['เสียงอัดจริงจากชุดเสียงของเกม C-Dogs SDL นำมาผสมและปรับแต่ง', 'Real recordings from the C-Dogs SDL sound set, mixed and edited.'])}<br>CC-BY 3.0 / 4.0: Michel Baradari, OnlyTheGhosts, RSilveira_88, Autistic Lucario, Snapper4298, kantouth, spookymodem, Blender Foundation, morganpurkis, toxicwafflezz, CGEffex, kMoon, juskiddink, swuing, ceberation, EminYILDIRIM, Eelke<br>${tr(['เพลง', 'Music'])}: The 9th Circle, Joth (CC0)</p></details>`);
    return;
  }
  const list = LISTS[tab], k = sel[tab], d = list[k], open = isOpen(tab, k), keep = el.querySelector('.roster');
  const pos = keep && keep.dataset.tab === tab ? [keep.scrollTop, keep.scrollLeft] : [0, 0];
  el.innerHTML = `<div class="roster" data-tab="${tab}">${Object.entries(list).map(([n, x]) => { const o = isOpen(tab, n);
    return `<button class="frame ${o ? '' : 'locked'}" data-act="pick:${n}" aria-pressed="${n === k}"><span class="pic"><img src="assets/${x.sprite || x.key}.webp" loading="lazy" alt=""></span>${o ? '' : LOCK}
      <span class="cap">${tab === 'heroes' && n === save.hero ? tr(['ใช้งานอยู่', 'Equipped']) : o ? tr(x.name) : tab === 'ghosts' ? '???' : tr(['ล็อก', 'Locked'])}</span></button>`; }).join('')}</div>
    <div class="stage ${open ? '' : 'locked'}"><img src="assets/${tab === 'heroes' ? d.sprite + '_portrait' : d.sprite || d.key}.webp" alt="${open ? tr(d.name) : ''}"></div>
    <div class="info">${info(k, d, open)}</div>`;
  const r = el.querySelector('.roster'); [r.scrollTop, r.scrollLeft] = pos;
}

export function shop(note = '') { $('shop-note').textContent = note; drawShop(); show('shop'); $('shop').querySelector('.scroll').scrollTop = 0; }
const healPrice = 25, ammoPrice = 30;
function drawShop() {
  const p = G.player;
  $('shop-title').textContent = tr(['จบ wave ', 'Cleared wave ']) + G.wave; $('shop-coins').textContent = p.coins;
  const card = (id, icon, name, price, off, note) => `<button class="card buy" data-act="buy:${id}" ${off || p.coins < price ? 'disabled' : ''}>
    ${icon}<strong>${name}</strong><small>${note}</small><span class="price">${off || '🪙 ' + price}</span></button>`;
  const emo = s => `<i>${s}</i>`, pic = s => `<img src="assets/${s}.webp" alt="">`;
  const extra = Object.keys(p.ammo).filter(k => k !== 'pistol');
  $('shop-list').innerHTML = WEAPON_KEYS.slice(1).map(k => { const w = WEAPONS[k];
    return card(k, pic(w.sprite), tr(w.name), w.price, p.ammo[k] && tr(['มีแล้ว', 'Owned']), w.melee ? tr(['ประชิด ', 'Melee ']) + w.dmg + `×${w.rate}/s` : w.flame ? tr(['เผาต่อเนื่อง', 'Burns']) : w.blast ? tr(['ระเบิดวงกว้าง ', 'Blast ']) + w.dmg : `${tr(['ดาเมจ', 'Dmg'])} ${w.dmg}${w.pellets > 1 ? '×' + w.pellets : ''} · ${w.rate}/s`); }).join('')
    + card('heal', pic('item_heart'), tr(['เติม HP +50', 'Heal 50 HP']), healPrice, p.hp >= p.maxHp && tr(['เต็มแล้ว', 'Full']), `${Math.ceil(p.hp)} / ${p.maxHp}`)
    + card('ammo', pic('item_ammo'), tr(['เติมกระสุนเต็ม', 'Refill ammo']), ammoPrice, !extra.length ? tr(['ยังไม่จำเป็น', 'Not needed']) : extra.every(k => p.ammo[k].reserve >= WEAPONS[k].reserve) && tr(['เต็มแล้ว', 'Full']), tr(['ทุกกระบอก', 'All weapons']))
    + Object.entries(UPGRADES).map(([k, u]) => card('up-' + k, emo(u.icon), tr(u.name), upgradePrice(k, p.up[k]), p.up[k] >= u.max && tr(['สูงสุด', 'Maxed']), `${tr(['เลเวล', 'Level'])} ${p.up[k]}/${u.max}`)).join('');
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
  if (id in WEAPONS) sfx('reload');
  const same = document.querySelector(`[data-act="buy:${id}"]`);
  (same.disabled ? $('shop').querySelector('.go') : same).focus({ preventScroll: true });
}
export function result(win, notes) {
  $('over-title').textContent = tr(win ? ['ฟ้าสางแล้ว! ชนะ!', 'Dawn breaks. You win!'] : ['โดนผีหลอกซะแล้ว', 'The ghosts got you']);
  $('over').classList.toggle('win', win);
  $('over-stats').innerHTML = [[tr(['คะแนน', 'Score']), G.score.toLocaleString()], [tr(['ถึง wave', 'Wave']), G.wave], [tr(['ปราบผี', 'Kills']), G.kills], [tr(['คอมโบสูงสุด', 'Best combo']), G.bestCombo]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('over-notes').textContent = notes.join(' · ');
  $('continue').hidden = !win; show('over');
}
function cooldown(q, left, max, num = true) {
  const b = cache[q] ??= document.querySelector(q), t = left > 0 && num ? String(Math.ceil(left)) : '';
  const k = Math.ceil(Math.max(0, left) / max * 60) / 60; if (b.cd !== k) { b.cd = k; b.style.setProperty('--cd', k); b.classList.toggle('ready', !k); }
  if (b.num !== t) { b.num = t; b.querySelector('em').textContent = t; }
}
export function hud() {
  const p = G.player, w = WEAPONS[p.weapon], a = p.ammo[p.weapon];
  width('hp-fill', p.hp / p.maxHp); set('hp-text', `${Math.ceil(p.hp)} / ${p.maxHp}`);
  set('coins', '🪙 ' + p.coins); set('wave', `WAVE ${G.wave}${G.endless ? ' ∞' : ''}`); set('score', G.score.toLocaleString());
  set('remain', `${tr(['ผีเหลือ', 'Ghosts left'])} ${G.left + G.enemies.length + (G.bossPending ? 1 : 0)}`);
  set('ammo', p.reload > 0 ? tr(['รีโหลด...', 'Reloading...']) : `${a.mag} / ${a.reserve === Infinity ? '∞' : a.reserve}`); set('gun', tr(w.name));
  const owned = Object.keys(p.ammo).join() + p.weapon;
  if (cache.owned !== owned) cache.owned = owned, $('weapons').querySelectorAll('.slot').forEach(b => { b.hidden = !p.ammo[b.dataset.w]; b.classList.toggle('sel', b.dataset.w === p.weapon); });
  const id = p.key + save.lang;
  if (cache.kit !== id) { cache.kit = id; KIT[p.key].forEach((s, i) => { const b = document.querySelector('.s' + i); b.querySelector('.ic').innerHTML = skillIcon(p.key, i); b.querySelector('small').textContent = tr(s.name); }); }
  for (let i = 0; i < 3; i++) cooldown('.s' + i, p.cds[i], skillCooldown(p, i));
  cooldown('.sk.dash', p.dashCd, 1.6, false);
  const on = G.combo > 1; $('combo').hidden = !on;
  if (on) { set('combo-n', G.combo); set('combo-x', `×${Math.min(COMBO.maxMult, 1 + Math.floor(G.combo / COMBO.step))}`); width('combo-fill', G.comboT / COMBO.window); }
  const six = p.six7 > 0 ? `67! ${tr(['ดาเมจ', 'Damage'])} ×2 (${p.six7.toFixed(1)})` : '', rap = p.rapid > 0 ? `⚡ ${tr(['ยิงรัว', 'Rapid fire'])} (${p.rapid.toFixed(0)})` : '';
  set('buffs', [six, rap].filter(Boolean).join('  '));
  const b = G.boss && !G.boss.dead ? G.boss : null; $('boss').hidden = !b;
  if (b) { set('boss-name', tr(b.def.name)); width('boss-fill', b.hp / b.maxHp); }
}

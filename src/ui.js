import { BLADE_PRICE, HEROES, ENEMIES, MAPS, WEAPONS, UPGRADES, PLACES, RARITY, ORDER, PRICE, stageNo } from './config.js';
import { openPages, endPages, noteId, noteText } from './story.js';
import { openCheat, closeCheat } from './cheats.js';
import { swapOut } from './player.js';
import { goods, purchase, mult, bossAt, LAST_WAVE, COMBO } from './wave.js';
import { L } from './world.js';
import { drawMap } from './map.js';
import { objective, KEYS } from './stage.js';
import { G } from './state.js';
import { tr, setLang } from './i18n.js';
import { save, store } from './save.js';
import { KIT, skillCooldown } from './skills.js';
import { press } from './input.js';
import { NODES, MAX, levels, skillLv, skillDmg, skillCd, total, state, buy, anyReady, baseHp } from './tree.js';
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
  const acts = { ...actions, node: n => pickNode(+n), side: t => { side = t; drawGrow(); }, buy: () => buyNode(), vol: d => { save.vol = Math.max(0, Math.min(10, save.vol + +d)); store(); volume(); }, shake: flip('shake'), cheats: openCheat, mode: m => { save.mode = m; sel.maps = save.map; if (!isOpen('maps', save.map)) { save.map = ORDER[0]; sel.maps = save.map; } store(); draw(); }, take: buyGood, forge, wield: k => { if (save.blades.includes(k)) wield(k); draw(); }, hold: k => { const p = G.player; if (p.ammo[k]) { p.weapon = k; if (!WEAPONS[k].blade) p.lastGun = k; p.reload = 0; p.hit = p.sw = null; } sfx('swap'); drawShop(); }, uncheat: () => { if (closeCheat() === 'menu') menu(); }, hire, tale: k => story([...openPages(k), ...(save.best[k] ? endPages(k) : [])], menu), page: turn, skipstory: () => turn(99), hush: () => { G.note = null; }, scare: flip('scare'), smooth: flip('smooth'), full, tab: openTab, pick,
    lang: () => { setLang(save.lang === 'en' ? 'th' : 'en'); toggles(); if (G.mode === 'menu') draw(); } };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const [name, arg] = b.dataset.act.split(':');
    if (name === 'press') return;
    const act = b.dataset.act; sfx('ui');
    acts[name](arg);
    // หน้าถูกวาดใหม่ ให้โฟกัสกลับไปที่ปุ่มเดิม
    if (!b.isConnected) document.querySelector(`[data-act="${act}"]`)?.focus({ preventScroll: true });
  });
  addEventListener('keydown', e => {
    if (growing()) { // หน้าอัพพลัง: ลูกศรเลือกช่อง Enter อัพ
      const a = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code];
      if (a) { e.preventDefault(); pickNode((node + a + 6) % 6); } else if (e.code === 'Enter' && !e.repeat && e.target.tagName !== 'BUTTON') buyNode();
      return;
    }
    if (!$('story').hidden && (e.code === 'Escape' || e.code === 'ArrowRight')) { e.preventDefault(); turn(e.code === 'Escape' ? 99 : 1); return; }
    if (G.mode !== 'menu' || $('menu').hidden || e.ctrlKey || e.metaKey) return;
    const d = { KeyQ: -1, KeyE: 1 }[e.code], a = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code];
    if (d) openTab(TABS[(TABS.indexOf(topTab()) + d + TABS.length) % TABS.length]);
    if (a && tab !== 'settings') { const l = Object.keys(LISTS[tab]); pick(l[(l.indexOf(sel[tab]) + a + l.length) % l.length]); }
  });
  document.querySelectorAll('[data-act="press:dash"], [data-act="press:finish"]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(b.dataset.act.slice(6)); }));
  cache.owned = null;
  $('weapons').innerHTML = [0, 1, 2].map(i => `<button class="slot"><b>${i + 1}</b><img alt=""></button>`).join('');
  $('map').addEventListener('pointerdown', e => { e.preventDefault(); bigMap(); });
  $('weapons').querySelectorAll('button').forEach((b, i) => b.addEventListener('pointerdown', e => { e.preventDefault(); press('w' + i);
    clearTimeout(holding); if (e.pointerType !== 'mouse') holding = setTimeout(() => G.player?.weapon === G.player?.slots[i] && press('drop'), 600); })); // กดค้างที่ช่อง = ทิ้ง
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => clearTimeout(holding));
  toggles();
}
let holding = 0;
const onOff = v => tr(v ? ['เปิด', 'On'] : ['ปิด', 'Off']);
const volRow = () => { const n = tr(['เสียง', 'Volume']); return `<div class="vol" role="group" aria-label="${n}"><span>${n}</span><button data-act="vol:-1" aria-label="${tr(['ลดเสียง', 'Volume down'])}">−</button><i aria-hidden="true">${'<u></u>'.repeat(10)}</i><b aria-live="polite"></b><button data-act="vol:1" aria-label="${tr(['เพิ่มเสียง', 'Volume up'])}">+</button></div>`; };
function volume() { // ขีดระดับเสียงและปุ่มที่สุดทางแล้ว
  document.querySelectorAll('.vol').forEach(e => { e.querySelectorAll('u').forEach((u, i) => u.classList.toggle('on', i < save.vol)); e.querySelector('b').textContent = save.vol * 10 + '%'; const [a, z] = e.querySelectorAll('button'); a.setAttribute('aria-disabled', save.vol < 1); z.setAttribute('aria-disabled', save.vol > 9); });
}
function toggles() {
  $('pvol').innerHTML = volRow(); volume();
  document.querySelectorAll('.box [data-act=full]').forEach(b => { b.textContent = tr(['เต็มจอ: ', 'Fullscreen: ']) + onOff(isFull()); });
  document.querySelectorAll('.box [data-act=shake]').forEach(b => { b.textContent = tr(['จอสั่น: ', 'Shake: ']) + onOff(save.shake); });
}

// ---------- หน้าหลักแบบแท็บ ----------
const TABS = ['maps', 'heroes', 'arsenal', 'settings'];
// แท็บที่มีสองหมวดในหน้าเดียว
const SHOP = [['heroes', ['ตัวละคร', 'Characters']], ['blades', ['อาวุธประชิด', 'Melee']]], GUIDE = [['arsenal', ['อาวุธ', 'Weapons']], ['ghosts', ['ผี', 'Ghosts']]];
const PAIR = { heroes: SHOP, blades: SHOP, arsenal: GUIDE, ghosts: GUIDE }, topTab = () => PAIR[tab]?.[0][0] || tab;
const LISTS = { maps: Object.fromEntries(ORDER.map(k => [k, MAPS[k]])), heroes: HEROES, arsenal: WEAPONS, blades: Object.fromEntries(Object.keys(BLADE_PRICE).map(k => [k, WEAPONS[k]])), ghosts: ENEMIES };
const sel = { maps: save.map, heroes: save.hero, arsenal: 'pistol', blades: save.blade, ghosts: 'ghost' };
let tab = 'maps';
export function menu() { sel.heroes = save.hero; sel.maps = save.map; draw(); show('menu'); }
function openTab(t) { tab = t; draw(); $('tab-body').scrollTop = 0; }
function pick(k) { sel[tab] = k; if (tab === 'heroes' && owns(k)) { save.hero = k; store(); } if (tab === 'maps' && isOpen('maps', k)) { save.map = k; store(); } if (tab === 'blades' && save.blades.includes(k)) wield(k); draw(); }
function wield(k) { save.blade = sel.blades = k; store(); sfx('eq_blade'); }
function forge(k) { if (save.blades.includes(k) || save.coins < BLADE_PRICE[k]) { sfx('empty'); return; } save.coins -= BLADE_PRICE[k]; save.blades.push(k); sfx('buy'); wield(k); draw(); }
const owns = k => save.owned.includes(k);
function hire(k) { if (owns(k) || save.coins < PRICE[k]) { sfx('empty'); return; } save.coins -= PRICE[k]; save.owned.push(k); save.hero = k; store(); sfx('buy'); sfx('drum'); draw(); }
const isOpen = (t, k) => t === 'maps' ? save.cheat.all || k === ORDER[0] || (save.mode === 'wave' ? (save.waves[k]?.w || 0) >= LAST_WAVE || (save.waves[ORDER[stageNo(k) - 1]]?.w || 0) >= LAST_WAVE : !!save.best[k] || !!save.best[ORDER[stageNo(k) - 1]]) : t === 'ghosts' ? !!save.seen[k] : true;
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const stat = (n, v, max, label = v) => `<div class="stat"><span>${n}</span><b>${label}</b><i style="--v:${Math.min(1, v / max)}"></i></div>`;
function info(k, d, open) {
  const head = (small, h) => `<div class="title"><div><small>${small}</small><h2>${h}</h2></div></div>`;
  if (tab === 'blades') { const own = save.blades.includes(k), price = BLADE_PRICE[k], poor = save.coins < price; return `${head(own ? k === save.blade ? tr(['พกอยู่', 'Equipped']) : tr(['มีแล้ว', 'Owned']) : tr(['ราคา ', 'Price ']) + price.toLocaleString() + tr([' เหรียญ', ' coins']), tr(d.name))}
    ${own ? '' : `<button class="btn go grow-btn" data-act="forge:${k}" ${poor ? 'disabled' : ''}>${poor ? tr(['ขาดอีก ', 'Need ']) + (price - save.coins).toLocaleString() : tr(['ซื้อชิ้นนี้', 'Buy'])}<small>${COIN}${price.toLocaleString()}</small></button>`}
    <p class="wallet">${COIN}${save.coins.toLocaleString()} ${tr(['เหรียญ', 'coins'])}</p><p>${tr(d.tip)}</p>
    ${stat(tr(['ดาเมจ', 'Damage']), d.dmg, 120)}${stat(tr(['ความเร็วตี', 'Attack rate']), d.rate, 6, d.rate + '/s')}${stat(tr(['ระยะ', 'Range']), d.range, 200)}
    <p>${tr(['ซื้อครั้งเดียวใช้ได้ตลอด พกได้ทีละชิ้นทั้งสองโหมด ไม่ดรอปในด่าน อัประดับได้ในร้านระหว่างเวฟ', 'Buy once, keep forever. Carry one at a time in both modes. Melee weapons never drop in stages, and can be upgraded in the wave shop.'])}</p>`; }
  if (tab === 'heroes') return `${head(owns(k) ? tr(['มีแล้ว', 'Owned']) : tr(['ราคา ', 'Price ']) + PRICE[k].toLocaleString() + tr([' เหรียญ', ' coins']), d.name)}
    ${owns(k) ? `<button class="btn go grow-btn" data-act="grow">${tr(['อัพพลัง', 'Upgrade'])}<small>${SOUL}${save.souls.toLocaleString()}</small></button>` : `<button class="btn go grow-btn" data-act="hire:${k}" ${save.coins < PRICE[k] ? 'disabled' : ''}>${save.coins < PRICE[k] ? tr(['ขาดอีก ', 'Need ']) + (PRICE[k] - save.coins).toLocaleString() : tr(['ซื้อตัวนี้', 'Buy'])}<small>${COIN}${PRICE[k].toLocaleString()}</small></button>`}
    <p class="wallet">${COIN}${save.coins.toLocaleString()} ${tr(['เหรียญ', 'coins'])}</p>
    ${stat('HP', baseHp(k), 190)}${stat(tr(['ความเร็ว', 'Speed']), d.speed, 280)}
    <h3>${tr(['สกิลประจำตัว', 'Skills'])}</h3>
    ${KIT[k].map((s, i) => `<div class="skill kit ${skillLv(k, i) ? '' : 'off'}"><div class="sigil">${skillIcon(k, i)}</div><div><strong>${tr(s.name)}</strong><small>${skillLv(k, i) ? 'Lv. ' + skillLv(k, i) + ' · ' + s.cd + 's' : tr(['ยังไม่ปลดล็อก', 'Locked'])}</small><p>${tr(s.desc)}</p></div></div>`).join('')}
    <p>${tr(d.bio)}</p>`;
  if (tab === 'maps' && save.mode === 'wave') { const b = save.waves[k]; return `
    ${head(tr(['โหมดเวฟ · ด่าน ', 'Wave mode · Stage ']) + (stageNo(k) + 1) + ' · ' + tr(DANGER[stageNo(k)]), open ? tr(d.name) : '???')}
    ${open ? `<p>${tr(['ผีบุกมาเป็นระลอก 10 เวฟ เก็บเหรียญที่มันดรอปไปซื้ออาวุธในร้านระหว่างเวฟ ผ่านเวฟ 10 แล้วเปิดด่านต่อไป', 'Survive 10 waves. Pick up the coins ghosts drop and spend them in the shop between waves. Clear wave 10 to unlock the next stage.'])}</p>${carryRow()}
    <div class="record"><div><small>${tr(['เวฟสูงสุด', 'Best wave'])}</small><b>${b?.w || 0}${(b?.w || 0) >= LAST_WAVE ? ' ★' : '/' + LAST_WAVE}</b></div><div><small>${tr(['คะแนนสูงสุด', 'Best score'])}</small><b>${(b?.s || 0).toLocaleString()}</b></div></div>
    <h3>${tr(['บอส', 'Boss'])}</h3>${[5, 10].map(w => { const n = bossAt(w, k), e = ENEMIES[n], s = save.seen[n]; return `<div class="skill foe ${s ? '' : 'dim'}"><div class="sigil"><img src="assets/${e.sprite}.webp" alt=""></div><strong>${s ? tr(e.name) : '???'}</strong><small>${tr(['เวฟ ', 'Wave '])}${w}</small></div>`; }).join('')}
    <h3>${tr(['อันตรายในแมป', 'Hazard'])}</h3><p>${tr(d.gimmick)}</p>` : `<p class="need">${tr(['ผ่านเวฟ 10 ของด่าน ', 'Clear wave 10 of stage '])}${stageNo(k)}${tr([' ก่อนถึงจะเข้าได้', ' to unlock this one'])}</p>`}`; }
  if (tab === 'maps') { const P = PLACES[k]; return `
    ${head(tr(['ด่าน ', 'Stage ']) + (stageNo(k) + 1) + ' · ' + tr(DANGER[stageNo(k)]), open ? tr(d.name) : '???')}
    ${open ? '' : `<p class="need">${tr(['ผ่านด่าน ', 'Clear stage '])}${stageNo(k)}${tr([' ก่อนถึงจะเข้าได้', ' to unlock this one'])}</p>`}
    ${open ? `<p>${tr(d.bio)}</p>${carryRow()}<button class="btn alt tale" data-act="tale:${k}">${tr(['อ่านเรื่องราว', 'Read the story'])}</button>
    <h3>${tr(['บันทึกคนหลงทาง ', 'Lost notes '])}${[1, 2, 3].filter(f => save.notes[noteId(k, f)]).length}/3</h3>${[1, 2, 3].map(f => `<p class="paper ${save.notes[noteId(k, f)] ? '' : 'off'}">${save.notes[noteId(k, f)] ? tr(noteText(k, f)) : tr(['ยังหาไม่เจอ อยู่ในโซน ', 'Not found yet. Zone ']) + f}</p>`).join('')}` : ''}
    ${open ? `<ol class="floors">${[['หากุญแจห้องบอส', 'Find the boss room key'], ['หาฟิวส์ 2 อัน เปิดไฟห้องบอส', 'Find 2 fuses to power the boss room'], ['หาทั้งกุญแจและฟิวส์', 'Find both the key and the fuses']].map(t => `<li>${tr(t)}</li>`).join('')}</ol>
    <h3>${tr(['อันตรายในแมป', 'Hazard'])}</h3><p>${tr(d.gimmick)}</p>
    <h3>${tr(['บอส', 'Boss'])}</h3>${P.boss.map((n, i) => { const b = ENEMIES[n], s = save.seen[n]; return `<div class="skill foe ${s ? '' : 'dim'}"><div class="sigil"><img src="assets/${b.sprite}.webp" alt=""></div><strong>${s ? tr(b.name) : '???'}</strong><small>${tr(['โซน ', 'Zone '])}${i + 1}</small></div>`; }).join('')}
    ${save.best[k] ? `<p>${tr(['หนีออกมาได้ ', 'Escaped '])}${save.best[k].n} ${tr(['ครั้ง', 'times'])}${save.best[k].t ? tr([' เร็วสุด ', ', best ']) + clock(save.best[k].t) : ''}</p>` : ''}` : ''}`; }
  if (tab === 'arsenal') return `${head(k === 'knife' ? tr(['อาวุธประชิดเริ่มต้น', 'Starting melee weapon']) : d.blade ? tr(['อาวุธประชิด ซื้อที่ร้านค้า', 'Melee, sold in the shop']) : tr(['ปืน หาได้ในด่าน', 'Gun, found on each floor']), tr(d.name))}
    ${d.blade ? `<p>${tr(d.tip)}</p>` : ''}${stat(tr(['ดาเมจ', 'Damage']), d.dmg * d.pellets, 150, d.pellets > 1 ? `${d.dmg} × ${d.pellets}` : d.dmg)}
    ${stat(tr(d.blade ? ['ความเร็วตี', 'Attack rate'] : ['ความเร็วยิง', 'Fire rate']), d.rate, d.blade ? 6 : 18, d.rate + '/s')}${stat(tr(['ระยะ', 'Range']), d.range, d.blade ? 200 : 1000)}${d.blade ? '' : stat(tr(['แม็กกาซีน', 'Magazine']), d.mag, 120)}
    <h3>${tr(['ระดับอาวุธ', 'Rarity'])}</h3><div class="tiers">${RARITY.map(r => `<span style="--rar:${r.color}"><b>${r.name}</b>${tr(['แรง', 'Dmg'])} ×${r.dmg}</span>`).join('')}</div>
    <p>${d.blade ? tr(['ไม่ใช้กระสุน ปัดกระสุนผีได้ และถืออยู่รับดาเมจน้อยลง 20% ระดับ Legendary ปล่อยคลื่นดาบได้', 'No ammo. Knocks ghost shots away, and you take 20% less damage while holding it. Legendary ones throw a slash wave.']) : tr(['ระดับสูงขึ้น แม็กกาซีนใหญ่ขึ้นด้วย', 'Higher tiers also carry bigger magazines.'])}</p>`;
  return `
    <div class="title"><div><small>${d.boss ? tr(['บอส', 'Boss']) : d.hunter ? tr(['ผู้ล่า โผล่ในโซน 2 และ 3', 'Hunter, zones 2 and 3']) : Object.values(MAPS).filter(m => m.roster[k]).map(m => tr(m.name)).join(' · ')}</small><h2>${open ? tr(d.name) : '???'}</h2></div></div>
    <p>${open ? tr(d.bio) : tr(['ยังไม่เคยฆ่า ออกไปล่ามันก่อน', 'Not killed yet. Go hunt it down first.'])}</p>
    ${open ? stat('HP', d.hp, d.boss ? 9000 : 180) + stat(tr(['ความเร็ว', 'Speed']), d.speed, 330) + stat(tr(['ดาเมจ', 'Damage']), d.dmg, 25) : ''}
    <h3>${tr(['ฆ่าไปแล้ว', 'Killed'])}</h3><p class="cost">${(save.seen[k] || 0).toLocaleString()}</p>`;
}
const carryRow = () => `<h3>${tr(['อาวุธประชิดที่พก', 'Melee you carry'])}</h3><div class="wield">${save.blades.map(k => `<button data-act="wield:${k}" aria-pressed="${k === save.blade}" aria-label="${tr(WEAPONS[k].name)}"><img src="assets/${WEAPONS[k].sprite}.webp" alt=""></button>`).join('')}<button data-act="tab:blades">${tr(['ซื้อเพิ่ม', 'Buy more'])}</button></div>`;
const DANGER = [['ง่าย', 'Easy'], ['ปานกลาง', 'Medium'], ['ยาก', 'Hard'], ['ยากมาก', 'Very hard'], ['นรก', 'Hell']];
const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#b87908"/><circle cx="12" cy="12" r="8.500" fill="#ffc93c"/><path d="M8 7h8v3l-4 8H9l4-8H8Z" fill="#8a5600"/></svg>';
// ---------- จอเรื่องราว ----------
let pages = [], at = 0, after = null;
export function story(list, then) { pages = list; at = 0; after = then; drawPage(); show('story'); }
function turn(n = 1) { at += +n; if (at < pages.length) { drawPage(); $('story').querySelector('.go').focus({ preventScroll: true }); return; } const f = after; after = null; if (f) f(); }
function drawPage() {
  const q = pages[at], end = at === pages.length - 1;
  $('story').innerHTML = `<img src="assets/${q.img}.webp" alt=""><div class="words"><h2>${tr(q.t)}</h2>${q.p.map((t, i) => `<p style="--d:${0.25 + i * 0.7}s">${tr(t)}</p>`).join('')}
    <div class="row left"><button class="btn go" data-act="page:1">${end ? tr(['เริ่มเลย', 'Continue']) : tr(['ต่อไป', 'Next'])}</button>${end ? '' : `<button class="btn alt" data-act="skipstory">${tr(['ข้าม', 'Skip'])}</button>`}</div></div>`;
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
  leo: ico('<path d="M4 30 27 9l10 10L16 42l-3-6-6 1ZM30 6c6-4 11-4 14-2 2 3 2 8-2 14Z"/>'),
  bananini: ico('<path d="M34 4c10 20-6 38-28 36l-1-5C20 34 29 22 29 5Z"/>'),
};
const skillIcon = (k, i) => i === 2 ? SIGIL[k] : ico(KIT[k][i].icon);
function draw() {
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.act === 'tab:' + topTab()));
  $('menu').dataset.tab = tab; const wm = save.mode === 'wave', run = wm ? save.wrun : save.run; $('cont').hidden = !run; if (run) $('cont').textContent = tr(['เล่นต่อ ', 'Continue ']) + tr(MAPS[run.map || 'hospital'].name) + (wm ? tr([' เวฟ ', ' wave ']) + (run.wave + 1) : tr([' โซน ', ' zone ']) + run.floor);
  document.querySelector('#menu .go').disabled = tab === 'maps' && !isOpen('maps', sel.maps);
  $('menu').style.setProperty('--key', `url(assets/${MAPS[save.map].key}.webp)`); $('where').textContent = `${tr(wm ? ['โหมดเวฟ', 'Waves'] : ['โหมดหาของ', 'Scavenge'])} · ${tr(['ด่าน ', 'Stage '])}${stageNo(save.map) + 1} ${tr(MAPS[save.map].name)} · ${HEROES[save.hero].name} · ${tr(WEAPONS[save.blade].name)}`;
  const el = $('tab-body');
  if (tab === 'settings') {
    const row = (act, name, on) => `<button class="set" data-act="${act}" aria-pressed="${on}"><span>${name}</span><b>${onOff(on)}</b></button>`;
    const key = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    el.innerHTML = `<div class="settings"><section><h2>${tr(['ตั้งค่า', 'Settings'])}</h2>${volRow()}<button class="set gold" data-act="cheats"><span>★ ${tr(['สูตรโกง', 'Cheats'])}</span><b>${tr(['เปิดแผง', 'Open'])}</b></button>
      ${row('shake', tr(['จอสั่น', 'Screen shake']), save.shake)}${row('scare', tr(['จังหวะหลอก (ผีโผล่)', 'Jump scares']), save.scare)}${row('smooth', tr(['โหมดลื่น (ลดภาพ)', 'Smooth mode (lower graphics)']), save.smooth)}${showFull ? row('full', tr(['เต็มจอ', 'Fullscreen']), isFull()) : ''}
      <button class="set" data-act="lang"><span>ภาษา / Language</span><b>${tr(['ไทย', 'English'])}</b></button></section>
      <section><h2>${tr(['วิธีเล่น', 'Controls'])}</h2><dl class="keys-list">${document.body.classList.contains('touch')
        ? key(tr(['ลากซีกซ้าย', 'Drag left side']), tr(['เดิน', 'Move'])) + key(tr(['ลากซีกขวา', 'Drag right side']), tr(['เล็งและยิง', 'Aim and fire'])) + key(tr(['กดปุ่มหมัดค้าง', 'Hold the fist']), tr(save.lock ? ['ยิงผีใกล้สุด', 'Fire at the nearest ghost'] : ['ยิงไปทางที่หัน', 'Fire where you face'])) + key(tr(['ลากปุ่มสกิล', 'Drag a skill']), tr(['เล็งจุดที่จะยิง', 'Aim it'])) + key(tr(['แตะรูปอาวุธ', 'Tap a weapon']), tr(['เปลี่ยนอาวุธ กดค้างเพื่อทิ้ง', 'Switch, hold to drop'])) + key(tr(['ปุ่มหัวกะโหลก', 'Skull button']), tr(['ท่าปิดฉาก (ผีใกล้ตาย)', 'Finisher (weak ghost)'])) + key(tr(['กดปุ่มค้นค้าง', 'Hold Search']), tr(['เปิดกล่อง', 'Open chests'])) + key(tr(['แตะแผนที่', 'Tap the map']), tr(['ขยาย', 'Enlarge']))
        : key('WASD', tr(['เดิน', 'Move'])) + key(tr(['เมาส์', 'Mouse']), tr(['เล็งและยิง', 'Aim and fire'])) + key('Space', tr(['พุ่งหลบ', 'Dash'])) + key('Q · E · F', tr(['สกิล 1 · 2 · ท่าไม้ตาย', 'Skill 1 · 2 · ultimate'])) + key(tr(['G ค้าง', 'Hold G']), tr(['ค้น / สลับอาวุธ', 'Search / swap weapon'])) + key('C', tr(['ท่าปิดฉาก (ผีใกล้ตาย)', 'Finisher (weak ghost)'])) + key('Tab', tr(['อัพพลัง', 'Upgrade'])) + key('M', tr(['แผนที่ใหญ่', 'Big map'])) + key('1-3', tr(['เปลี่ยนอาวุธ', 'Switch weapon'])) + key('X', tr(['ทิ้งอาวุธที่ถือ', 'Drop held weapon'])) + key('R', tr(['รีโหลด', 'Reload'])) + key('Esc', tr(['หยุดเกม', 'Pause']))}</dl></section></div>`;
    // เครดิตเสียงตามสัญญาอนุญาต CC-BY
    el.insertAdjacentHTML('beforeend', `<details class="credits"><summary>${tr(['เครดิตเสียง', 'Sound credits'])}</summary><p>${tr(['เสียงอัดจริงจากชุดเสียงของเกม C-Dogs SDL นำมาผสมและปรับแต่ง', 'Real recordings from the C-Dogs SDL sound set, mixed and edited.'])}<br>CC-BY 3.0 / 4.0: Michel Baradari, OnlyTheGhosts, RSilveira_88, Autistic Lucario, Snapper4298, kantouth, spookymodem, Blender Foundation, morganpurkis, toxicwafflezz, CGEffex, kMoon, juskiddink, swuing, ceberation, EminYILDIRIM, Eelke, geoffbarkman, LG, Halleck<br>${tr(['เพลง', 'Music'])}: Insistent, yd (CC0)</p></details>`); volume();
    return;
  }
  const list = LISTS[tab], k = sel[tab], d = list[k], open = isOpen(tab, k), keep = el.querySelector('.roster');
  const pos = keep && keep.dataset.tab === tab ? [keep.scrollTop, keep.scrollLeft] : [0, 0];
  el.innerHTML = `<div class="roster" data-tab="${tab}">${Object.entries(list).map(([n, x]) => { const o = isOpen(tab, n);
    const buy = tab === 'heroes' ? !owns(n) : tab === 'blades' && !save.blades.includes(n), cost = tab === 'blades' ? BLADE_PRICE[n] : PRICE[n], on = tab === 'heroes' ? n === save.hero : tab === 'blades' && n === save.blade; return `<button class="frame ${o ? '' : 'locked'} ${buy ? 'sale' : ''}" data-act="pick:${n}" aria-pressed="${n === k}"><span class="pic"><img src="assets/${x.sprite || x.key}.webp" loading="lazy" alt=""></span>${o ? '' : LOCK}
      <span class="cap">${buy ? COIN + cost.toLocaleString() : on ? tr(['ใช้งานอยู่', 'Equipped']) : tab === 'maps' ? `${stageNo(n) + 1}. ${o ? tr(x.name) : tr(['ยังล็อก', 'Locked'])}` : o ? tr(x.name) : '???'}</span></button>`; }).join('')}${tab === 'maps' ? `<div class="frame soon"><span class="pic">?</span><span class="cap">6. ${tr(['เร็ว ๆ นี้', 'Coming soon'])}</span></div>` : ''}</div>
    <div class="stage ${open ? '' : 'locked'}"><img src="assets/${tab === 'heroes' ? d.sprite + '_portrait' : d.sprite || d.key}.webp" alt="${open ? tr(d.name) : ''}">${tab === 'maps' ? `<div class="modes" role="group" aria-label="${tr(['เลือกโหมด', 'Choose a mode'])}"><button data-act="mode:hunt" aria-pressed="${!wm}"><b>${tr(['โหมดหาของ', 'Scavenge'])}</b><small>${tr(['ค้นหา หาทางออก', 'Search and escape'])}</small></button><button data-act="mode:wave" aria-pressed="${wm}"><b>${tr(['โหมดเวฟ', 'Waves'])}</b><small>${tr(['ยิงผี 10 ระลอก', 'Survive 10 waves'])}</small></button></div>` : PAIR[tab] ? `<div class="modes" role="group" aria-label="${tr(['เลือกหมวด', 'Choose a section'])}">${PAIR[tab].map(([t, n]) => `<button data-act="tab:${t}" aria-pressed="${t === tab}"><b>${tr(n)}</b></button>`).join('')}</div>` : ''}</div>
    <div class="info">${info(k, d, open)}</div>`;
  const r = el.querySelector('.roster'); [r.scrollTop, r.scrollLeft] = pos;
}

// ---------- หน้าอัพพลัง ----------
const SOUL = '<svg class="ghost" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 2 2 3 2-2 3-5 2-9Z"/></svg>';
const PADLOCK = ico('<path d="M14 21v-6a10 10 0 0 1 20 0v6h3v21H11V21Zm5 0h10v-6a5 5 0 0 0-10 0Zm3 8v7h4v-7Z"/>');
const NODEI = { hp: ico('<path d="M24 43C4 28 3 15 9 9c5-5 12-3 15 4 3-7 10-9 15-4 6 6 5 19-15 34Z"/>'), dmg: ico('<path d="m42 5-3 12-19 19-7-7L32 10Zm-31 26 7 7-3 3 1 2-4 3-9-9 3-4 2 1Z"/>'), spd: ico('<path d="M16 5h13v18l12 7c3 2 4 5 4 9H12Z"/><path d="M2 14h9M0 23h10M4 32h6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>') };
const ANG = [-66, -110, -153, -197, -240, -284]; // ตำแหน่งช่องบนส่วนโค้ง
let node = 0, side = 'info', who = null, back = null, flash = -1;
export const growing = () => who !== null;
export function openGrow(key, from) {
  who = key; back = from; side = 'info'; const n = NODES.findIndex((_, i) => ['ready', 'poor'].includes(state(key, i)) && !(NODES[i].skill !== undefined && levels(key)[i] > 0));
  node = n < 0 ? Math.max(0, NODES.findIndex((_, i) => state(key, i) !== 'max')) : n; show('grow'); $('grow').classList.remove('in'); drawGrow(); void $('grow').offsetWidth; $('grow').classList.add('in'); setTimeout(() => $('grow').classList.remove('in'), 450);
}
export function closeGrow() { const b = back; who = null; if (b && b !== 'menu') show(b); return b; }
function pickNode(n) { node = n; flash = -1; drawGrow(); }
function buyNode() {
  const n = NODES[node], was = levels(who)[node]; if (!buy(who, node)) { sfx('empty'); return; }
  const p = G.player; if (p && p.key === who && n.id === 'hp') { p.maxHp += 10; p.hp = Math.min(p.maxHp, p.hp + 10); }
  sfx('buy'); if (n.skill !== undefined && !was) { sfx('drum'); if (n.skill === 2) sfx('thunder'); }
  flash = node; drawGrow(); if (levels(who)[node] >= MAX || (n.skill !== undefined && !was && node < 5)) setTimeout(() => { if (growing() && flash === node && node < 5) { node++; flash = -1; drawGrow(); } }, 750);
}
const nodeIcon = i => NODES[i].skill === undefined ? NODEI[NODES[i].id] : skillIcon(who, NODES[i].skill);
function drawGrow() {
  const h = HEROES[who], n = NODES[node], l = levels(who)[node], st = state(who, node), k = n.skill, s = k === undefined ? n : KIT[who][k], cost = n.cost[l], prev = NODES[node - 1];
  const nameOf = i => tr(NODES[i].skill === undefined ? NODES[i].name : KIT[who][NODES[i].skill].name);
  const pt = a => [50 + 45 * Math.cos(a * Math.PI / 180), 50 + 45 * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(2)), A = pt(-46), B = pt(-300), done = levels(who).reduce((m, v, i) => v ? i : m, -1), D = done < 0 ? null : pt(ANG[done]);
  const row = v => k === undefined ? n.per(v) : `${tr(['แรง', 'Power'])} ×${skillDmg(v).toFixed(2)} · ${(s.cd * skillCd(v)).toFixed(1)}s`;
  const label = { max: ['เลเวลเต็มแล้ว', 'Max level'], locked: prev && ['ต้องอัพช่อง ' + node + ' ก่อน', `Raise slot ${node} first`], poor: ['วิญญาณไม่พอ', 'Not enough souls'], ready: k !== undefined && !l ? ['ปลดล็อกสกิล', 'Unlock skill'] : ['อัพเลเวล', 'Level up'] }[st];
  const words = h.name.replace(/^(.{14,}?) (.*)$/, '$1 $2').split(' '), half = Math.ceil(words.length / 2), lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')], long = Math.max(...lines.map(x => x.length));
  $('grow').innerHTML = `<div class="gscene"><div class="gname" style="--n:${long}" aria-hidden="true"><b>${lines[0]}</b><b>${lines[1]}</b></div>
      <img class="ghero" src="assets/${h.sprite}_portrait.webp" alt="${h.name}">
      <div class="arc"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="g" d="M${A}A45 45 0 1 0 ${B}"/><path class="t" d="M${A}A45 45 0 1 0 ${B}"/>${D ? `<path class="d" d="M${A}A45 45 0 ${ANG[done] < -226 ? 1 : 0} 0 ${D}"/>` : ''}<path class="t2" d="M${[50 + 41 * Math.cos(-0.9), 50 + 41 * Math.sin(-0.9)]}A41 41 0 1 0 ${[50 + 41 * Math.cos(-5.1), 50 + 41 * Math.sin(-5.1)]}"/></svg>
        ${NODES.map((q, i) => { const c = pt(ANG[i]), z = state(who, i), v = levels(who)[i]; return `<button class="node ${z} ${v ? 'own' : ''} ${i === 5 ? 'ult' : ''} ${flash === i ? 'pop' : ''}" style="left:${c[0]}%;top:${c[1]}%" data-act="node:${i}" aria-pressed="${i === node}" aria-label="${i + 1}. ${nameOf(i)} Lv. ${v}/${MAX}"><em>${i + 1}</em>${z === 'locked' ? PADLOCK : nodeIcon(i)}<span>${[0, 1, 2].map(d => `<i class="${d < v ? 'on' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>
    </div>
    <div class="gtop"><span class="pill"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 43C4 28 3 15 9 9c5-5 12-3 15 4 3-7 10-9 15-4 6 6 5 19-15 34Z"/></svg>${baseHp(who, G.player?.key === who && back !== 'menu' ? G.player.up.hp : 0)}</span><span class="pill">${SOUL}${save.souls.toLocaleString()}</span></div>
    <button class="gback" data-act="shut" aria-label="${tr(['กลับ', 'Back'])}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M26 6 8 24l18 18h9L17 24 35 6Zm14 0L22 24l18 18h6V38L33 24 46 10V6Z"/></svg></button>
    <div class="glevel"><span>${tr(['เลเวล', 'Level'])}</span><b>${total(who)}</b></div>
    <aside class="gcard"><p class="gtip">${tr(['อัพเรียงจากช่อง 1 ถึง 6', 'Upgrade in order, 1 to 6'])}</p>
      <div class="gicons">${NODES.map((q, i) => `<button class="${i === node ? 'on' : ''} ${state(who, i) === 'locked' ? 'off' : ''}" data-act="node:${i}" aria-label="${nameOf(i)}">${nodeIcon(i)}</button>`).join('')}</div>
      <div class="gbody"><small>${k === undefined ? tr(['ค่าพลัง', 'Stat']) : k === 2 ? 'Ultimate' : tr(['สกิล ', 'Skill ']) + (k + 1)}</small><h2>${tr(s.name)}</h2><div class="gbig">${nodeIcon(node)}</div><p class="glv">Lv. ${l}<i>/${MAX}</i></p>
      <div class="gtabs"><button data-act="side:info" aria-pressed="${side === 'info'}">${tr(['รายละเอียด', 'Details'])}</button><button data-act="side:levels" aria-pressed="${side === 'levels'}">${tr(['แต่ละเลเวล', 'Levels'])}</button></div>
      ${side === 'info' ? `<p>${tr(s.desc)}</p>${st === 'max' ? '' : `<p class="gnext">${l ? row(l) + ' → ' : ''}<b>${row(l + 1)}</b></p>`}` : `<ul>${[1, 2, 3].map(v => `<li class="${v <= l ? 'on' : ''}"><span>Lv. ${v}</span>${row(v)}</li>`).join('')}</ul>`}</div>
      <div class="gpay">${st === 'max' ? '' : `<small>${tr(['ใช้วิญญาณ', 'Souls needed'])}</small><p class="${save.souls < cost ? 'no' : ''}">${SOUL}<b>${save.souls.toLocaleString()}</b> / ${cost}</p>`}<button class="btn go" data-act="buy" ${st === 'ready' ? '' : 'disabled'}>${tr(label)}</button></div>
    </aside>`;
}
export function cutin(p) {
  const on = !!p; if (cache.cut === on) return; cache.cut = on; const el = $('cutin');
  if (on) { el.querySelector('img').src = `assets/${p.hero.sprite}_portrait.webp`; el.querySelector('b').textContent = tr(KIT[p.key][2].name); }
  el.hidden = !on;
}

export function bigMap() { document.body.classList.toggle('big-map'); drawn = -1; }
// ---------- ร้านระหว่างเวฟ ----------
export function shop() { drawShop(); document.body.classList.remove('big-map'); show('shop'); $('shop').querySelector('.scroll').scrollTop = 0; }
function drawShop() {
  const p = G.player, list = goods(), GROUP = [['own', ['อัประดับอาวุธที่มี', 'Upgrade your weapons']], ['aid', ['ของใช้', 'Supplies']], ['up', ['พลังในรอบนี้', 'Powers for this run']], ['gun', ['ปืน', 'Guns']]];
  $('shop-title').textContent = tr(['จบเวฟ ', 'Cleared wave ']) + G.wave; $('shop-coins').innerHTML = COIN + G.cash.toLocaleString();
  $('shop-note').textContent = p.slots.length > 2 ? tr(['ช่องอาวุธเต็ม ปืนใหม่จะแทน: ', 'Weapon slots are full. A new gun replaces: ']) + tr(WEAPONS[swapOut(p)].name) : tr(['พกปืนได้ 2 กระบอก กับอาวุธประชิด 1 ชิ้น', 'You can carry 2 guns and 1 melee weapon']);
  $('shop-slots').innerHTML = [0, 1, 2].map(i => { const k = p.slots[i]; return k ? `<button data-act="hold:${k}" aria-pressed="${k === p.weapon}" aria-label="${tr(WEAPONS[k].name)}" style="--rar:${RARITY[p.ammo[k].r || 0].color}"><img src="assets/${WEAPONS[k].sprite}.webp" alt=""></button>` : '<span></span>'; }).join('');
  $('shop-list').innerHTML = GROUP.map(([g, t]) => `<h3>${tr(t)}</h3><div class="grid">${list.filter(x => x.set === g).map(x => `<button class="card buy" data-act="take:${x.id}" ${x.off || G.cash < x.price ? 'disabled' : ''} ${x.rar ? `style="--rar:${x.rar}"` : ''}><img src="assets/${x.img}.webp" loading="lazy" alt=""><strong>${tr(x.name)}</strong><small>${tr(x.note)}</small><span class="price">${x.off ? tr(x.off) : COIN + x.price}</span></button>`).join('')}</div>`).join('');
  $('shop').querySelector('.go').textContent = tr(['ไปเวฟ ', 'Start wave ']) + (G.wave + 1) + (bossAt(G.wave + 1, G.map) ? tr([' (บอส)', ' (boss)']) : ''); $('shop').querySelector('.up').classList.toggle('can', anyReady(p.key));
}
function buyGood(id) {
  if (G.mode !== 'shop' || !purchase(id)) return; sfx('buy'); if (id.startsWith('gun-')) sfx('reload'); drawShop();
}
export function result(kind, best) {
  document.querySelector('#over [data-act=endless]').hidden = kind !== 'wwin';
  if (kind[0] === 'w' && kind !== 'win') { // จบโหมดเวฟ
    const win = kind === 'wwin', here = stageNo(G.map) + 1, next = win && ORDER[here];
    $('over-title').textContent = tr(win ? [`ผ่านด่าน ${here} แล้ว!`, `Stage ${here} cleared!`] : ['โดนผีหลอกซะแล้ว', 'The ghosts got you']); $('over').classList.toggle('win', win);
    $('over-stats').innerHTML = [[tr(['คะแนน', 'Score']), G.score.toLocaleString()], [tr(['ถึงเวฟ', 'Wave']), G.wave], [tr(['ปราบผี', 'Kills']), G.kills], [tr(['คอมโบสูงสุด', 'Best combo']), G.bestCombo], [tr(['เหรียญ', 'Coins']), '+' + (G.coins || 0).toLocaleString()], [tr(['วิญญาณ', 'Souls']), '+' + G.gain]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('over-notes').textContent = [best && tr(['สถิติคะแนนใหม่!', 'New best score!']), win && !next && tr(['ด่าน 6 เร็ว ๆ นี้', 'Stage 6 is coming soon'])].filter(Boolean).join(' · ');
    $('over').querySelector('.go').textContent = next ? tr(['ไปด่านต่อไป: ', 'Next stage: ']) + tr(MAPS[next].name) : tr(['เล่นอีกครั้ง', 'Play again']); $('over').querySelector('.up').classList.toggle('can', anyReady(G.player.key)); document.body.classList.remove('big-map'); show('over'); return;
  }
  const win = kind !== 'dead', next = kind === 'win' && ORDER[stageNo(G.map) + 1], here = stageNo(G.map) + 1, t = kind === 'clear' ? G.time : G.total, id = kind === 'clear' ? 'clear' : 'over';
  $(id + '-title').textContent = tr({ clear: ['ผ่านโซน ' + G.floor + '/3', `Zone ${G.floor}/3 cleared`], win: ['ผ่านด่าน ' + here + ' แล้ว!', `Stage ${here} cleared!`], dead: ['โดนผีหลอกซะแล้ว', 'The ghosts got you'] }[kind]);
  $(id).classList.toggle('win', win);
  const left = L.chests.filter(c => !c.open).length;
  $(id + '-stats').innerHTML = [[tr(['เวลา', 'Time']), clock(t)], [tr(['เหรียญ', 'Coins']), '+' + (G.coins || 0).toLocaleString()], [tr(['วิญญาณที่ได้', 'Souls gained']), '+' + (G.gain || 0)], [tr(['ปราบผี', 'Kills']), kind === 'clear' ? G.floorKills : G.kills], kind === 'dead' ? [tr(['ถึงโซน', 'Zone']), G.floor + '/3'] : [tr(['เปิดกล่อง', 'Chests']), `${L.chests.length - left}/${L.chests.length}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $(id + '-notes').textContent = kind === 'dead' ? tr(['เริ่มใหม่จากโซน 1 ของด่านนี้ พร้อมของที่มีตอนเข้ามา ผังจะไม่เหมือนเดิม', 'You restart this stage from zone 1 with the gear you came in with and a new layout']) : kind === 'win' && !next ? tr(['ด่าน 6 เร็ว ๆ นี้', 'Stage 6 is coming soon']) : best ? tr(['สถิติเวลาใหม่!', 'New best time!']) : kind === 'clear' ? tr(['อาวุธ เลือด และของที่มีติดตัวไปโซนหน้า', 'Weapons, health and charms carry over']) : '';
  if (id === 'over') $('over').querySelector('.go').textContent = next ? tr(['ไปด่านต่อไป: ', 'Next stage: ']) + tr(MAPS[next].name) : tr(['เล่นอีกครั้ง', 'Play again']);
  $(id).querySelector('.up').classList.toggle('can', anyReady(G.player.key)); document.body.classList.remove('big-map'); show(id);
}
export function died(on) { if (cache.died !== on) { cache.died = on; $('died').hidden = !on; document.body.classList.toggle('dying', on); } }
let drawn = -1;
function cooldown(q, left, max, num = true) {
  const b = cache[q] ??= document.querySelector(q), t = left > 0 && num ? String(Math.ceil(left)) : '';
  const k = Math.ceil(Math.max(0, left) / max * 60) / 60; if (b.cd !== k) { b.cd = k; b.style.setProperty('--cd', k); b.classList.toggle('ready', !k); }
  if (b.num !== t) { b.num = t; b.querySelector('em').textContent = t; }
}
export function hud() {
  const p = G.player, w = WEAPONS[p.weapon], a = p.ammo[p.weapon];
  width('hp-fill', p.hp / p.maxHp); set('hp-text', `${Math.ceil(p.hp)} / ${p.maxHp}`); width('ar-fill', p.armor / 50); if (cache.ar !== p.armor > 0) $('armor').hidden = !(cache.ar = p.armor > 0);
  if (cache.wv !== !!G.wave) { cache.wv = !!G.wave; document.body.classList.toggle('waving', cache.wv); if (!cache.wv) $('combo').hidden = true; cache.cmb = null; }
  if (G.wave) { set('score', G.score.toLocaleString()); const on = G.combo > 1; if (cache.cmb !== on) { cache.cmb = on; $('combo').hidden = !on; } if (on) { set('combo-n', G.combo); set('combo-x', '×' + mult()); width('combo-fill', G.comboT / COMBO.window); } }
  set('floor', G.wave ? `${tr(['ด่าน', 'Stage'])} ${stageNo(G.map) + 1} · ${tr(['เวฟ', 'Wave'])} ${G.wave}${G.wave > LAST_WAVE ? '' : '/' + LAST_WAVE}` : `${tr(['ด่าน', 'Stage'])} ${stageNo(G.map) + 1} · ${tr(['โซน', 'Zone'])} ${G.floor}/3`); set('goal', G.wave ? tr(['ผีเหลือ ', 'Ghosts left ']) + (G.left + G.enemies.length + (G.bossNext ? 1 : 0)) : objective());
  set('ammo', p.reload > 0 ? tr(['รีโหลด...', 'Reloading...']) : w.blade ? RARITY[a.r || 0].name : `${a.mag} / ${a.reserve === Infinity ? '∞' : a.reserve}`); set('gun', tr(w.name)); if (cache.rar !== (a.r || 0)) { cache.rar = a.r || 0; $('gun').style.color = RARITY[cache.rar].color; }
  const owned = p.slots.map(k => k + (p.ammo[k].r || 0)).join() + p.weapon;
  if (cache.owned !== owned) cache.owned = owned, $('weapons').querySelectorAll('.slot').forEach((b, i) => { const k = p.slots[i], im = b.querySelector('img'); b.classList.toggle('none', !k); b.classList.toggle('sel', k === p.weapon); im.hidden = !k; b.style.setProperty('--rar', k ? RARITY[p.ammo[k].r || 0].color : 'transparent'); if (k) { im.src = `assets/${WEAPONS[k].sprite}.webp`; b.setAttribute('aria-label', tr(WEAPONS[k].name)); } });
  const bag = Object.entries(p.keys).filter(k => k[1]).map(([k, n]) => `${tr(KEYS[k])}${n > 1 ? ' ×' + n : ''}`).join(' · '); if (cache.bag !== bag) { cache.bag = bag; $('bag').textContent = bag; $('bag').hidden = !bag; }
  const ups = Object.entries(p.up).filter(u => u[1]).map(([k, n]) => `${UPGRADES[k].icon}${n}`).join(' '); set('charms', ups);
  const id = p.key + save.lang + [0, 1, 2].map(i => skillLv(p.key, i) ? 1 : 0);
  if (cache.kit !== id) { cache.kit = id; KIT[p.key].forEach((s, i) => { const b = document.querySelector('.s' + i); const has = skillLv(p.key, i) > 0; b.classList.toggle('locked', !has); b.querySelector('.ic').innerHTML = has ? skillIcon(p.key, i) : PADLOCK; b.querySelector('small').textContent = has ? tr(s.name) : ''; }); }
  const sl = save.souls + p.key + total(p.key); if (cache.sl !== sl) { cache.sl = sl; $('souls').textContent = save.souls; document.querySelector('.icon.soul').classList.toggle('can', anyReady(p.key)); }
  set('coins', (G.wave ? G.cash : save.coins).toLocaleString());
  const n = G.note && G.t - G.note.t < 11 ? G.note : null; if (cache.note !== n) { cache.note = n; $('note').hidden = !n; if (n) $('note').innerHTML = `<small>${tr(['บันทึกคนหลงทาง ', 'Lost note '])}${n.n}/3</small>${tr(n.text)}`; }
  for (let i = 0; i < 3; i++) cooldown('.s' + i, p.cds[i], skillCooldown(p, i));
  cooldown('.sk.dash', p.dashCd, 1.6, false);
  const six = p.six7 > 0 ? `67! ${tr(['ดาเมจ', 'Damage'])} ×2 (${p.six7.toFixed(1)})` : '', rap = p.rapid > 0 ? `⚡ ${tr(['ยิงรัว', 'Rapid fire'])} (${p.rapid.toFixed(0)})` : '';
  const pow = p.power > 0 ? `🔥 ${tr(['ตีแรง', 'Power'])} +50% (${p.power.toFixed(0)})` : '', run = p.haste > 0 ? `☕ ${tr(['วิ่งเร็ว', 'Speed'])} (${p.haste.toFixed(0)})` : '', life = p.life ? `📿 ${tr(['คืนชีพ 1 ครั้ง', 'Revive ×1'])}` : '';
  set('buffs', [life, six, pow, rap, run].filter(Boolean).join('  '));
  const fin = !!G.finAt && !G.fin; if (cache.fin !== fin) { cache.fin = fin; $('fin').classList.toggle('on', fin); }
  const near = !!G.near; if (cache.near !== near) { cache.near = near; $('use').classList.toggle('on', near); }
  if (near) set('use-label', tr({ chest: ['ค้น', 'Search'], gun: G.player.slots.length < 3 ? ['เก็บ', 'Take'] : ['สลับ', 'Swap'], fuse: ['ใส่ฟิวส์', 'Insert'] }[G.near.do]));
  const b = G.sealed && G.boss && !G.boss.dead ? G.boss : null; if (cache.boss !== !!b) $('boss').hidden = !(cache.boss = !!b);
  if (b) { set('boss-name', tr(b.def.name)); width('boss-fill', b.hp / b.maxHp); }
  if (Math.abs(G.t - drawn) > 0.12) { drawn = G.t; drawMap($('map'), p, G.items); }
}

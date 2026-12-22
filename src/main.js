import { tr } from './i18n.js';
import { G, bleed, lens, stain } from './state.js';
import { initInput, readInput, take, releaseAll, setTouch, input } from './input.js';
import { giveWeapon, newPlayer, updatePlayer } from './player.js';
import { updateShots, updateFx } from './projectiles.js';
import { updateEnemies, spawnEnemy } from './enemies.js';
import { startWave, updateWave, updateItems } from './waves.js';
import { resizeCamera, follow, setMap } from './world.js';
import { updateGimmick } from './gimmick.js';
import { MAPS, HEROES } from './config.js';
import { loadArt, loadStage, resizeCanvas, render } from './render.js';
import { save, store, unlock } from './save.js';
import { tension, scene, hush, preload, sfx } from './audio.js';
import { applyLang } from './i18n.js';
import * as ui from './ui.js';

const canvas = document.getElementById('game');
const STEP = 1 / 60;
let quality = 1, W, H, last = 0, acc = 0, deathT = 0;

function resize() {
  W = innerWidth; H = innerHeight;
  resizeCanvas(W, H, quality); resizeCamera(W, H);
  if (G.player) follow(0, true);
}
let busy = false;
async function start(endless = false) {
  if (busy) return;
  busy = true; releaseAll(); ui.loading();
  try { await loadStage(save.map, save.hero); } finally { busy = false; }
  G.map = save.map; setMap(G.map); releaseAll();
  Object.assign(G, { player: newPlayer(save.hero), enemies: [], shots: [], foeShots: [], items: [], parts: [], texts: [], zones: [], booms: [], gibs: [], stains: [], lens: [], lobs: [], freeze: 0, boss: null, bolt: 0, wipe: true,
    score: 0, banked: 0, earned: 0, paid: 0, kills: 0, combo: 0, comboT: 0, bestCombo: 0, endless, shake: 0, mode: 'play' });
  for (const k of save.guns) if (k !== 'pistol') giveWeapon(G.player, k); // อาวุธที่ซื้อถาวรติดตัวทุกรอบ
  G.player.weapon = save.guns.includes(save.gun) ? save.gun : 'pistol';
  deathT = 0; follow(0, true); ui.show(null); startWave(1);
}
function nextWave() {
  G.shots = []; G.items = []; G.mode = 'play'; releaseAll(); ui.show(null); startWave(G.wave + 1);
}
function pause() { if (G.mode === 'play') { G.mode = 'pause'; hush(); releaseAll(); ui.show('pause'); } }
function resume() { if (G.mode === 'pause') { G.mode = 'play'; releaseAll(); ui.show(null); } }
function record() {
  const notes = [];
  const old = save.seen, total = Object.values(old).reduce((a, b) => a + b, 0);
  if (total >= 100 && unlock('bananini')) notes.push(opened('bananini'));
  if (G.score > save.best) { save.best = G.score; notes.push(tr(['สถิติใหม่!', 'New record!'])); }
  save.bank += G.earned - G.paid; G.paid = G.earned;
  save.xp += G.score - G.banked; G.banked = G.score;
  save.bestWave = Math.max(save.bestWave, G.wave); store();
  return notes;
}
const opened = k => tr(['ปลดล็อก ', 'Unlocked ']) + HEROES[k].name;
function finish(win) {
  hush();
  G.mode = 'over'; G.banner = null; releaseAll(); const notes = record();
  if (win) {
    save.cleared[G.map] = Math.max(save.cleared[G.map] || 0, G.wave); store();
    if (G.map === 'village' && unlock('bombardiro')) notes.push(opened('bombardiro'));
    if (!save.endless) { save.endless = true; store(); notes.push(tr(['ปลดล็อกโหมด Endless', 'Unlocked Endless mode'])); }
  }
  if (G.earned) notes.push(tr([`ได้ 🪙 ${G.earned} เข้ากระเป๋า`, `🪙 ${G.earned} added to your wallet`]));
  ui.result(win, notes); if (win) sfx('drum');
}
function update(dt) {
  G.t += dt; updateFx(dt);
  if (G.player.hp <= 0) { // หน่วงเล็กน้อยก่อนขึ้นหน้าสรุป
    if (!deathT) { G.texts = []; sfx('die'); hush(); bleed(G.player.x, G.player.y, 45, 90, 0, 0, 1.6); lens(6, 0.3); stain(G.player.x, G.player.y, 60); }
    if ((deathT += dt) > 1.2) finish(false);
    return;
  }
  readInput(); updatePlayer(dt); updateShots(dt); updateEnemies(dt); updateItems(dt); updateGimmick(dt);
  if (G.player.hp <= 0) return;
  const r = updateWave(dt);
  follow(dt); tension(dt, !!G.boss && !G.boss.dead, G.player.hp / G.player.maxHp);
  if (r === 'win') finish(true);
  if (r === 'shop') {
    const h = MAPS[G.map].hero, fresh = G.wave >= 3 && unlock(h); save.cleared[G.map] = Math.max(save.cleared[G.map] || 0, G.wave); hush();
    G.mode = 'shop'; G.banner = null; releaseAll(); ui.shop(fresh ? opened(h) + tr([' เลือกเล่นได้ในรอบถัดไป', ' for your next run']) : '');
    const n = record(); if (G.map === 'village' && G.wave >= 5 && unlock('bombardiro')) n.push(opened('bombardiro')); if (n.length) document.getElementById('shop-note').textContent = [document.getElementById('shop-note').textContent, ...n].filter(Boolean).join(' · ');
  }
}
// ลดความละเอียดเองเมื่อเครื่องทำ 60fps ไม่ถึง ถ้าลดแล้วไม่เร็วขึ้น (เช่น โหมดประหยัดแบตล็อก 30fps) จะคืนค่าเดิม
const LEVELS = [1, 0.8, 0.65, 0.5];
const pace = { n: 0, sum: 0, level: 0, before: 0, fails: 0 };
function adapt(ms) {
  if (pace.fails > 1 || G.mode !== 'play' || ms > 250) return;
  pace.sum += ms; if (++pace.n < 90) return;
  const avg = pace.sum / pace.n; pace.n = pace.sum = 0;
  if (pace.before && avg > pace.before * 0.93) { pace.level--; pace.before = 0; pace.fails++; pace.n = -600; pace.sum = -600 * avg; }
  else if (avg > 18.5 && pace.level < LEVELS.length - 1) { pace.before = avg; pace.level++; }
  else { pace.before = 0; return; }
  quality = LEVELS[pace.level]; resize();
}
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); adapt(now - last); last = now;
  for (const k of [1, 2, 0.5]) if (Math.abs(dt - STEP * k) < 0.0018) dt = STEP * k; // ตัดเวลาแกว่งเล็กน้อย ภาพจะไม่กระตุก
  acc += dt;
  if (take('pause')) (G.mode === 'pause' ? resume : pause)();
  const idle = acc < STEP - 1e-6;
  while (acc >= STEP - 1e-6) { acc -= STEP; if (G.mode === 'play') update(STEP); }
  if (idle && G.mode === 'play') return; // จอ 120Hz: ไม่วาดภาพเดิมซ้ำ
  scene(G.mode === 'menu' ? 'menu' : G.map, G.mode === 'menu' ? 0.75 : G.mode === 'play' ? 0.75 : 0.3);
  if (G.mode !== 'menu' && !busy) { render(W, H); ui.hud(); }
}
async function boot() {
  ui.initUI({
    menu: () => { if (G.mode === 'pause') record(); G.mode = 'menu'; ui.menu(); }, start: () => start(false), endless: () => start(true),
    next: () => G.mode === 'shop' && nextWave(), pause, resume, retry: () => start(G.endless),
    continue: () => { G.endless = true; G.mode = 'shop'; ui.shop(); },
  });
  preload(); applyLang(); initInput(canvas);
  if (matchMedia('(pointer: coarse)').matches) setTouch(true);
  await Promise.all([loadArt(canvas), document.fonts.load('700 20px Mali', 'กA').catch(() => {})]);
  resize(); addEventListener('resize', resize);
  addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => document.hidden && pause());
  if (location.search.includes('debug')) window.__game = { G, startWave, spawnEnemy, start, input, save, update, pace };
  ui.menu(); requestAnimationFrame(t => { last = t; frame(t); });
}
boot().catch(e => { document.getElementById('loading').textContent = tr(['เปิดเกมไม่ได้: ', 'Could not start: ']) + e.message; });

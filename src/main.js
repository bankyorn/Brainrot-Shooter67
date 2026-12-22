import { tr } from './i18n.js';
import { G, bleed, lens, stain } from './state.js';
import { initInput, readInput, take, releaseAll, setTouch, input } from './input.js';
import { newPlayer, updatePlayer } from './player.js';
import { updateShots, updateFx } from './projectiles.js';
import { updateEnemies, spawnEnemy } from './enemies.js';
import { startWave, updateWave, updateItems } from './waves.js';
import { resizeCamera, follow } from './world.js';
import { loadArt, resizeCanvas, render } from './render.js';
import { save, store, unlock } from './save.js';
import { music, sfx } from './audio.js';
import { applyLang } from './i18n.js';
import * as ui from './ui.js';

const canvas = document.getElementById('game');
const STEP = 1 / 60;
let W, H, last = 0, acc = 0, deathT = 0;

function resize() {
  W = innerWidth; H = innerHeight;
  resizeCanvas(W, H); resizeCamera(W, H);
  if (G.player) follow(0, true);
}
function start(endless = false) {
  releaseAll();
  Object.assign(G, { player: newPlayer(save.hero), enemies: [], shots: [], foeShots: [], items: [], parts: [], texts: [], zones: [], booms: [], gibs: [], stains: [], lens: [], bolt: 0, wipe: true,
    score: 0, banked: 0, kills: 0, combo: 0, comboT: 0, bestCombo: 0, endless, shake: 0, mode: 'play' });
  deathT = 0; follow(0, true); ui.show(null); startWave(1);
}
function nextWave() {
  G.shots = []; G.items = []; G.mode = 'play'; releaseAll(); ui.show(null); startWave(G.wave + 1);
}
function pause() { if (G.mode === 'play') { G.mode = 'pause'; releaseAll(); ui.show('pause'); } }
function resume() { if (G.mode === 'pause') { G.mode = 'play'; releaseAll(); ui.show(null); } }
function record() {
  const notes = [];
  if (G.score > save.best) { save.best = G.score; notes.push(tr(['สถิติใหม่!', 'New record!'])); }
  save.xp += G.score - G.banked; G.banked = G.score;
  save.bestWave = Math.max(save.bestWave, G.wave); store();
  return notes;
}
function finish(win) {
  G.mode = 'over'; G.banner = null; releaseAll(); const notes = record();
  if (win) {
    if (unlock('bombardiro')) notes.push(tr(['ปลดล็อก Bombardiro Crocodilo', 'Unlocked Bombardiro Crocodilo']));
    if (!save.endless) { save.endless = true; store(); notes.push(tr(['ปลดล็อกโหมด Endless', 'Unlocked Endless mode'])); }
  }
  ui.result(win, notes); sfx(win ? 'win' : 'lose');
}
function update(dt) {
  G.t += dt; updateFx(dt);
  if (G.player.hp <= 0) { // หน่วงเล็กน้อยก่อนขึ้นหน้าสรุป
    if (!deathT) { G.texts = []; sfx('gore'); sfx('boom'); bleed(G.player.x, G.player.y, 45, 90, 0, 0, 1.6); lens(6, 0.3); stain(G.player.x, G.player.y, 60); }
    if ((deathT += dt) > 1.2) finish(false);
    return;
  }
  readInput(); updatePlayer(dt); updateShots(dt); updateEnemies(dt); updateItems(dt);
  if (G.player.hp <= 0) return;
  const r = updateWave(dt);
  follow(dt); music(dt, !!G.boss && !G.boss.dead, G.player.hp / G.player.maxHp);
  if (r === 'win') finish(true);
  if (r === 'shop') {
    const fresh = G.wave === 5 && unlock('tralalero');
    G.mode = 'shop'; G.banner = null; releaseAll(); ui.shop(fresh ? tr(['ปลดล็อก Tralalero Tralala เลือกเล่นได้ในรอบถัดไป', 'Unlocked Tralalero Tralala for your next run']) : '');
    record();
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  if (take('pause')) (G.mode === 'pause' ? resume : pause)();
  while (acc >= STEP) { acc -= STEP; if (G.mode === 'play') update(STEP); }
  if (G.mode !== 'menu') { render(W, H); ui.hud(); }
}
async function boot() {
  ui.initUI({
    menu: () => { if (G.mode === 'pause') record(); G.mode = 'menu'; ui.menu(); }, start: () => start(false), endless: () => start(true),
    next: () => G.mode === 'shop' && nextWave(), pause, resume, retry: () => start(G.endless),
    continue: () => { G.endless = true; G.mode = 'shop'; ui.shop(); },
  });
  applyLang(); initInput(canvas);
  if (matchMedia('(pointer: coarse)').matches) setTouch(true);
  await Promise.all([loadArt(canvas), document.fonts.load('700 20px Mali', 'กA').catch(() => {})]);
  resize(); addEventListener('resize', resize);
  addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => document.hidden && pause());
  if (location.search.includes('debug')) window.__game = { G, startWave, spawnEnemy, input, save, update };
  ui.menu(); requestAnimationFrame(t => { last = t; frame(t); });
}
boot().catch(e => { document.getElementById('loading').textContent = tr(['เปิดเกมไม่ได้: ', 'Could not start: ']) + e.message; });

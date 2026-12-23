import { tr, applyLang } from './i18n.js';
import { G, bleed, lens, stain } from './state.js';
import { initInput, readInput, take, releaseAll, setTouch, input } from './input.js';
import { newPlayer, updatePlayer, giveWeapon, takeBlade } from './player.js';
import { updateShots, updateFx } from './projectiles.js';
import { updateEnemies, spawnEnemy } from './enemies.js';
import { startFloor, updateStage } from './stage.js';
import { resizeCamera, follow, L } from './world.js';
import { loadArt, loadStage, buildGround, resizeCanvas, render } from './render.js';
import { save, store } from './save.js';
import { tension, scene, hush, preload, sfx, fade } from './audio.js';
import { baseHp } from './tree.js';
import { WEAPONS, ORDER, stageNo, loot } from './config.js';
import { openPages, endPages, once } from './story.js';
import { usingCheat, cheat } from './cheats.js';
import { earn } from './stage.js'; import { coinScale } from './config.js';
import { updateFinish } from './finisher.js';
import * as ui from './ui.js';
import { openArena, startWave, record } from './wave.js';

const canvas = document.getElementById('game');
const STEP = 1 / 60, LAST = 3;
let quality = 1, W, H, last = 0, beat = 1 / 60, odd = false, work = 5, deathT = 0, busy = false;

function resize() {
  if (innerWidth === W && innerHeight === H) return;
  W = innerWidth; H = innerHeight;
  resizeCanvas(W, H, quality); resizeCamera(W, H);
  if (G.player) follow(0, true);
}
// ---------- เริ่มรอบ / ต่อรอบ ----------
const KEEP = ['hp', 'maxHp', 'armor', 'up', 'slots', 'weapon', 'ammo', 'life'];
function snapshot(floor) { const p = G.player; save.run = JSON.parse(JSON.stringify({ hero: p.key, map: G.map, floor, kills: G.kills, total: G.total, cheated: !!G.cheated, coins: G.coins, p: carry() })); store(); }
// ของที่ติดตัวไปด่านถัดไป
const carry = () => JSON.parse(JSON.stringify(Object.fromEntries(KEEP.map(k => [k, G.player[k]]))));
function equip(p, d) { Object.assign(p, JSON.parse(JSON.stringify(d))); for (const k in p.ammo) if (WEAPONS[k].reserve === Infinity) p.ammo[k].reserve = Infinity; if (!d.wave) takeBlade(p, save.blade); }
// เล่นเวฟต่อ: ใช้อาวุธประชิดของรอบนั้นพร้อมระดับที่อัปไว้ เซฟเก่าที่พกหลายชิ้นเหลือชิ้นที่ระดับสูงสุด
function reblade(p) { const k = p.slots.filter(k => WEAPONS[k].blade).sort((a, b) => (p.ammo[b].r || 0) - (p.ammo[a].r || 0) || WEAPONS[b].dmg * WEAPONS[b].rate - WEAPONS[a].dmg * WEAPONS[a].rate)[0]; takeBlade(p, k || save.blade, k && p.ammo[k]); }
// เข้าด่านลึกโดยไม่ได้ถือของมาจากด่านก่อน: ให้ชุดเริ่มต้นที่พอสู้ไหว
function gift(s) {
  if (!s) return null; const a = save.blade; const [b, r] = [0, ['pistol', 0], ['shotgun', 1], ['crossbow', 1], ['flame', 2]][s];
  return { up: { dmg: s, speed: 0, hp: s, cd: 0 }, slots: [a, b], weapon: a, ammo: { [a]: loot(a), [b]: loot(b, r, 1) }, armor: 25, life: 0 };
}
async function start(run) {
  if (busy) return;
  busy = true; releaseAll(); ui.loading();
  const map = run ? run.map || 'hospital' : save.map;
  try { await loadStage(map, run ? run.hero : save.hero); } finally { busy = false; }
  G.map = map; const p = G.player = newPlayer(run ? run.hero : save.hero);
  G.wave = 0;
  if (run ? run.wave : save.mode === 'wave') { await raid(run); return; }
  const kit = !run && (save.kits[map] || gift(stageNo(map))); // เริ่มด่านด้วยของที่ถือออกมาจากด่านก่อน เลือดเต็ม
  if (kit) { equip(p, kit); p.maxHp = p.hp = baseHp(p.key, p.up.hp); }
  if (run) { equip(p, run.p); const m = baseHp(p.key, p.up.hp); p.hp += Math.max(0, m - p.maxHp); p.maxHp = m; }
  Object.assign(G, { kills: run?.kills || 0, total: run?.total || 0, gain: 0, coins: run?.coins || 0, cheated: !!run?.cheated });
  enter(run?.floor || 1);
}
// ---------- โหมดเวฟ ----------
async function raid(run) {
  const p = G.player; if (run) { equip(p, { ...run.p, wave: 1 }); reblade(p); } else giveWeapon(p, 'pistol');
  Object.assign(G, { kills: 0, total: 0, gain: 0, coins: 0, cash: 0, score: 0, bestCombo: 0, cheated: false, ...(run ? run.g : {}) }); reset();
  G.wave = run ? run.wave : 1; openArena(); buildGround(); resizeCamera(W, H); follow(0, true);
  if (run) { G.mode = 'shop'; ui.shop(); } else { G.mode = 'play'; ui.show(null); startWave(1); }
}
function nextWave() { G.shots = []; G.foeShots = []; G.lobs = []; G.mode = 'play'; releaseAll(); ui.show(null); startWave(G.wave + 1); }
const keepWave = () => { save.wrun = { hero: G.player.key, map: G.map, wave: G.wave, g: Object.fromEntries(['kills', 'total', 'gain', 'coins', 'cash', 'score', 'bestCombo', 'cheated'].map(k => [k, G[k]])), p: carry() }; store(); };
function waveEnd(r) { // r = shop | win | dead
  hush(); G.banner = null; releaseAll(); G.total += G.time; G.time = 0; const first = !save.waves[G.map]?.n, best = record();
  if (r === 'dead') { G.mode = 'over'; save.wrun = null; save.map = G.map; store(); ui.result('wdead', best); return; }
  if (r === 'win') { const b = save.waves[G.map], next = ORDER[stageNo(G.map) + 1]; b.n++; earn(Math.round((first ? 250 : 80) * coinScale(G.map))); G.mode = 'over'; if (next) save.map = next; keepWave(); sfx('drum'); ui.result('wwin', best); return; }
  G.mode = 'shop'; keepWave(); ui.shop();
}
function reset() {
  Object.assign(G, { enemies: [], shots: [], foeShots: [], items: [], parts: [], texts: [], zones: [], booms: [], gibs: [], stains: [], stamps: [], seep: [], lens: [], lobs: [], freeze: 0, cut: 0, cutEnd: 0, shake: 0, wipe: true, banner: null });
  Object.assign(G.player, { inv: 1, slams: 0, rush: 0, spin: 0, dash: 0, bombs: null, reload: 0, hit: null, sw: null, lunge: 0, hide: 0, sneak: false, thorn: null, rockets: null });
  if (knell) { fade(knell); knell = null; } deathT = 0; releaseAll();
}
function enter(floor) {
  reset(); startFloor(floor); buildGround(); resizeCamera(W, H); snapshot(floor);
  follow(0, true); G.mode = 'play'; ui.show(null);
}
// กดเข้าด่าน: เล่าเรื่องก่อนถ้ายังไม่เคยอ่าน
function go() { if (save.mode === 'wave') { start(); return; } const pages = once('open_' + save.map, openPages(save.map)); pages ? ui.story(pages, () => start()) : start(); }
function pause() { if (G.mode === 'play') { G.mode = 'pause'; hush(); releaseAll(); ui.show('pause'); } }
// หน้าอัพพลัง: เปิดได้ทั้งจากเมนู ตอนเล่น (เกมหยุดให้) และหน้าสรุป ปิดแล้วกลับไปที่เดิม
function grow() {
  if (busy || ui.growing() || (G.mode === 'play' && G.player.hp <= 0)) return;
  if (G.mode === 'play') { G.mode = 'pause'; hush(); releaseAll(); ui.openGrow(G.player.key, null); }
  else ui.openGrow(G.mode === 'menu' ? save.hero : G.player.key, G.mode === 'over' && G.player.hp > 0 ? 'over' : { menu: 'menu', pause: 'pause', clear: 'clear', over: 'over', shop: 'shop' }[G.mode]);
}
function shut() { const to = ui.closeGrow(); if (to === null) resume(); else if (to === 'menu') ui.menu(); else if (to === 'shop') ui.shop(); }
function resume() { if (G.mode === 'pause') { G.mode = 'play'; releaseAll(); ui.show(null); } }
// จอ YOU DIED: ขึ้นหลังล้ม 1 วินาที ค้าง 5 วินาที กดอะไรก็ข้ามได้หลังตัวหนังสือขึ้นเต็มแล้ว
let knell = null;
const DIED = 1, skipDeath = () => { if (G.mode === 'play' && deathT > DIED + 1.6) deathT = DIED + 5; };
function finish(win) { // ออกจากด่านได้ หรือตาย
  if (G.wave) { waveEnd('dead'); return; }
  hush(); G.banner = null; releaseAll(); G.total += G.time;
  if (!win) { G.mode = 'over'; save.run = null; store(); ui.result('dead'); return; }
  sfx('drum');
  if (G.floor < LAST) { G.mode = 'clear'; snapshot(G.floor + 1); ui.result('clear'); return; }
  G.mode = 'over'; save.run = null; const b = save.best[G.map] ||= { n: 0, t: 0 }, best = !G.cheated && (!b.t || G.total < b.t), next = ORDER[ORDER.indexOf(G.map) + 1];
  const bonus = Math.round((b.n ? 100 : 300) * coinScale(G.map)); earn(bonus); // โบนัสผ่านด่าน ครั้งแรกได้มากกว่า
  b.n++; if (best) b.t = Math.round(G.total); if (next) { save.kits[next] = carry(); save.map = next; } store();
  const done = () => ui.result('win', best), pages = once('end_' + G.map, endPages(G.map)); pages ? ui.story(pages, done) : done();
}
function update(dt) {
  if (G.cut > 0) { G.cut -= dt; G.shake = Math.max(0, G.shake - 38 * dt); return; } // จังหวะคัตอินท่าไม้ตาย
  G.cheated ||= usingCheat(); G.t += dt; updateFx(G.fin ? dt * 0.75 : dt);
  if (G.player.hp <= 0) { // หน่วงเล็กน้อยก่อนขึ้นหน้าสรุป
    if (!deathT) { G.texts = []; sfx('die'); hush(); bleed(G.player.x, G.player.y, 45, 90, 0, 0, 1.6); lens(6, 0.3); stain(G.player.x, G.player.y, 60); }
    const was = deathT; deathT += dt; if (was < DIED && deathT >= DIED) knell = sfx('died');
    if (deathT > DIED + 5) finish(false);
    return;
  }
  if (G.fin) { updateFinish(dt); follow(dt); return; } // ท่าปิดฉาก: ทุกอย่างรอบตัวหยุดรอ
  readInput(); updatePlayer(dt); updateShots(dt); updateEnemies(dt);
  if (G.player.hp <= 0) return;
  const r = updateStage(dt);
  follow(dt); tension(dt, G.sealed, G.player.hp / G.player.maxHp);
  if (r === 'exit') finish(true); else if (r) waveEnd(r);
}
// ลดความละเอียดเองเมื่อเครื่องทำ 60fps ไม่ถึงต่อเนื่อง วัดเฉลี่ย 75 เฟรมโดยตัดเฟรมที่สะดุดหนักสุดทิ้ง สะดุดครั้งเดียวจึงไม่ทำให้สลับไปมา
// ลองลดทีละขั้นจนพอ ถ้าลดสุดแล้วยังไม่เร็วขึ้น (เช่น โหมดประหยัดแบตล็อก 30fps) จะคืนค่าเดิมแล้วหยุดลอง
const LEVELS = [1, 0.82, 0.68, 0.55];
const pace = { ms: [], skip: 60, level: Math.min(LEVELS.length - 1, Math.max(0, save.res || 0)), from: 0, slow: 0, off: false };
function adapt(ms) {
  if (pace.off || G.mode !== 'play' || ms > 250) return;
  if (pace.skip > 0) { pace.skip--; return; }
  if (pace.ms.push(ms) < 75) return;
  const avg = pace.ms.sort((a, b) => a - b).slice(0, 70).reduce((s, v) => s + v, 0) / 70; pace.ms = []; pace.skip = 20;
  if (avg > 19) {
    if (!pace.slow) { pace.slow = avg; pace.from = pace.level; }
    if (pace.level < LEVELS.length - 1) { pace.level++; return; }
    pace.off = true; if (avg > pace.slow * 0.93) pace.level = pace.from;
  }
  pace.slow = 0; save.res = pace.level;
}
// เดินเกมด้วยเวลาจริงของแต่ละเฟรม จอ 60 75 120 144Hz ลื่นเท่ากัน ถ้าเฟรมหล่นจะแบ่งก้าวย่อยไม่ให้ทะลุผนัง
function frame(now) {
  requestAnimationFrame(frame);
  if (beat < 1 / 133 && work > 4.5 && (odd = !odd)) return; // จอเร็วมากแต่เครื่องวาดไม่ทัน วาดเฟรมเว้นเฟรม
  const began = performance.now();
  const real = Math.min(0.05, (now - last) / 1000), want = Math.min(LEVELS[pace.level], save.smooth ? 0.62 : 1); adapt(now - last); last = now;
  beat += (Math.min(real, 0.04) - beat) * 0.08; const dt = Math.abs(real - beat) < 0.004 ? beat + (real - beat) * 0.1 : real; // ตัดเวลาแกว่งเล็กน้อย
  if (want !== quality) { quality = want; resizeCanvas(W, H, quality); } G.load = pace.level;
  if (take('grow')) { if (ui.growing()) shut(); else if (G.mode === 'play') grow(); }
  if (take('pause')) (ui.growing() ? shut : G.mode === 'pause' ? resume : pause)();
  if (take('map') && G.mode === 'play') ui.bigMap();
  const n = Math.max(1, Math.ceil(dt / STEP - 0.25));
  for (let k = 0; k < n; k++) if (G.mode === 'play' && !window.__hold) update(dt / n);
  ui.cutin(G.t < G.cutEnd && G.mode === 'play' ? G.player : null); ui.died(deathT >= DIED && G.mode === 'play' && G.player.hp <= 0);
  scene(G.mode === 'menu' ? 'menu' : G.map, G.mode === 'menu' ? 0.75 : G.mode === 'play' ? (deathT ? 0.12 : 0.75) : 0.3);
  if (G.mode !== 'menu' && !busy) { render(W, H); ui.hud(); closeUp(real); work += (performance.now() - began - work) * 0.05; }
}
// ซูมเข้าหาผีตอนทำท่าปิดฉาก (ขยายผืนผ้าใบด้วย CSS จึงไม่กินแรงเครื่อง)
let zoomK = 0; const still = matchMedia('(prefers-reduced-motion: reduce)');
function closeUp(dt) {
  const f = G.fin, was = zoomK; zoomK += ((f && save.shake && !still.matches ? 1 : 0) - zoomK) * Math.min(1, dt * 9); if (zoomK < 0.004) zoomK = 0; if (!zoomK && !was) return;
  if (f) canvas.style.transformOrigin = `${(((f.e.x + G.player.x) / 2 - G.cam.x) * G.cam.zoom).toFixed(1)}px ${((f.e.y - 50 - G.cam.y) * G.cam.zoom).toFixed(1)}px`;
  canvas.style.transform = zoomK ? `scale(${(1 + zoomK * 0.26).toFixed(4)})` : '';
}
async function boot() {
  ui.initUI({
    menu: () => { if (G.mode === 'shop') keepWave(); G.mode = 'menu'; ui.menu(); }, start: go, cont: () => { const r = save.mode === 'wave' ? save.wrun : save.run; if (r) start(r); },
    wave: nextWave, endless: () => { if (G.mode === 'over' && G.wave) { G.mode = 'shop'; ui.shop(); } },
    next: () => G.mode === 'clear' && enter(G.floor + 1), pause, resume, grow, shut, retry: go, cheat: k => { if (k !== 'skip') cheat(k); else if (G.mode === 'pause') { G.mode = 'play'; G.cheated = true; if (G.wave) { G.left = 0; G.bossNext = G.boss = null; G.sealed = false; G.enemies = []; ui.show(null); } else finish(true); } }, map: () => ui.bigMap(),
  });
  preload(); applyLang(); initInput(canvas);
  if (matchMedia('(pointer: coarse)').matches) setTouch(true);
  await Promise.all([loadArt(canvas), document.fonts.load('700 20px Mali', 'กA').catch(() => {}), document.fonts.load('500 20px Garamond', 'D').catch(() => {})]);
  resize(); addEventListener('resize', resize);
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, e => e.repeat || skipDeath());
  addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => document.hidden && pause());
  if (location.search.includes('debug')) window.__game = { G, L, spawnEnemy, giveWeapon, grow, start, enter, input, save, update, pace, nextWave };
  ui.menu(); requestAnimationFrame(t => { last = t; frame(t); });
}
boot().catch(e => { document.getElementById('loading').textContent = tr(['เปิดเกมไม่ได้: ', 'Could not start: ']) + e.message; });

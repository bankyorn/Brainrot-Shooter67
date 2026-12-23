// เสียงทั้งหมดเป็นไฟล์อัดจริง (ที่มาอยู่ใน assets/sfx/CREDITS.md)
import { save } from './save.js';
import { G, clamp } from './state.js';
// ชื่อ: [จำนวนแบบ, ความดัง, เว้นขั้นต่ำ (วินาที), สุ่มระดับเสียง]
const S = {
  pistol: [3, 0.7], smg: [3, 0.5, 0.03], shotgun: [3, 0.95], crossbow: [3, 0.8], bazooka: [1, 0.9], mortar: [1, 0.95], empty: [1, 0.6], reload: [1, 0.55], swap: [1, 0.4], sawstart: [1, 0.5],
  air_small: [3, 0.3], air_fist: [3, 0.5], air_blade: [3, 0.34], air_heavy: [3, 0.55], chain: [3, 0.55],
  punch: [4, 0.85, 0.05, 0.08], slash: [4, 0.6, 0.05, 0.08], stab: [3, 0.7, 0.05, 0.06], bat: [3, 0.85, 0.05, 0.06], chop: [3, 0.8, 0.05, 0.06], clang: [3, 0.95, 0.05, 0.05], rico: [3, 0.16, 0.07, 0.15],
  eq_blade: [1, 0.4], eq_glove: [1, 0.6], eq_heavy: [1, 0.5], eq_gun: [1, 0.45], reload_shell: [1, 0.55], reload_heavy: [1, 0.6], reload_bow: [1, 0.5],
  door: [1, 0.6], chest: [1, 0.7], drink: [1, 0.6], ammo: [1, 0.5], key: [1, 0.55], drop: [1, 0.6],
  boom: [3, 1, 0.07], thunder: [1, 0.8], tung: [3, 1], slam: [1, 0.8], drum: [1, 0.8], heart: [1, 0.9],
  hit: [4, 0.4, 0.045, 0.12], gore: [4, 0.75, 0.05, 0.1], wood: [4, 0.7, 0.05, 0.1], glass: [1, 0.4], hurt: [3, 0.8], die: [1, 1], died: [1, 1.15, 1, 0],
  zombie: [4, 0.6, 0.12, 0.1], moan: [4, 0.5, 0.2, 0.1], scream: [3, 0.55, 0.35, 0.08], ogre: [3, 0.7, 0.2], laugh: [2, 0.6, 0.4], roar: [1, 1, 0.5], growl: [1, 0.65, 0.3],
  whisper: [3, 0.8, 0.5, 0.05], breath: [1, 0.75, 0.6, 0.05], knock: [1, 0.9], jump: [1, 0.95, 0.5],
  dash: [1, 0.5], spit: [1, 0.5, 0.08], throw: [1, 0.5, 0.06], coin: [1, 0.16, 0.05, 0.1], heal: [1, 0.5], buy: [1, 0.6], ui: [1, 0.35], switch: [1, 0.9], candle: [1, 0.5], train: [1, 1],
  step_gravel: [4, 0.16, 0.1, 0.1], step_water: [4, 0.24, 0.1, 0.1], step_tile: [4, 0.18, 0.1, 0.1],
};
const LOOPS = { saw: 0.55, flame: 0.7 };
let ctx, master, bus;
const raw = {}, buf = {}, last = {}, live = {}, bed = {};
let voices = 0;
const grab = n => fetch(`assets/sfx/${n}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then(b => { raw[n] = b; if (ctx) decode(n); }).catch(() => {});
function decode(n) { const b = raw[n]; delete raw[n]; return new Promise(ok => { if (b) ctx.decodeAudioData(b, x => { buf[n] = x; ok(); }, ok); else ok(); }); }
export function preload() {
  for (const k in S) for (let i = 1; i <= S[k][0]; i++) grab(S[k][0] > 1 ? k + i : k);
  Object.keys(LOOPS).forEach(grab); grab('bgm');
}
export function initAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
    // ลิมิตเตอร์กันเสียงแตกตอนระเบิดซ้อนกัน
    bus = ctx.createDynamicsCompressor(); bus.threshold.value = -10; bus.ratio.value = 8; bus.attack.value = 0.002; bus.release.value = 0.18;
    master.connect(bus); bus.connect(ctx.destination);
    const list = Object.keys(raw), next = () => { const n = list.shift(); if (n) decode(n).then(next, next); }; next(); next(); next(); // ถอดเสียงทีละ 3 ไฟล์ ไม่แย่งเครื่องตอนเริ่มเล่น
  }
  if (ctx.state === 'suspended') ctx.resume();
}
const ready = () => ctx && save.vol > 0 && ctx.state === 'running';
// at = ตำแหน่งในฉาก ใช้คำนวณซ้ายขวาและระยะใกล้ไกล
export function sfx(name, at, vol = 1, rate = 1) {
  if (!ready() || !S[name]) return;
  const [n, v, gap = 0.035, vary = 0.04] = S[name], now = ctx.currentTime;
  if (now - (last[name] ?? -1) < gap || voices > 40) return;
  const b = buf[n > 1 ? name + (1 + Math.floor(Math.random() * n)) : name];
  if (!b) return;
  last[name] = now;
  const s = ctx.createBufferSource(), g = ctx.createGain(); let out = master;
  s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = v * vol;
  if (at && G.player) {
    const dx = at.x - G.player.x, d = Math.hypot(dx, at.y - G.player.y); g.gain.value *= clamp(1.15 - d / 1300, 0.12, 1);
    if (ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = clamp(dx / 750, -0.85, 0.85); out.connect(master); }
  }
  s.connect(g); g.connect(out); voices++; s.onended = () => { voices--; if (out !== master) out.disconnect(); }; s.start(); return g.gain;
}
// สั่งปรับค่าเฉพาะตอนที่เปลี่ยนจริง ถ้าสั่งซ้ำทุกเฟรมคิวจะสะสมจนเกมหน่วงขึ้นเรื่อย ๆ
const goal = new WeakMap();
function ramp(q, v, t) { if (Math.abs((goal.get(q) ?? NaN) - v) < 0.004) return; goal.set(q, v); q.setTargetAtTime(v, ctx.currentTime, t); }
// เสียงวนของเลื่อยและไฟ เรียกทุกเฟรมด้วยความดังที่ต้องการ (0 = เงียบ)
export function hold(name, vol, rate = 1) {
  if (!ctx || !buf[name]) return;
  let l = live[name];
  if (!l) {
    if (!vol) return;
    l = live[name] = { s: ctx.createBufferSource(), g: ctx.createGain() };
    l.s.buffer = buf[name]; l.s.loop = true; l.g.gain.value = 0; l.s.connect(l.g); l.g.connect(master); l.s.start();
  }
  ramp(l.g.gain, vol * LOOPS[name], 0.04); ramp(l.s.playbackRate, rate, 0.06);
}
export function hush() { for (const k in live) hold(k, 0); }
// พื้นเสียง: เพลงหลักเล่นตลอด ในด่านมีเสียงบรรยากาศของแมปคลออยู่ด้วย
export function scene(name, vol) {
  if (!ctx) return;
  ramp(master.gain, 0.8 * (save.vol / 7) ** 1.5, 0.05);
  const menu = name === 'menu', want = { bgm: menu ? 0.8 : Math.max(vol, vol > 0.2 ? 0.5 : 0) * 0.85 };
  if (!menu) want['amb_' + name] = vol * 0.45;
  for (const key in want) {
    if (!buf[key] && !bed[key]) { bed[key] = { wait: true }; if (!raw[key]) grab(key); }
    if (buf[key] && !bed[key]?.s) {
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[key]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(master); s.start(); bed[key] = { s, g };
    }
  }
  for (const k in bed) if (bed[k].g) ramp(bed[k].g.gain, want[k] || 0, 0.8);
}
// เสียงหัวใจ กลองตอนเจอบอส และเสียงหลอนจากที่ไกล
const DRUM = [1, 0, 0, 0.55, 0, 0.7, 0, 0];
let heart = 0, acc = 0, step = 0, far = 12;
export function tension(dt, boss, hp) {
  if (!ready()) return;
  if (hp < 0.35 && (heart -= dt) <= 0) { heart = 0.55 + hp; sfx('heart'); }
  if (boss && (acc += dt) > 0.29) { acc = 0; const v = DRUM[step++ % 8]; if (v) sfx('drum', null, v * 0.75); }
  if ((far -= dt) <= 0) {
    far = 9 + Math.random() * 16; const a = Math.random() * 6.28, p = G.player;
    sfx(['moan', 'moan', 'scream', 'growl', 'laugh'][Math.floor(Math.random() * (G.map === 'carnival' ? 5 : 4))], { x: p.x + Math.cos(a) * 1150, y: p.y + Math.sin(a) * 1150 }, 0.8, 0.8);
  }
}
export const fade = g => g.setTargetAtTime(0, ctx.currentTime, 0.35); // เฟดเสียงที่ยังดังค้างให้เงียบ

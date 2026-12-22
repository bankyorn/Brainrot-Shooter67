// เสียงทั้งหมดเป็นไฟล์อัดจริง (ที่มาอยู่ใน assets/sfx/CREDITS.md)
import { save } from './save.js';
import { G, clamp } from './state.js';
// ชื่อ: [จำนวนแบบ, ความดัง, เว้นขั้นต่ำ (วินาที), สุ่มระดับเสียง]
const S = {
  pistol: [3, 0.7], smg: [3, 0.5, 0.03], shotgun: [3, 0.95], crossbow: [3, 0.8], bazooka: [1, 0.9], mortar: [1, 0.95], empty: [1, 0.6], reload: [1, 0.55], swap: [1, 0.4], sawstart: [1, 0.5],
  boom: [3, 1, 0.07], thunder: [1, 0.8], tung: [3, 1], slam: [1, 0.8], drum: [1, 0.8], heart: [1, 0.9],
  hit: [4, 0.4, 0.045, 0.12], gore: [4, 0.75, 0.05, 0.1], wood: [4, 0.7, 0.05, 0.1], glass: [1, 0.4], hurt: [3, 0.8], die: [1, 1],
  zombie: [4, 0.6, 0.12, 0.1], moan: [4, 0.5, 0.2, 0.1], scream: [3, 0.55, 0.35, 0.08], ogre: [3, 0.7, 0.2], laugh: [2, 0.6, 0.4], roar: [1, 1, 0.5], growl: [1, 0.65, 0.3],
  dash: [1, 0.5], spit: [1, 0.5, 0.08], throw: [1, 0.5, 0.06], coin: [1, 0.16, 0.05, 0.1], heal: [1, 0.5], buy: [1, 0.6], ui: [1, 0.35], switch: [1, 0.9], candle: [1, 0.5], train: [1, 1],
  step_gravel: [4, 0.16, 0.1, 0.1], step_water: [4, 0.24, 0.1, 0.1], step_tile: [4, 0.18, 0.1, 0.1],
};
const LOOPS = { saw: 0.55, flame: 0.7 };
let ctx, master, bus;
const raw = {}, buf = {}, last = {}, live = {}, bed = {};
let voices = 0;
const grab = n => fetch(`assets/sfx/${n}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then(b => { raw[n] = b; if (ctx) decode(n); }).catch(() => {});
function decode(n) { const b = raw[n]; delete raw[n]; if (b) ctx.decodeAudioData(b, x => { buf[n] = x; }, () => {}); }
export function preload() {
  for (const k in S) for (let i = 1; i <= S[k][0]; i++) grab(S[k][0] > 1 ? k + i : k);
  Object.keys(LOOPS).forEach(grab); grab('menu');
}
export function initAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
    // ลิมิตเตอร์กันเสียงแตกตอนระเบิดซ้อนกัน
    bus = ctx.createDynamicsCompressor(); bus.threshold.value = -10; bus.ratio.value = 8; bus.attack.value = 0.002; bus.release.value = 0.18;
    master.connect(bus); bus.connect(ctx.destination);
    Object.keys(raw).forEach(decode);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
const ready = () => ctx && save.sound && ctx.state === 'running';
// at = ตำแหน่งในฉาก ใช้คำนวณซ้ายขวาและระยะใกล้ไกล
export function sfx(name, at, vol = 1, rate = 1) {
  if (!ready()) return;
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
  s.connect(g); g.connect(out); voices++; s.onended = () => { voices--; if (out !== master) out.disconnect(); }; s.start();
}
// เสียงวนของเลื่อยและไฟ เรียกทุกเฟรมด้วยความดังที่ต้องการ (0 = เงียบ)
export function hold(name, vol, rate = 1) {
  if (!ctx || !buf[name]) return;
  let l = live[name];
  if (!l) {
    if (!vol) return;
    l = live[name] = { s: ctx.createBufferSource(), g: ctx.createGain() };
    l.s.buffer = buf[name]; l.s.loop = true; l.g.gain.value = 0; l.s.connect(l.g); l.g.connect(master); l.s.start();
  }
  l.g.gain.setTargetAtTime(vol * LOOPS[name], ctx.currentTime, 0.04); l.s.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.06);
}
export function hush() { for (const k in live) hold(k, 0); }
// พื้นเสียงบรรยากาศ: เพลงเมนู หรือเสียงของแมป เฟดสลับกัน
export function scene(name, vol) {
  if (!ctx) return;
  master.gain.setTargetAtTime(save.sound ? 0.8 : 0, ctx.currentTime, 0.05);
  const key = name === 'menu' ? 'menu' : 'amb_' + name;
  if (!buf[key] && !bed[key]) { bed[key] = { wait: true }; if (!raw[key]) grab(key); }
  if (buf[key] && !bed[key]?.s) {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[key]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(master); s.start(); bed[key] = { s, g };
  }
  for (const k in bed) if (bed[k].g) bed[k].g.gain.setTargetAtTime(k === key ? vol : 0, ctx.currentTime, 0.8);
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

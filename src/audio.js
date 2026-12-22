// เสียงทั้งหมดสังเคราะห์ด้วย Web Audio
import { save } from './save.js';
let ctx, master, noiseBuf;
const last = {};
export function initAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.35;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
}
function env(vol, dur, at) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  g.connect(master); return g;
}
function tone(f0, f1, dur, vol, type = 'square', delay = 0) {
  const at = ctx.currentTime + delay, o = ctx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
  o.connect(env(vol, dur, at)); o.start(at); o.stop(at + dur);
}
function noise(dur, vol, freq, delay = 0) {
  const at = ctx.currentTime + delay, n = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  n.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, at);
  f.frequency.exponentialRampToValueAtTime(100, at + dur);
  n.connect(f); f.connect(env(vol, dur, at)); n.start(at, Math.random() * 0.3); n.stop(at + dur);
}
const S = {
  pistol: () => { noise(0.12, 0.6, 3500); tone(420, 90, 0.09, 0.25); },
  smg: () => { noise(0.07, 0.45, 4500); tone(520, 140, 0.05, 0.15); },
  shotgun: () => { noise(0.3, 1, 2600); tone(180, 45, 0.2, 0.5); },
  bazooka: () => { noise(0.35, 0.6, 1200); tone(140, 420, 0.25, 0.3, 'sawtooth'); },
  boom: () => { noise(0.6, 1.2, 1400); tone(110, 28, 0.5, 0.9, 'sine'); },
  tung: () => { tone(230, 95, 0.22, 1.2, 'sine'); tone(620, 240, 0.05, 0.4, 'triangle'); noise(0.05, 0.4, 2000); },
  hit: () => tone(300, 160, 0.05, 0.12, 'triangle'),
  die: () => tone(rnd(500, 700), 120, 0.28, 0.2, 'sine'),
  gore: () => { noise(0.22, 0.8, 900); noise(0.12, 0.5, 2200, 0.05); tone(rnd(120, 170), 40, 0.18, 0.5, 'triangle'); },
  thunder: () => { noise(1.6, 0.8, 420, 0.25); noise(0.5, 0.35, 1800, 0.2); },
  hurt: () => { tone(200, 70, 0.25, 0.5, 'sawtooth'); },
  coin: () => { tone(990, 990, 0.06, 0.14); tone(1480, 1480, 0.12, 0.14, 'square', 0.05); },
  heal: () => { tone(520, 780, 0.15, 0.25, 'sine'); tone(780, 1040, 0.2, 0.25, 'sine', 0.1); },
  reload: () => { tone(700, 500, 0.04, 0.2); tone(500, 900, 0.05, 0.2, 'square', 0.14); },
  dash: () => noise(0.2, 0.4, 5000),
  empty: () => tone(900, 800, 0.03, 0.12),
  fire: () => tone(500, 200, 0.2, 0.15, 'sawtooth'),
  warn: () => { tone(330, 330, 0.12, 0.25); tone(330, 330, 0.12, 0.25, 'square', 0.18); },
  wave: () => [262, 330, 392].forEach((f, i) => tone(f, f, 0.2, 0.25, 'triangle', i * 0.12)),
  six7: () => [392, 392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.16, 0.3, 'square', i * 0.09)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.25, 0.3, 'triangle', i * 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.95, 0.35, 0.35, 'triangle', i * 0.22)),
  buy: () => { tone(660, 660, 0.08, 0.25); tone(880, 880, 0.14, 0.25, 'square', 0.08); },
};
const rnd = (a, b) => a + Math.random() * (b - a);
export function sfx(name) {
  if (!ctx || !save.sound || ctx.state !== 'running') return;
  if (ctx.currentTime - (last[name] ?? -1) < 0.035) return; // กันเสียงซ้อนจนแตก
  last[name] = ctx.currentTime;
  S[name]();
}
// บรรยากาศหลอน: เสียงครางต่ำ ลม เสียงโหยหวน และกลองช้า ๆ ใจเต้นแรงเมื่อ HP ต่ำ
const BEAT = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0];
let step = 0, acc = 0, heart = 0;
export function music(dt, intense, hp) {
  if (!ctx || !save.sound || ctx.state !== 'running') return;
  if (hp < 0.35 && (heart -= dt) <= 0) { heart = 0.8; tone(62, 40, 0.14, 1, 'sine'); tone(55, 36, 0.16, 0.7, 'sine', 0.18); }
  acc += dt;
  if (acc < (intense ? 0.15 : 0.24)) return;
  acc = 0;
  const b = BEAT[step % BEAT.length];
  if (b === 1) tone(105, 42, 0.35, 0.4, 'sine');
  if (b === 2) noise(0.5, 0.1, 700);
  if (step % 16 === 0) { const f = intense ? 58 : 49; tone(f, f * 0.98, 4, 0.13, 'sawtooth'); tone(f * 1.414, f * 1.4, 4, 0.05, 'sawtooth'); noise(3.5, 0.07, 500); }
  if (step % 40 === 24) { const f = rnd(420, 640); tone(f, f * 0.55, 1.8, 0.05, 'sine'); tone(f * 1.06, f * 0.57, 1.8, 0.05, 'sine'); }
  step++;
}

// ของสยอง: กองเลือด รอยลาก มือเปื้อนเลือด กระดูก ไส้ ศพ วาดครั้งเดียวแล้วอบลงพื้นหรือเก็บเป็นภาพใช้ซ้ำ
const R = (a, b) => a + Math.random() * (b - a), I = n => Math.floor(Math.random() * n);
const INK = '#26040a';
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const oval = (x, a, b, r, q = r, t = 0) => { x.beginPath(); x.ellipse(a, b, r, q, t, 0, 7); };

export function puddle(x, X, Y, r) { // กองเลือดเหนียว ขอบไม่เรียบ มีเงาสะท้อน
  const blobs = Array.from({ length: 17 }, (_, i) => { const a = i * 0.39 + R(-0.2, 0.2), d = i ? R(0.45, 1) * r : 0; return [X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.6, i ? R(0.1, 0.42) * r : r * 0.66]; });
  for (const [g, c] of [[3, '#1f0005'], [0, '#40010a'], [-r * 0.14, '#560410']]) { x.fillStyle = c; for (const [a, b, q] of blobs) if (q + g > 1) { oval(x, a, b, q + g, (q + g) * 0.62); x.fill(); } }
  x.fillStyle = 'rgba(255,130,140,.13)'; oval(x, X - r * 0.25, Y - r * 0.2, r * 0.3, r * 0.06, -0.2); x.fill(); oval(x, X + r * 0.3, Y + r * 0.08, r * 0.13, r * 0.035, -0.2); x.fill();
  x.fillStyle = '#40010a'; for (let i = 0; i < 16; i++) { const a = R(0, 6.28), d = R(0.95, 1.6) * r; oval(x, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.62, R(1, r * 0.09), R(1, r * 0.06)); x.fill(); }
}
export function smear(x, X, Y, a, len, w = 26) { // รอยลากศพ
  x.save(); x.lineCap = 'round'; x.translate(X, Y); x.scale(1, 0.75); x.rotate(a);
  const bend = R(-50, 50);
  for (let i = 0; i < 13; i++) { const o = R(-w, w) / 2, s = R(0, len * 0.25), e = len * R(0.6, 1); x.strokeStyle = ['#46020c', '#5a0414', '#2c0006'][i % 3]; x.globalAlpha = R(0.35, 0.75); x.lineWidth = R(2, 8); x.beginPath(); x.moveTo(s, o); x.quadraticCurveTo((s + e) / 2, o + bend, e, o + R(-4, 4)); x.stroke(); }
  x.restore();
}
export function hand(x, X, Y, s, a = 0, drag = 0, c = '#5c0414') { // รอยมือ ลากลงได้
  x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = x.strokeStyle = c; x.lineCap = 'round'; x.globalAlpha = 0.85;
  oval(x, 0, 0, s * 0.42, s * 0.46); x.fill(); const f = [[-0.42, -0.5, 0.36], [-0.16, -0.68, 0.46], [0.1, -0.7, 0.46], [0.34, -0.58, 0.38]];
  x.lineWidth = s * 0.17; for (const [p, q, l] of f) { x.beginPath(); x.moveTo(p * s, q * s); x.lineTo(p * s * 1.25, (q - l) * s); x.stroke(); } x.beginPath(); x.moveTo(s * 0.42, 0); x.lineTo(s * 0.78, -s * 0.26); x.stroke();
  if (drag) for (const p of [-0.42, -0.16, 0.1, 0.34]) { x.globalAlpha = R(0.4, 0.7); x.lineWidth = s * R(0.08, 0.15); x.beginPath(); x.moveTo(p * s, 0); x.lineTo(p * s + R(-2, 2), drag * R(0.5, 1)); x.stroke(); }
  x.restore();
}
const bone = (x, l) => { for (const [g, c] of [[2.6, INK], [0, '#d8c9ab']]) { x.fillStyle = c; x.beginPath(); x.roundRect(-l / 2 - g, -2.6 - g, l + g * 2, 5.2 + g * 2, 2); x.fill(); for (const a of [-1, 1]) for (const b of [-1, 1]) { oval(x, a * l / 2, b * 3.2, 4 + g); x.fill(); } } x.fillStyle = '#8f061bcc'; oval(x, l * 0.34, 0, 7, 4); x.fill(); };
function skull(x) {
  x.fillStyle = '#d8c9ab'; x.strokeStyle = INK; x.lineWidth = 2.6; oval(x, 0, -4, 13, 12); x.fill(); x.stroke(); x.beginPath(); x.roundRect(-8, 4, 16, 10, 3); x.fill(); x.stroke(); x.fillRect(-7, 1, 14, 6);
  x.fillStyle = '#1d0307'; oval(x, -5, -3, 3.8, 4.4); x.fill(); oval(x, 5.5, -3, 3.8, 4.4); x.fill(); x.beginPath(); x.moveTo(0, 2); x.lineTo(2.4, 6); x.lineTo(-1.6, 6); x.fill(); x.lineWidth = 1.3; for (const a of [-4, 0, 4]) { x.beginPath(); x.moveTo(a, 8); x.lineTo(a, 13); x.stroke(); }
  x.fillStyle = '#8f061bdd'; oval(x, 7, -11, 7, 4, 0.5); x.fill(); x.fillRect(8, -10, 2, 13);
}
export function guts(x, len = 60, w = 7) { // ลำไส้ขด
  let a = R(0, 6.28), p = 0, q = 0; const pts = [[0, 0]]; for (let i = 0; i < len / 6; i++) { a += R(-1.25, 1.25); p += Math.cos(a) * 7; q += Math.sin(a) * 5; pts.push([p, q]); }
  x.lineCap = x.lineJoin = 'round'; const go = (c, l, o = 0) => { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); pts.forEach(([u, v], i) => { const [n, m] = pts[Math.min(i + 1, pts.length - 1)]; i ? x.quadraticCurveTo(u, v + o, (u + n) / 2, (v + m) / 2 + o) : x.moveTo(u, v + o); }); x.stroke(); };
  go(INK, w + 4); go('#a63a4c', w); go('#c96474', w * 0.5, -w * 0.12); x.globalAlpha = 0.6; go('#ffd0d0', 1.2, -w * 0.26); x.globalAlpha = 1;
}
function ribs(x) {
  x.lineCap = 'round'; for (const [c, g] of [[INK, 5], ['#d8c9ab', 0]]) { x.strokeStyle = c; x.lineWidth = 4 + g; x.beginPath(); x.moveTo(-26, 0); x.lineTo(24, 0); x.stroke(); x.lineWidth = 3 + g; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(-18 + i * 9, 0); x.quadraticCurveTo(-24 + i * 9, s * 15, -10 + i * 9, s * (19 - i)); x.stroke(); } }
  x.fillStyle = '#8f061baa'; oval(x, 4, 3, 17, 8); x.fill();
}
function meat(x) { x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, r = R(8, 14); x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } x.closePath(); x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); x.fillStyle = '#8c1022'; x.fill(); x.fillStyle = '#c23b4c'; oval(x, -2, -3, 6, 3.5, 0.4); x.fill(); x.fillStyle = '#e8b9a8'; oval(x, 4, 3, 3.4, 1.6, 0.4); x.fill(); }
function eye(x) { x.strokeStyle = '#8f061b'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(-5, 1); x.quadraticCurveTo(-13, 6, -17, -1); x.stroke(); x.fillStyle = '#efe6d8'; x.strokeStyle = INK; x.lineWidth = 2; oval(x, 0, 0, 6.5); x.fill(); x.stroke(); x.fillStyle = '#4b7f8c'; oval(x, 2, 0, 3.2); x.fill(); x.fillStyle = '#000'; oval(x, 2.6, 0, 1.6); x.fill(); }
// ชิ้นส่วนสำหรับกระเด็นตอนผีตาย เก็บเป็นภาพขนาด 64 หน่วย
const ART = { bone: x => bone(x, 26), skull, guts: x => guts(x, 54), ribs, meat, eye }, cache = {};
export const BITS = ['meat', 'bone', 'guts', 'meat', 'eye', 'bone', 'ribs', 'meat', 'skull', 'guts'];
export function bit(k, n = 0) {
  const id = k + n; if (cache[id]) return cache[id];
  const c = make(160, 160), x = c.getContext('2d'); x.scale(2, 2); x.translate(40, 40); ART[k](x); return cache[id] = c;
}
export function scatter(x, X, Y, k, s = 1) { x.save(); x.translate(X, Y); x.rotate(R(0, 6.28)); x.scale(s, s); ART[k](x); x.restore(); }
// ศพ: ภาพผีของแผนที่นั้นนอนขาดสองท่อน ไส้ทะลัก
export function corpse(x, X, Y, img, h, splats) {
  const w = h * img.width / img.height, c = make(Math.ceil(w), Math.ceil(h)), q = c.getContext('2d'); q.drawImage(img, 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(38,8,10,.42)'; q.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const s = R(22, 46); q.drawImage(splats[I(splats.length)], R(0, w) - s / 2, h * R(0.3, 0.7) - s / 2, s, s); }
  const a = R(-0.5, 0.5) + (Math.random() < 0.5 ? 1.57 : -1.57), cut = R(0.42, 0.58), gap = R(6, 26);
  puddle(x, X, Y, R(34, 52)); x.save(); x.translate(X, Y); x.scale(1, 0.8); x.rotate(a);
  const part = (y0, y1, off, tilt) => { x.save(); x.translate(0, off); x.rotate(tilt); x.beginPath(); x.moveTo(-w, (y0 - 0.5) * h); x.lineTo(w, (y0 - 0.5) * h); for (let i = 8; i >= -8; i--) x.lineTo(i / 8 * w, (y1 - 0.5) * h + (y1 < 1 ? R(-4, 4) : 0)); x.closePath(); x.clip(); x.drawImage(c, -w / 2, -h / 2); x.restore(); };
  part(cut, 1, gap / 2, R(-0.35, 0.35)); part(0, cut, -gap / 2, R(-0.2, 0.2));
  x.translate(0, (cut - 0.5) * h); x.fillStyle = '#4d000c'; oval(x, 0, -gap / 2, w * 0.24, 6); x.fill(); x.fillStyle = '#a02236'; oval(x, 0, -gap / 2, w * 0.17, 3.5); x.fill(); guts(x, R(60, 110)); x.restore();
}
// ศพห่อผ้าแขวนโซ่บนผนัง (Y = ขอบบนผนัง)
export function hanging(x, X, Y) {
  x.save(); x.translate(X, Y); x.strokeStyle = '#0c0a0a'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 24); x.stroke(); x.strokeStyle = '#7c7873'; x.lineWidth = 2; x.setLineDash([4, 2]); x.stroke(); x.setLineDash([]); x.rotate(R(-0.07, 0.07));
  x.fillStyle = 'rgba(0,0,0,.35)'; oval(x, 9, 66, 16, 40); x.fill();
  x.beginPath(); x.moveTo(-6, 22); x.quadraticCurveTo(-13, 32, -10, 42); x.quadraticCurveTo(-20, 56, -14, 82); x.quadraticCurveTo(-9, 104, 0, 104); x.quadraticCurveTo(9, 104, 14, 82); x.quadraticCurveTo(20, 56, 10, 42); x.quadraticCurveTo(13, 32, 6, 22); x.closePath();
  const g = x.createLinearGradient(0, 22, 0, 104); g.addColorStop(0, '#a89a7e'); g.addColorStop(0.45, '#8d7a63'); g.addColorStop(0.75, '#6d1420'); g.addColorStop(1, '#4a0210'); x.fillStyle = g; x.strokeStyle = INK; x.lineWidth = 3; x.fill(); x.stroke();
  x.strokeStyle = '#4a3b2c'; x.lineWidth = 2.5; for (const y of [42, 58, 74, 89]) { x.beginPath(); x.moveTo(-15, y); x.quadraticCurveTo(0, y + 6, 15, y - 2); x.stroke(); }
  x.fillStyle = '#74061a'; oval(x, R(-4, 4), 34, 5, 6); x.fill(); oval(x, R(-5, 5), 64, 8, 10); x.fill(); x.fillRect(-3, 100, 2, R(12, 26)); x.fillRect(4, 100, 2, R(6, 18)); x.restore();
}
// ตัวหนังสือเขียนด้วยเลือด
export function scrawl(x, X, Y, s, size = 24) {
  x.save(); x.translate(X, Y); x.rotate(R(-0.07, 0.07)); x.font = `700 ${size}px Mali, sans-serif`; x.textAlign = 'center'; const w = x.measureText(s).width; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = 'rgba(20,0,4,.75)'; x.strokeText(s, 0, 0); x.fillStyle = '#b00a22'; x.fillText(s, 0, 0);
  for (let i = 0; i < 7; i++) { x.globalAlpha = 0.8; x.fillRect(R(-w / 2, w / 2), -size * 0.2, R(1.5, 3), R(8, size * 1.3)); } x.restore();
}

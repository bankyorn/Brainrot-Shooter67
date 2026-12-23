// หน้าตาของแต่ละแผนที่: ผนัง พื้น ประตู ป้ายห้อง วาดด้วยโค้ดแล้วอบลงพื้นครั้งเดียวต่อด่าน
const R = (a, b) => a + Math.random() * (b - a), I = n => Math.floor(Math.random() * n), P = a => a[I(a.length)];
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const H = 96; // หน้าผนังสูง 2 ช่อง
const box = (x, a, b, w, h, f, s, l = 2) => { x.fillStyle = f; x.fillRect(a, b, w, h); if (s) { x.strokeStyle = s; x.lineWidth = l; x.strokeRect(a, b, w, h); } };
const grain = (x, a, b, w, h, up, n = 4, c = 'rgba(20,8,4,.35)') => { x.strokeStyle = c; x.lineWidth = 1; for (let i = 0; i < n; i++) { x.beginPath(); if (up) { const p = a + R(2, w - 2); x.moveTo(p, b + R(0, h * 0.3)); x.bezierCurveTo(p + R(-3, 3), b + h * 0.4, p + R(-3, 3), b + h * 0.7, p, b + h * R(0.7, 1)); } else { const q = b + R(2, h - 2); x.moveTo(a + R(0, w * 0.3), q); x.bezierCurveTo(a + w * 0.4, q + R(-3, 3), a + w * 0.7, q + R(-3, 3), a + w * R(0.7, 1), q); } x.stroke(); } };
const fall = (x, l, t, w, k = 0.55) => { const g = x.createLinearGradient(0, t, 0, t + H); g.addColorStop(0, `rgba(0,0,0,${k * 0.5})`); g.addColorStop(0.3, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`); x.fillStyle = g; x.fillRect(l, t, w, H); };
const glow = (x, a, b, r, c) => { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); };
const every = (l, w, a, b, f) => { for (let p = l + R(20, a); p < l + w - 24; p += R(a, b)) f(p); };
const moss = (x, a, b, r) => { x.fillStyle = P(['#3c4a24', '#4a5a2c', '#2f3b1d']); for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(a + R(-r, r), b + R(-r, r) * 0.4, R(2, r * 0.4), R(2, r * 0.28), 0, 0, 7); x.fill(); } };

const FACE = {
  // หมู่บ้าน: ฝาไม้กระดาน สังกะสีสนิม หน้าต่างมีไฟ ยันต์แปะ
  village(x, l, t, w) {
    for (let a = l; a < l + w;) { const n = R(15, 24); box(x, a, t + 16, n, H - 16, P(['#5b4130', '#664a35', '#523a2a', '#6f513a', '#4a3527'])); grain(x, a, t + 16, n, H - 16, true); x.fillStyle = '#1d110b'; x.fillRect(a, t + 16, 1.8, H - 16); x.fillRect(a + n / 2, t + 27, 2, 2); x.fillRect(a + n / 2, t + 82, 2, 2); a += n; }
    for (let a = l; a < l + w; a += 7) { x.fillStyle = a / 7 % 2 < 1 ? '#7a4a34' : '#5b3527'; x.fillRect(a, t, 7, 20); } every(l, w, 40, 110, a => { x.fillStyle = 'rgba(150,140,130,.35)'; x.fillRect(a, t, R(14, 40), 20); }); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(l, t + 20, w, 5);
    box(x, l, t + 58, w, 7, '#3a271b', '#1d110b', 1.5); box(x, l, t + H - 8, w, 8, '#21140d');
    every(l, w, 150, 330, a => { if (Math.random() < 0.6) { box(x, a - 21, t + 28, 42, 34, '#1d110b'); const lit = Math.random() < 0.55; box(x, a - 17, t + 32, 34, 26, lit ? '#c8792c' : '#15100f'); if (lit && Math.random() < 0.6) { x.fillStyle = '#1a0a06'; x.beginPath(); x.arc(a + R(-6, 6), t + 46, 6, 0, 7); x.fill(); x.fillRect(a - 9, t + 51, 18, 8); } x.fillStyle = '#1d110b'; x.fillRect(a - 1.5, t + 32, 3, 26); x.fillRect(a - 17, t + 44, 34, 3); if (lit) glow(x, a, t + 46, 70, 'rgba(255,150,50,.4)'); } else for (let i = 0; i < 3; i++) { const p = a + i * 15, q = t + R(30, 40); box(x, p, q, 11, 24, '#c9a93f', '#5b430f', 1.2); x.strokeStyle = '#9a1420'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(p + 5.5, q + 3); for (let k = 0; k < 5; k++) x.lineTo(p + 5.5 + (k % 2 ? 3 : -3), q + 6 + k * 3); x.stroke(); } });
  },
  // ป่าช้าวัดร้าง: กำแพงศิลาแลงฉาบปูนหลุด ลายกลีบบัวทอง ช่องเก็บอัฐิ
  graveyard(x, l, t, w) {
    box(x, l, t, w, H, '#2b1f1c');
    for (let r = 0, b = t + 18; b < t + H - 8; b += 11, r++) for (let a = l - (r % 2) * 12; a < l + w; a += 24) box(x, a + 1, b + 1, 22, 9, P(['#6e4236', '#5f372d', '#7a4c3d', '#523027', '#67493c']));
    every(l, w, 50, 150, a => { x.fillStyle = P(['#8d8474', '#7c7364', '#968c79']); x.beginPath(); const b = t + R(30, 70), r = R(18, 46); for (let i = 0; i < 11; i++) { const u = i / 11 * 6.28, q = r * R(0.7, 1.1); x.lineTo(a + Math.cos(u) * q, Math.min(t + H - 9, Math.max(t + 18, b + Math.sin(u) * q * 0.6))); } x.fill(); x.strokeStyle = 'rgba(30,18,14,.6)'; x.lineWidth = 1; x.stroke(); });
    box(x, l, t, w, 16, '#7c5f2c'); for (let a = l; a < l + w; a += 16) { x.fillStyle = '#a5813c'; x.beginPath(); x.moveTo(a, t + 16); x.quadraticCurveTo(a + 1, t + 4, a + 8, t + 2); x.quadraticCurveTo(a + 15, t + 4, a + 16, t + 16); x.fill(); x.fillStyle = '#5b431c'; x.beginPath(); x.ellipse(a + 8, t + 11, 3, 5, 0, 0, 7); x.fill(); } x.fillStyle = '#2b1b0c'; x.fillRect(l, t + 16, w, 3);
    every(l, w, 130, 280, a => { x.fillStyle = '#170d0b'; x.beginPath(); x.roundRect(a - 15, t + 32, 30, 40, [15, 15, 2, 2]); x.fill(); x.strokeStyle = '#a5813c'; x.lineWidth = 2.4; x.stroke(); if (Math.random() < 0.5) { x.fillStyle = '#b9ab90'; x.beginPath(); x.ellipse(a, t + 60, 8, 10, 0, 0, 7); x.fill(); x.fillStyle = '#7c5f2c'; x.fillRect(a - 5, t + 47, 10, 4); } else { for (const p of [-6, 1, 7]) { x.fillStyle = '#d8c9a5'; x.fillRect(a + p - 1.5, t + 58, 3, 13); x.fillStyle = '#ffd27a'; x.beginPath(); x.ellipse(a + p, t + 55, 1.6, 3.4, 0, 0, 7); x.fill(); } glow(x, a, t + 56, 52, 'rgba(255,170,60,.5)'); } });
    every(l, w, 30, 90, a => moss(x, a, t + H - 10, 14)); box(x, l, t + H - 7, w, 7, '#1a1210');
  },
  // งานวัด: ผ้าใบเต็นท์แดงขาว ชายหยัก ไฟราว โปสเตอร์ตัวตลก
  carnival(x, l, t, w) {
    for (let a = l, i = Math.round(l / 24); a < l + w; a += 24, i++) { const g = x.createLinearGradient(a, 0, a + 24, 0), c = i % 2 ? ['#5f0d17', '#8e1a26', '#5a0c16'] : ['#93846a', '#c2b192', '#8c7d63']; g.addColorStop(0, c[0]); g.addColorStop(0.45, c[1]); g.addColorStop(1, c[2]); x.fillStyle = g; x.fillRect(a, t, 24, H); }
    every(l, w, 110, 240, a => { x.fillStyle = '#0d0506'; x.beginPath(); const b = t + R(34, 56); x.moveTo(a, b); x.lineTo(a + 6, b + 12); x.lineTo(a + 3, b + 34); x.lineTo(a - 4, b + 14); x.fill(); });
    every(l, w, 170, 330, a => { x.save(); x.translate(a, t + 52); x.rotate(R(-0.08, 0.08)); box(x, -17, -22, 34, 44, '#b8a57e', '#2b1714', 2); x.fillStyle = '#d9cdb4'; x.beginPath(); x.arc(0, -4, 11, 0, 7); x.fill(); x.fillStyle = '#7c0f1c'; x.beginPath(); x.arc(-11, -9, 5, 0, 7); x.arc(11, -9, 5, 0, 7); x.fill(); x.fillStyle = '#120507'; x.beginPath(); x.arc(-4, -7, 2.4, 0, 7); x.arc(4, -7, 2.4, 0, 7); x.fill(); x.beginPath(); x.arc(0, -3, 8, 0.2, 2.9); x.fill(); x.fillStyle = '#e8dcc0'; for (let k = -2; k < 3; k++) x.fillRect(k * 2.8 - 1, 0, 1.8, 3); x.fillStyle = '#7c0f1c'; x.beginPath(); x.arc(0, -4, 2.6, 0, 7); x.fill(); x.font = '700 9px Mali'; x.textAlign = 'center'; x.fillText('SHOW', 0, 18); x.restore(); });
    for (let a = l, i = Math.round(l / 24); a < l + w; a += 24, i++) { x.fillStyle = i % 2 ? '#c2b192' : '#8e1a26'; x.beginPath(); x.moveTo(a, t); x.lineTo(a + 24, t); x.lineTo(a + 24, t + 14); x.arc(a + 12, t + 14, 12, 0, 3.15); x.fill(); x.strokeStyle = '#2b0a0e'; x.lineWidth = 1.3; x.stroke(); }
    x.strokeStyle = '#1a0d0c'; x.lineWidth = 1.5; for (let a = l; a < l + w; a += 96) { x.beginPath(); x.moveTo(a, t + 24); x.quadraticCurveTo(a + 48, t + 46, a + 96, t + 24); x.stroke(); for (let k = 0.12; k < 1; k += 0.19) { const p = a + 96 * k, q = t + 24 + 44 * k * (1 - k) + 4, on = Math.random() < 0.75, c = P(['255,190,90', '255,90,60', '120,220,150']); x.fillStyle = on ? `rgb(${c})` : '#3a3230'; x.beginPath(); x.arc(p, q, 3.2, 0, 7); x.fill(); if (on) glow(x, p, q, 22, `rgba(${c},.5)`); } }
    box(x, l, t + H - 9, w, 9, '#2b1a12');
  },
  // บึง: ไม้ผุแนวนอน ตะไคร่ เถาวัลย์ กะโหลกแขวน
  swamp(x, l, t, w) {
    box(x, l, t, w, H, '#0f0f0b'); for (let b = t + 6, i = 0; b < t + H - 6; b += 15, i++) for (let a = l - (i % 2) * 60; a < l + w; a += R(110, 170)) { const n = R(100, 168); box(x, a, b, n, 13, P(['#3f3a2a', '#4a4330', '#363224', '#504631'])); grain(x, a, b, n, 13, false, 3, 'rgba(10,8,4,.5)'); x.fillStyle = '#17150e'; x.fillRect(a + 4, b + 5, 2.5, 2.5); }
    every(l, w, 90, 170, a => { box(x, a - 6, t, 12, H, '#2e2719', '#14110a', 1.5); grain(x, a - 6, t, 12, H, true, 3); });
    every(l, w, 18, 60, a => { x.strokeStyle = P(['#3c4a24', '#2f3b1d', '#55642f']); x.lineWidth = R(1.5, 3.5); x.beginPath(); x.moveTo(a, t); x.bezierCurveTo(a + R(-8, 8), t + 15, a + R(-8, 8), t + 30, a + R(-6, 6), t + R(26, 78)); x.stroke(); });
    every(l, w, 200, 380, a => { x.strokeStyle = '#6b5b3a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a, t + 12); x.lineTo(a, t + 38); x.stroke(); x.fillStyle = '#c9b993'; x.strokeStyle = '#1a120a'; x.lineWidth = 2; x.beginPath(); x.ellipse(a, t + 47, 10, 10, 0, 0, 7); x.fill(); x.stroke(); box(x, a - 5, t + 54, 10, 7, '#c9b993', '#1a120a', 1.5); x.fillStyle = '#1a0a06'; x.beginPath(); x.arc(a - 4, t + 47, 2.8, 0, 7); x.arc(a + 4, t + 47, 2.8, 0, 7); x.fill(); });
    every(l, w, 26, 70, a => moss(x, a, t + H - 9, 16)); x.fillStyle = 'rgba(90,6,14,.55)'; x.fillRect(l, t + H - 14, w, 14);
  },
};
export function paintFace(place, x, l, t, w) { x.save(); x.beginPath(); x.rect(l, t, w, H); x.clip(); FACE[place](x, l, t, w); fall(x, l, t, w); x.restore(); }

// ---------- พื้น ----------
const baked = {};
const tex = (k, n, f) => baked[k] || (baked[k] = (() => { const c = make(n, n); f(c.getContext('2d'), n); return c; })());
const FLOOR = {
  plank: () => tex('plank', 480, (x, n) => { for (let r = 0; r < 12; r++) for (let k = 0, a = -((r * 173) % 160); a < n; k++, a += 160) { const c = P(['#5d4532', '#6a4e38', '#543d2c', '#73563f']); box(x, a, r * 40, 160, 40, c); grain(x, a, r * 40, 160, 40, false, 9, 'rgba(25,12,6,.32)'); x.fillStyle = '#1b100a'; x.fillRect(a, r * 40, 160, 2.4); x.fillRect(a, r * 40, 2.4, 40); for (const p of [8, 150]) for (const q of [9, 29]) x.fillRect(a + p, r * 40 + q, 3, 3); if (Math.random() < 0.1) { x.fillStyle = '#0d0705'; x.beginPath(); x.ellipse(a + 80, r * 40 + 22, 26, 8, 0.1, 0, 7); x.fill(); } } }),
  stone: () => tex('stone', 480, (x, n) => { box(x, 0, 0, n, n, '#241d1a'); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const a = c * 80 + 2, b = r * 80 + 2, v = I(18); box(x, a, b, 76, 76, `rgb(${98 + v},${88 + v},${78 + v})`); x.fillStyle = 'rgba(255,240,210,.07)'; x.fillRect(a, b, 76, 4); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(a, b + 72, 76, 4); for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(30,22,16,${R(0.05, 0.25)})`; x.beginPath(); x.ellipse(a + R(6, 70), b + R(6, 70), R(2, 13), R(2, 7), R(0, 3), 0, 7); x.fill(); } if (Math.random() < 0.5) { x.strokeStyle = '#2b211c'; x.lineWidth = 2; x.beginPath(); let p = a + R(0, 76), q = b; x.moveTo(p, q); while (q < b + 74) x.lineTo(p = Math.max(a, Math.min(a + 76, p + R(-13, 13))), q += R(8, 18)); x.stroke(); } } }),
  ring: () => tex('ring', 480, (x, n) => { box(x, 0, 0, n, n, '#6a5a45'); for (let r = -1; r < 9; r++) for (let c = -1; c < 9; c++) { x.fillStyle = (r + c) % 2 ? '#7a1722' : '#a89878'; x.beginPath(); x.moveTo(c * 60 + 30, r * 60); x.lineTo(c * 60 + 60, r * 60 + 30); x.lineTo(c * 60 + 30, r * 60 + 60); x.lineTo(c * 60, r * 60 + 30); x.fill(); x.fillStyle = (r + c) % 2 ? '#a89878' : '#7a1722'; } for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(35,20,14,${R(0.05, 0.3)})`; x.beginPath(); x.ellipse(R(0, n), R(0, n), R(1, 22), R(1, 8), R(0, 3), 0, 7); x.fill(); } }),
};
export const floorOf = (img, k) => FLOOR[k] ? FLOOR[k]() : img[k];

// ---------- ประตู ----------
const KINDC = { door: null, boss: '#8c1022', vault: '#b98f2c', exit: '#2f7d4a' };
export function makeDoor(place, kind) {
  const n = 320, c = make(n, n), x = c.getContext('2d'), f = 24, t = 21, col = KINDC[kind], half = n / 2;
  if (place === 'carnival') {
    for (let i = 0; i < 14; i++) { const w = (n - f * 2) / 14, a = f + i * w, k = kind === 'door' ? (i % 2 ? ['#5f0d17', '#96202c'] : ['#8c7d63', '#c2b192']) : kind === 'boss' ? (i % 2 ? ['#1c0508', '#3a0a10'] : ['#5f0d17', '#a01a28']) : kind === 'vault' ? (i % 2 ? ['#5b430f', '#b98f2c'] : ['#5f0d17', '#96202c']) : (i % 2 ? ['#174327', '#2f7d4a'] : ['#8c7d63', '#c2b192']); const g = x.createLinearGradient(a, 0, a + w, 0); g.addColorStop(0, k[0]); g.addColorStop(0.5, k[1]); g.addColorStop(1, k[0]); x.fillStyle = g; x.fillRect(a, t, w + 1, n - t); }
    x.strokeStyle = '#c9a13f'; x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(half + s * 6, 200); x.quadraticCurveTo(half + s * 60, 220, half + s * 130, 190); x.stroke(); }
  } else {
    const C = { village: ['#5b4130', '#6f513a', '#4a3527'], graveyard: ['#5a1a1a', '#6b2220', '#4a1414'], swamp: ['#3f3a2a', '#504631', '#363224'] }[place], w = place === 'graveyard' ? 68 : 34;
    for (let a = f; a < n - f; a += w) { box(x, a, t, w, n - t, P(C), '#140b07', 3); grain(x, a, t, w, n - t, true, 6, 'rgba(12,5,3,.45)'); }
    if (place === 'graveyard') for (const s of [0, 1]) { const a = f + 12 + s * (half - f), u = half - f - 24; x.strokeStyle = '#a5813c'; x.lineWidth = 5; x.strokeRect(a, t + 16, u, n - t - 40); for (let r = 0; r < 3; r++) { const q = t + 66 + r * 84, p = a + u / 2; x.lineWidth = 4; for (let k = 0; k < 8; k++) { x.save(); x.translate(p, q); x.rotate(k * 0.785); x.beginPath(); x.ellipse(0, -17, 6, 14, 0, 0, 7); x.stroke(); x.restore(); } x.fillStyle = '#c9a13f'; x.beginPath(); x.arc(p, q, 6, 0, 7); x.fill(); } }
    else for (const q of [70, 236]) { box(x, f, q, n - f * 2, 26, place === 'swamp' ? '#2b2618' : '#3a271b', '#140b07', 3); x.fillStyle = '#8b7a63'; for (let a = f + 14; a < n - f; a += 34) { x.beginPath(); x.arc(a, q + 13, 4, 0, 7); x.fill(); } }
    if (col) { x.globalAlpha = 0.5; x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(f, t, n - f * 2, n - t); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  }
  // วงกบ มือจับ สัญลักษณ์ และเลือด
  const fr = { village: '#3a271b', graveyard: '#8a6a30', carnival: '#4a3020', swamp: '#2b2618' }[place]; box(x, 0, 0, f, n, fr, '#120a07', 4); box(x, n - f, 0, f, n, fr, '#120a07', 4); box(x, 0, 0, n, t, fr, '#120a07', 4);
  x.strokeStyle = '#0a0504'; x.lineWidth = 5; x.beginPath(); x.moveTo(half, t); x.lineTo(half, n); x.stroke();
  if (place !== 'carnival') for (const s of [-1, 1]) { x.strokeStyle = '#120a07'; x.lineWidth = 11; x.beginPath(); x.arc(half + s * 26, 176, 13, 0, 7); x.stroke(); x.strokeStyle = '#b3a07a'; x.lineWidth = 6; x.stroke(); }
  if (kind === 'boss') { x.fillStyle = '#d8c9ab'; x.strokeStyle = '#120507'; x.lineWidth = 6; x.beginPath(); x.arc(half, 100, 34, 0, 7); x.fill(); x.stroke(); box(x, half - 20, 124, 40, 22, '#d8c9ab', '#120507', 5); x.fillStyle = '#120507'; x.beginPath(); x.arc(half - 13, 102, 10, 0, 7); x.arc(half + 13, 102, 10, 0, 7); x.fill(); for (const a of [-10, 0, 10]) x.fillRect(half + a - 1.5, 126, 3, 18); }
  for (let i = 0; i < (kind === 'boss' ? 9 : 5); i++) { x.fillStyle = P(['#5a0210', '#74061a']); const a = R(f, n - f), b = R(40, 230), r = R(8, 24); x.globalAlpha = 0.85; x.beginPath(); x.ellipse(a, b, r, r * 0.8, 0, 0, 7); x.fill(); for (let k = 0; k < 3; k++) x.fillRect(a + R(-r, r) * 0.7, b, R(3, 6), R(24, 90)); x.globalAlpha = 1; }
  return c;
}
// ป้ายห้องและสีสันของแต่ละที่
export const LOOK = {
  hospital: { ridge: ['#1a2226', '#46555a'], sign: { ward: ['ห้องผู้ป่วย', 'WARD'], surgery: ['ห้องผ่าตัด', 'SURGERY'], storage: ['ห้องเก็บยา', 'PHARMACY'], lounge: ['ห้องพักญาติ', 'WAITING'] }, plate: '#22686b',
    tone: { corridor: '#a39c94', ward: '#9ba394', surgery: '#93a2a4', storage: '#aa9d83', lounge: '#ab9a88', vault: '#b8a878', boss: '#b07a78', start: '#b4b4aa', door: '#8f9a93' }, floor: {}, light: '150,220,200', body: ['enemy_nurse', 'enemy_crawler'], hang: 0.35 },
  village: { ridge: ['#1c120c', '#5b4130'], sign: { yard: ['ลานบ้าน', 'YARD'], house: ['บ้านผู้ใหญ่', 'HEADMAN'], kitchen: ['ครัว', 'KITCHEN'], market: ['ตลาดร้าง', 'MARKET'] }, plate: '#6b4a1e', mix: 'swamp_tile',
    tone: { corridor: '#a8977c', yard: '#9c9a78', house: '#b89c80', kitchen: '#a88c74', market: '#ab9778', vault: '#b8a068', boss: '#b0786a', start: '#aaa284', door: '#93806a' }, floor: { house: 'plank', kitchen: 'plank', vault: 'plank' }, light: '255,170,80', body: ['enemy_pob', 'enemy_ghost'], hang: 0.3 },
  graveyard: { ridge: ['#170f0d', '#6e4a34'], sign: { graves: ['ป่าช้า', 'GRAVES'], sala: ['ศาลาสวด', 'PRAYER HALL'], crypt: ['โกดังศพ', 'CRYPT'], pagoda: ['ลานเจดีย์', 'PAGODA'] }, plate: '#6d4b16', mix: 'swamp_tile',
    tone: { corridor: '#9a93a0', graves: '#9c96a4', sala: '#b0a294', crypt: '#8f8a98', pagoda: '#a39a98', vault: '#b8a474', boss: '#a8707a', start: '#a8a2a6', door: '#8f8890' }, floor: { sala: 'plank', crypt: 'stone', pagoda: 'stone', boss: 'stone', vault: 'stone' }, light: '255,160,80', body: ['enemy_pob', 'enemy_dancer'], hang: 0.35 },
  carnival: { ridge: ['#1d0a0c', '#7c2630'], sign: { games: ['ซุ้มเกม', 'GAMES'], tent: ['เต็นท์ใหญ่', 'BIG TOP'], ride: ['เครื่องเล่น', 'RIDES'], candy: ['ของกิน', 'SNACKS'] }, plate: '#8e1a26',
    tone: { corridor: '#a08a80', games: '#a8948a', tent: '#b09a90', ride: '#a3908a', candy: '#ac968c', vault: '#b8a068', boss: '#b88080', start: '#b0a094', door: '#94807a' }, floor: { tent: 'ring', boss: 'ring', vault: 'plank' }, light: '255,120,90', body: ['enemy_clown', 'enemy_doll'], hang: 0.4 },
  swamp: { ridge: ['#0f0f0b', '#46442c'], sign: { pool: ['บึงบัว', 'LOTUS POOL'], hut: ['กระท่อมหมอผี', 'WITCH HUT'], shrine: ['ศาลเพียงตา', 'SHRINE'], grove: ['ป่าโกงกาง', 'MANGROVE'] }, plate: '#4a5a2c',
    tone: { corridor: '#a39a90', pool: '#9c968c', hut: '#a08a70', shrine: '#a89c84', grove: '#94988a', vault: '#b0a070', boss: '#a8747a', start: '#a8a294', door: '#8a8474' }, floor: { hut: 'plank', vault: 'plank' }, wet: { pool: 2, grove: 1, boss: 1, corridor: 1 }, light: '255,90,90', body: ['enemy_prai', 'enemy_pob'], hang: 0.3 },
};
export const COMMON_SIGN = { vault: ['ห้องนิรภัย', 'VAULT'], boss: ['ห้ามเข้า', 'KEEP OUT'], start: ['ทางเข้า', 'ENTRANCE'] };

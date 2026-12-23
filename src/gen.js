// สุ่มผังด่าน: ห้องเรียงตามตารางที่กว้างไม่เท่ากัน ต่อด้วยประตู แล้ววางของ ผี กุญแจ ทางออก
import { MAP, PLACES, crowd } from './config.js';
import { L, T, KINDS, field, roomy } from './world.js';
import { LOOK } from './theme.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const WALL = 3; // ผนังแนวนอนหนา 3 ช่อง: สันบน 1 หน้าผนัง 2
const SHAPE = { 1: { rows: 'rcb', merge: [0, 0] }, 2: { rows: 'rcrb', merge: [1, 2] }, 3: { rows: 'rcrrb', merge: [2, 3] } };

export function build(place, floor) {
  for (let n = 1; n <= 200; n++) if (attempt(PLACES[place], place, floor)) return n;
  throw new Error('สร้างผังไม่สำเร็จ');
}
function attempt(P, place, floor) {
  const S = SHAPE[floor], cols = 4, W = Array.from({ length: cols }, () => ri(11, 14)), rows = [...S.rows], H = rows.map(k => (k === 'c' ? 5 : k === 'b' ? (floor === 3 ? 13 : 11) : ri(8, 9)));
  const X = [2], Y = [1]; W.forEach((w, i) => X.push(X[i] + w + 1)); H.forEach((h, i) => Y.push(Y[i] + WALL + h));
  const w = X[cols] + 3, h = Y[rows.length] + 3, rooms = [];
  Object.assign(L, { w, h, solid: new Uint8Array(w * h).fill(1), nav: new Uint8Array(w * h), room: new Int16Array(w * h).fill(-1), seen: new Uint8Array(w * h), seenV: 0, rooms, doors: [], props: [], solids: [], chests: [], view: [], flow: null, flowAt: -1, foes: [], traps: [], items: [], exit: null, fuse: null, place, floor, pools: [], track: null });
  MAP.w = w * T; MAP.h = h * T;
  const add = (c, span, r, type) => { const m = { id: rooms.length, x0: X[c] + 1, x1: X[c + span] - 1, y0: Y[r] + WALL, y1: Y[r] + WALL + H[r] - 1, type, row: r, links: [], used: [], keep: [] }; rooms.push(m); return m; };
  let merges = ri(...S.merge), corridor, boss;
  rows.forEach((k, r) => {
    if (k === 'c') { corridor = add(0, cols, r, 'corridor'); return; }
    let c = 0; const at = k === 'b' ? ri(0, 2) : -1, last = ri(0, 2);
    while (c < cols) {
      let span = 1, type = '';
      if (c === at) { span = 2; type = 'boss'; } else if (merges > 0 && c < cols - 1 && c + 1 !== at && (c === last || R() < 0.25)) { span = 2; merges--; }
      const m = add(c, span, r, type); if (type) boss = m; c += span;
    }
  });
  for (const m of rooms) {
    for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) { L.solid[y * w + x] = 0; L.room[y * w + x] = m.id; }
    Object.assign(m, { l: m.x0 * T, t: m.y0 * T, r: (m.x1 + 1) * T, b: (m.y1 + 1) * T }); m.cx = (m.l + m.r) / 2; m.cy = (m.t + m.b) / 2;
  }
  // คู่ห้องที่ติดกัน
  const edges = [];
  for (const a of rooms) for (const b of rooms) {
    if (a.x1 + 2 === b.x0 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) >= 4) edges.push([a, b, 1]);
    if (a.y1 + WALL + 1 === b.y0 && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) >= 4) edges.push([a, b, 0]);
  }
  const join = skip => { // เชื่อมทุกห้อง (ยกเว้น skip) ให้ถึงกันหมด คืนเส้นที่ใช้
    const set = new Map(rooms.map(m => [m, m])), root = m => { while (set.get(m) !== m) m = set.get(m); return m; }, used = [];
    for (const e of mix(edges)) { if (skip.has(e[0]) || skip.has(e[1])) continue; const a = root(e[0]), b = root(e[1]); if (a !== b) { set.set(a, b); used.push(e); } }
    return used.length === rooms.length - skip.size - 1 ? used : null;
  };
  const skip = new Set(boss ? [boss] : []);
  let vault = null, tree = null;
  for (const m of mix(rooms.filter(m => !m.type && m.x1 - m.x0 < 16))) { const t = join(new Set([...skip, m])); if (t) { vault = m; tree = t; break; } }
  if (!vault) return false;
  vault.type = 'vault'; skip.add(vault);
  for (const e of edges) if (!tree.includes(e) && !skip.has(e[0]) && !skip.has(e[1]) && R() < 0.3) tree.push(e);
  const door = ([a, b, vert], kind) => {
    const d = vert ? { c: a.x1 + 1, r: ri(Math.max(a.y0, b.y0) + 1, Math.min(a.y1, b.y1) - 2), w: 1, h: 2 } : { c: ri(Math.max(a.x0, b.x0) + 1, Math.min(a.x1, b.x1) - 2), r: a.y1 + 1, w: 2, h: WALL };
    Object.assign(d, { vert: !!vert, kind, o: 0, open: false, a: a.id, b: b.id, l: d.c * T, t: d.r * T, R: (d.c + d.w) * T, B: (d.r + d.h) * T }); d.x = (d.l + d.R) / 2; d.y = (d.t + d.B) / 2;
    for (let y = d.r; y < d.r + d.h; y++) for (let x = d.c; x < d.c + d.w; x++) L.solid[y * w + x] = kind === 'door' ? 2 : 3;
    a.links.push(b); b.links.push(a); L.doors.push(d);
    if (vert) { a.keep.push([d.l - 50, d.y + 10, 66]); b.keep.push([d.R + 50, d.y + 10, 66]); } else { a.keep.push([d.x, d.t - 45, 74]); b.keep.push([d.x, d.B + 50, 74]); }
  };
  tree.forEach(e => door(e, 'door'));
  for (const m of [vault, boss]) if (m) { const e = mix(edges.filter(e => (e[0] === m || e[1] === m) && !(skip.has(e[0]) && skip.has(e[1])))); if (!e.length) return false; door((m === boss && e.find(x => !x[2])) || e[0], m === boss ? 'boss' : 'vault'); }
  // จุดเริ่ม แล้วไล่ระยะห้อง
  const normal = rooms.filter(m => !skip.has(m)), start = pick(normal.filter(m => m !== corridor && m.x1 - m.x0 < 16)); if (!start) return false;
  start.type = 'start'; for (const m of rooms) m.d = 99; start.d = 0;
  for (const q = [start]; q.length;) { const a = q.shift(); for (const b of a.links) if (b.d > a.d + 1) { b.d = a.d + 1; if (!skip.has(b)) q.push(b); } }
  const far = normal.filter(m => m !== start && m !== corridor).sort((a, b) => b.d - a.d || R() - 0.5), out = boss || far[0];
  const kinds = mix(P.rooms); for (const m of rooms) { if (!m.type) m.type = kinds[m.id % kinds.length]; m.lit = m.type === 'start' ? 1 : R() < 0.55 ? 1 : R() < 0.5 ? 2 : 0; }
  // ทางออกอยู่บนผนังด้านบนของห้องไกลสุด (หรือห้องบอส)
  const wallSpot = (m, n) => { // ผนังด้านบนกว้าง n ช่องที่ไม่มีประตู
    const ok = []; for (let x = m.x0 + 1; x + n <= m.x1; x++) { let free = true; for (let k = -1; k <= n; k++) if (L.solid[(m.y0 - 1) * w + x + k] !== 1) free = false; if (free && !m.used.some(u => x < u[0] + u[1] + 1 && u[0] < x + n + 1)) ok.push(x); }
    if (!ok.length) return null; const x = pick(ok); m.used.push([x, n]); return { x: (x + n / 2) * T, y: m.y0 * T, room: m.id };
  };
  if (!(L.exit = wallSpot(out, 2))) return false;
  L.exit.open = false; out.keep.push([L.exit.x, L.exit.y + 45, 74]);
  L.need = { key: floor !== 2, fuse: floor > 1 }; const hall = boss.links[0]; // ตู้ไฟอยู่ห้องหน้าประตูบอส
  if (L.need.fuse) { if (!(L.fuse = wallSpot(hall, 1))) return false; L.fuse.n = 0; hall.keep.push([L.fuse.x, L.fuse.y + 40, 58]); }
  const sx = start.cx + ri(-60, 60), sy = start.cy + 20; L.start = { x: sx, y: sy }; start.keep.push([sx, sy, 70]);

  const clear = (m, x, y, r) => x - r >= m.l && x + r <= m.r && y - r >= m.t && y + r <= m.b && !m.keep.some(k => Math.hypot(k[0] - x, k[1] - y) < k[2] + r) && !L.solids.some(s => Math.hypot(s.x - x, s.y - y) < s.r + r + 6);
  const put = (m, kind, zone, tries = 16, room = 0) => { // room = ช่องว่างขั้นต่ำถึงของชิ้นอื่น ให้เดินลอดได้สบาย
    const K = KINDS[place][kind], up = Math.max(...K.solids.map(s => s[2] - s[1])), dn = Math.max(...K.solids.map(s => s[1] + s[2])), side = Math.max(...K.solids.map(s => Math.abs(s[0]) + s[2]));
    for (let i = 0; i < tries; i++) {
      const edge = zone === 'mid' && room ? 52 : 6, x = m.l + side + edge + R() * Math.max(0, m.r - m.l - (side + edge) * 2), y = zone === 'top' ? m.t + up + 3 : zone === 'bot' ? m.b - dn - 6 : m.t + up + 70 + R() * Math.max(0, m.b - m.t - up - dn - 150);
      const wide = K.h > 145 ? Math.max(side, K.h * 0.48) + 34 : 0; // ของสูงห้ามบังประตูบนผนัง
      if (wide && y - K.h < m.t && (L.doors.some(d => d.B <= m.t + 4 && d.B > m.t - 60 && x + wide > d.l && x - wide < d.R) || (L.exit?.room === m.id && Math.abs(L.exit.x - x) < wide + 40))) continue;
      const q = K.solids.map(([a, b, r]) => ({ x: x + a, y: y + b, r }));
      if (!q.every(s => clear(m, s.x, s.y, s.r)) || (room && q.some(s => L.solids.some(o => Math.hypot(o.x - s.x, o.y - s.y) < o.r + s.r + room)))) continue;
      const gap = L.props.some(o => !o.flat && o.room === m.id && Math.abs(o.x - x) < 96 && Math.abs(o.y - y) < 70); if (gap) continue;
      const o = { kind, x, y, room: m.id, lit: true, sprite: `${place}_${kind}`, ...K }; L.props.push(o); L.solids.push(...q); q.forEach(s => { s.of = o; }); return o;
    }
    return null;
  };
  const spot = (m, r, tries = 60, pad = 0) => { for (let i = 0; i < tries; i++) { const x = m.l + r + pad + R() * (m.r - m.l - 2 * (r + pad)), y = m.t + r + pad + R() * (m.b - m.t - 2 * (r + pad)); if (clear(m, x, y, r)) return { x, y, room: m.id }; } return null; };
  // รางรถไฟผีกลางทางเดิน และบ่อน้ำของบึง
  if (place === 'carnival') { L.track = { y: corridor.cy + 6, room: corridor.id }; for (let x = corridor.l; x < corridor.r; x += 56) corridor.keep.push([x, L.track.y, 26]); }
  for (const m of rooms) for (let i = 0, n = LOOK[place].wet?.[m.type] || 0; i < n; i++) {
    const rx = 90 + R() * 90, ry = 48 + R() * 34, x = m.l + rx + 24 + R() * Math.max(0, m.r - m.l - rx * 2 - 48), y = m.t + ry + 40 + R() * Math.max(0, m.b - m.t - ry * 2 - 70);
    if (L.pools.some(p => Math.hypot((p.x - x) / (p.rx + rx), (p.y - y) / (p.ry + ry)) < 0.9)) continue; L.pools.push({ x, y, rx, ry, room: m.id });
    for (let k = 0; k < 1; k++) L.props.push({ kind: 'lotus', x: x + (R() - 0.5) * rx * 1.1, y: y + 26 + (R() - 0.5) * ry * 0.7, room: m.id, lit: true, sprite: 'swamp_lotus', ...KINDS.swamp.lotus });
  }
  // กล่อง: วางก่อนของตกแต่ง จะได้มีที่เสมอ
  const chest = (m, kind) => {
    let o = null;
    if (kind === 'box' && P.search && R() < 0.4 && (o = put(m, P.search, 'top'))) { const c = { kind, look: 'prop', x: o.x, y: o.y, room: m.id, prop: o }; L.chests.push(c); return c; }
    for (let i = 0; i < 50 && !o; i++) { const x = m.l + 40 + R() * (m.r - m.l - 80), y = R() < 0.7 ? m.t + 34 : m.t + 34 + R() * (m.b - m.t - 70); if (clear(m, x, y, 27)) o = { x, y }; }
    if (!o) return null;
    const c = { kind, look: kind, x: o.x, y: o.y + 14, room: m.id }; L.chests.push(c); L.solids.push({ x: o.x, y: o.y, r: 24, of: c }); return c;
  };
  const F = crowd(P.floors[floor - 1], place), main = far.filter(m => m !== out), risk = main.find(m => m.links.length === 1) || main[main.length - 1];
  const boxRooms = mix([...far, corridor]); if (!boxRooms.length || main.length < 3) return false;
  for (let i = 0; i < F.gun; i++) if (!chest(i ? pick(main) : [...main].sort((a, b) => a.d - b.d)[0], 'gun')) return false;
  if (!chest(vault, 'rare')) return false;
  if (F.rare > 1) { risk.risk = true; if (!chest(risk, 'rare')) return false; }
  if (!chest(start, floor === 1 ? 'gun' : 'box')) return false; // ด่านแรกยังไม่มีสกิล ให้กล่องอาวุธใกล้ตัว
  for (let i = 1; i < F.box; i++) if (!chest(boxRooms[i % boxRooms.length], 'box')) return false;
  chest(vault, 'box'); if (boss) chest(rooms.find(m => m.links.includes(boss)) || start, 'box');
  // ของสำคัญ: กุญแจทางออก / ฟิวส์ / กุญแจบอส และกุญแจห้องล็อก
  const goal = floor === 1 ? ['boss'] : floor === 2 ? ['fuse', 'fuse'] : ['boss', 'fuse', 'fuse'], homes = main.slice(0, Math.max(3, Math.ceil(main.length * 0.7)));
  const where = [risk, ...mix(homes.filter(m => m !== risk))];
  const holders = [];
  goal.forEach((k, i) => holders.push([k, where[i % where.length]])); holders.push(['vault', pick(where.slice(goal.length)) || where[where.length - 1]]);
  for (const [k, m] of holders) { const s = spot(m, 26, 80, 30); if (!s) return false; m.keep.push([s.x, s.y, 44]); L.items.push({ kind: 'key', key: k, x: s.x, y: s.y, room: m.id }); m.goal = true; }
  // ของตกแต่งตามชนิดห้อง
  // กลางห้องโล่งไว้เดินและหลบ: ของส่วนใหญ่ชิดผนังบน กลางห้องไม่เกิน 1 ชิ้น (ห้องใหญ่ 2) ทางเดินไม่มีของกลางทาง
  for (const m of rooms) {
    const wide = m.x1 - m.x0 > 16 && m.type !== 'boss' && m.type !== 'corridor', hall = m.type === 'corridor'; let mid = hall ? 0 : wide ? 2 : 1, tops = hall ? 5 : 9;
    for (const [kind, zone, n] of mix(P.furnish[m.type] || [])) {
      const lamp = KINDS[place][kind].light, at = hall && zone === 'mid' && lamp ? 'top' : zone, k = at === 'top' ? Math.ceil(n * (wide ? 1.3 : 0.8)) : at === 'bot' ? Math.floor(n * 0.5 + (lamp ? 0.5 : R() * 0.9)) : n;
      for (let i = 0; i < k; i++) { if (at === 'mid' && mid < 1) break; if (at === 'top' && tops < 1) break; if (put(m, kind, at, 16, 46)) { if (at === 'mid') mid--; if (at === 'top') tops--; } }
    }
  }
  // ช่องที่ของขวางอยู่ ผีเดินอ้อม
  paveNav();
  // ผี: ประจำห้องกับดักซุ่ม
  const pool = F.foes, draw = () => { let t = R() * pool.reduce((a, f) => a + f[1], 0); for (const f of pool) if ((t -= f[1]) <= 0) return f[0]; return pool[0][0]; };
  const homesF = normal.filter(m => m !== start && !(m === out && !boss && floor === 1 && R() < 0.3)), count = new Map(homesF.map(m => [m, 0])); let left = F.count, big = 0;
  const post = (m, type) => { const s = spot(m, 30, 60, 4); if (!s) return false; L.foes.push({ type, x: s.x, y: s.y, room: m.id }); count.set(m, (count.get(m) || 0) + 1); left--; return true; };
  for (const m of homesF.filter(m => m.goal || m.risk)) post(m, draw());
  for (let g = 0; left > 0 && g < 300; g++) {
    const m = pick(homesF); if (count.get(m) >= (m.risk ? 7 : m.goal || m === corridor ? 6 : 5)) continue;
    let type = draw(); if (type === 'pret' && (big > 1 || m === corridor)) type = pool[0][0]; if (post(m, type) && type === 'pret') big++;
  }
  if (left > 0) return false;
  mix(L.foes.filter(f => f.type !== 'pret')).slice(0, F.elite).forEach(f => { f.elite = true; });
  if (boss) L.foes.push({ type: P.boss[floor - 1], x: boss.cx, y: boss.cy + 40, room: boss.id, boss: true });
  const lairs = mix(L.chests.filter(c => c.kind !== 'gun' && rooms[c.room] !== start)).slice(0, F.trap);
  for (const c of lairs) { const o = mix(L.props.filter(o => !o.flat && o.room === c.room && o !== c.prop))[0]; L.traps.push({ type: pick(P.lurk), chest: c, prop: o || null, x: o ? o.x : c.x, y: (o ? o.y : c.y) + 34 }); }
  return check();
}
// ตรวจว่าเดินถึงของสำคัญทุกชิ้นโดยไม่ต้องผ่านประตูล็อก และเดินถึงทุกห้องเมื่อไขกุญแจแล้ว
export function check() {
  const s = L.start, near = (f, x, y, r = 2) => { const c = Math.floor(x / T), q = Math.floor(y / T); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const i = (q + a) * L.w + c + b; if (f[i] >= 0 && Math.hypot((c + b + 0.5) * T - x, (q + a + 0.5) * T - y) < 80) return true; } return false; };
  if (!roomy(s.x, s.y, 18)) return false;
  const a = field(s.x, s.y), b = field(s.x, s.y, true);
  for (const i of L.items) if (!near(a, i.x, i.y, 1)) return false;
  if (L.fuse && !near(a, L.fuse.x, L.fuse.y + 30)) return false;
  if (!near(b, L.exit.x, L.exit.y + 30)) return false;
  for (const c of L.chests) { if (!near(b, c.x, c.y + 10)) return false; if (L.rooms[c.room].type !== 'vault' && !near(a, c.x, c.y + 10)) return false; }
  for (const e of L.foes) if (!near(b, e.x, e.y, 1)) return false;
  for (const d of L.doors) for (let y = d.r; y < d.r + d.h; y++) for (let x = d.c; x < d.c + d.w; x++) if (b[y * L.w + x] < 0) return false;
  return true;
}
function paveNav() {
  const w = L.w;
  L.nav.fill(0); for (const s of L.solids) for (let y = Math.floor((s.y - s.r - 20) / T); y <= (s.y + s.r + 20) / T; y++) for (let x = Math.floor((s.x - s.r - 20) / T); x <= (s.x + s.r + 20) / T; x++) if (Math.hypot((x + 0.5) * T - s.x, (y + 0.5) * T - s.y) < s.r + 19) L.nav[y * w + x] = 1;
    // ช่องระหว่างของสองชิ้นที่แคบกว่าตัว ให้ถือว่าเดินไม่ได้
    L.solids.forEach((p, i) => { for (let j = i + 1; j < L.solids.length; j++) { const q = L.solids[j], d = Math.hypot(p.x - q.x, p.y - q.y), g = d - p.r - q.r; if (g > 0 && g < 38) { const k = (p.r + g / 2) / d; L.nav[Math.floor((p.y + (q.y - p.y) * k) / T) * w + Math.floor((p.x + (q.x - p.x) * k) / T)] = 1; } } });
}
// ลานของโหมดเวฟ: ห้องเปิดห้องเดียว ของกระจายห่าง ๆ กลางลานโล่ง
export function arena(place) {
  const W = 46, H = 32, w = W + 6, h = H + WALL + 4, x0 = 3, y0 = 1 + WALL;
  Object.assign(L, { w, h, solid: new Uint8Array(w * h).fill(1), nav: new Uint8Array(w * h), room: new Int16Array(w * h).fill(-1), seen: new Uint8Array(w * h), seenV: 0, rooms: [], doors: [], props: [], solids: [], chests: [], view: [], flow: null, flowAt: -1, foes: [], traps: [], items: [], fuse: null, need: {}, place, floor: 1, pools: [], track: null });
  MAP.w = w * T; MAP.h = h * T;
  const m = { id: 0, x0, x1: x0 + W - 1, y0, y1: y0 + H - 1, type: 'arena', row: 0, links: [], used: [], keep: [], lit: 1, l: x0 * T, t: y0 * T, r: (x0 + W) * T, b: (y0 + H) * T, d: 0 }; m.cx = (m.l + m.r) / 2; m.cy = (m.t + m.b) / 2; L.rooms.push(m);
  for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) { L.solid[y * w + x] = 0; L.room[y * w + x] = 0; }
  L.start = { x: m.cx, y: m.cy }; L.exit = { x: -9999, y: -9999, room: -1, open: false }; const mid = { x: m.cx, y: m.cy };
  if (place === 'carnival') L.track = { y: m.cy + 210, room: 0 };
  if (place === 'swamp') for (let i = 0; i < 40 && L.pools.length < 5; i++) { const rx = 120 + R() * 80, ry = 60 + R() * 36, x = m.l + rx + 40 + R() * (m.r - m.l - rx * 2 - 80), y = m.t + ry + 60 + R() * (m.b - m.t - ry * 2 - 100); if (Math.hypot(x - mid.x, y - mid.y) < 300 || L.pools.some(p => Math.hypot(p.x - x, p.y - y) < 420)) continue; L.pools.push({ x, y, rx, ry, room: 0 }); L.props.push({ kind: 'lotus', x, y: y + 22, room: 0, lit: true, sprite: 'swamp_lotus', ...KINDS.swamp.lotus }); }
  const kinds = Object.keys(KINDS[place]).filter(k => KINDS[place][k].solids.length), bag = [...kinds, ...kinds, ...kinds.filter(k => KINDS[place][k].light), ...kinds.filter(k => KINDS[place][k].h < 125)];
  for (const kind of mix(bag)) { const K = KINDS[place][kind];
    for (let i = 0; i < 60; i++) {
      const x = m.l + 130 + R() * (m.r - m.l - 260), y = m.t + 130 + R() * (m.b - m.t - 190), q = K.solids.map(([a, b, r]) => ({ x: x + a, y: y + b, r }));
      if (Math.hypot(x - mid.x, y - mid.y) < 270 || L.props.some(o => !o.flat && Math.hypot(o.x - x, (o.y - y) * 1.2) < 250) || L.pools.some(p => Math.hypot((p.x - x) / (p.rx + 90), (p.y - y) / (p.ry + 80)) < 1)) continue;
      if (L.track && q.some(s => Math.abs(s.y - L.track.y) < s.r + 70)) continue;
      const o = { kind, x, y, room: 0, lit: true, sprite: `${place}_${kind}`, ...K }; L.props.push(o); L.solids.push(...q); q.forEach(s => { s.of = o; }); break;
    } }
  paveNav();
}

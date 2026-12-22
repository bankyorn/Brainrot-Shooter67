import { MAP, MAPS } from './config.js';
import { G, clamp, rand, dist } from './state.js';

// ชนิดของ: h ความสูง, solids วงกันชน [dx, dy, r], light แสง [dx, dy, รัศมี, ความแรง]
const KIND = {
  house: { sprite: 'prop_house', h: 235, solids: [[-52, -46, 58], [48, -46, 58]], light: [40, -90, 190, 0.8] },
  tree: { sprite: 'prop_tree', h: 250, solids: [[0, -18, 34]] },
  fence: { sprite: 'prop_fence', h: 110, solids: [[-44, -14, 14], [-22, -24, 14], [0, -34, 14], [22, -44, 14], [44, -54, 14]] },
  jar: { sprite: 'prop_jar', h: 66, solids: [[0, -14, 24]] },
  chedi: { h: 320, solids: [[0, -64, 84]] },
  sala: { h: 270, solids: [[-66, -62, 50], [0, -56, 56], [62, -66, 50]], light: [0, -70, 130, 0.45] },
  grave: { h: 124, solids: [[-34, -46, 28], [18, -34, 30]] },
  coffin: { h: 110, solids: [[-34, -26, 24], [0, -36, 24], [32, -46, 22]], light: [0, -50, 90, 0.6] },
  candles: { h: 72, solids: [], light: [0, -30, 230, 0.95] },
  deadtree: { h: 250, solids: [[0, -18, 32]] },
  bed: { h: 132, solids: [[-28, -56, 24], [0, -42, 26], [28, -28, 24]] },
  curtain: { h: 160, solids: [[-42, -42, 12], [-21, -34, 12], [0, -26, 12], [21, -18, 12], [42, -10, 12]] },
  operating: { h: 170, solids: [[-28, -30, 28], [14, -38, 30]], light: [-10, -70, 190, 0.9] },
  wheelchair: { h: 92, solids: [[0, -20, 24]] },
  cabinet: { h: 160, solids: [[-14, -26, 26], [20, -34, 24]] },
  wall: { h: 215, solids: [[-68, -20, 18], [-42, -32, 18], [-14, -46, 18], [14, -60, 18], [42, -74, 18], [66, -86, 16]] },
  ferris: { h: 460, solids: [[-78, -46, 46], [0, -36, 46], [84, -70, 46]], light: [0, -250, 330, 0.75] },
  carousel: { h: 310, solids: [[-68, -62, 56], [0, -58, 64], [68, -62, 56]], light: [0, -130, 260, 0.8] },
  booth: { h: 215, solids: [[-40, -40, 40], [20, -54, 40], [58, -72, 30]], light: [20, -110, 170, 0.8] },
  tent: { h: 290, solids: [[-64, -72, 60], [0, -64, 66], [64, -72, 60]] },
  cotton: { h: 172, solids: [[-22, -28, 28], [20, -32, 28]], light: [-10, -90, 130, 0.7] },
  lights: { h: 240, solids: [[0, -8, 13]], light: [0, -150, 260, 0.75] },
  boat: { h: 100, solids: [[-54, -22, 22], [-18, -34, 24], [18, -46, 24], [52, -60, 20]], light: [-50, -34, 150, 0.8] },
  shrine: { h: 220, solids: [[0, -10, 18]], light: [0, -130, 190, 0.8] },
  mangrove: { h: 280, solids: [[-32, -30, 34], [32, -30, 34]] },
  stilt: { h: 280, solids: [[-46, -62, 48], [42, -66, 50]], light: [50, -120, 150, 0.6] },
  lotus: { h: 92, solids: [], flat: true },
};
// ผังแต่ละแมป: [ชนิด, x, y] โดย y คือแนวเท้าของวัตถุ จุดเกิดผู้เล่นอยู่ราว (1200, 960)
const LAYOUTS = {
  village: [['house', 480, 480], ['house', 1880, 430], ['house', 520, 1430], ['house', 1900, 1460], ['house', 1200, 330],
    ['tree', 800, 760], ['tree', 1640, 820], ['tree', 220, 940], ['tree', 2200, 980], ['tree', 1080, 1560], ['tree', 1500, 1300], ['tree', 180, 240], ['tree', 2230, 220], ['tree', 200, 1690], ['tree', 2240, 1700],
    ['fence', 860, 460], ['fence', 1560, 520], ['fence', 860, 1320], ['fence', 1690, 1130], ['fence', 330, 1160],
    ['jar', 690, 560], ['jar', 1720, 640], ['jar', 740, 1460], ['jar', 2110, 1370], ['jar', 1390, 700], ['jar', 1000, 1130], ['jar', 1980, 720]],
  graveyard: [['chedi', 1200, 470], ['chedi', 330, 1430], ['chedi', 2080, 1500], ['sala', 420, 520], ['sala', 1980, 560],
    ['grave', 760, 700], ['grave', 960, 780], ['grave', 1460, 760], ['grave', 1680, 860], ['grave', 700, 1180], ['grave', 920, 1300], ['grave', 1480, 1260], ['grave', 1700, 1340], ['grave', 1200, 1440], ['grave', 480, 960], ['grave', 1960, 1040], ['grave', 820, 1640], ['grave', 1560, 1660],
    ['coffin', 1130, 660], ['coffin', 620, 1500], ['coffin', 1820, 1240], ['coffin', 1540, 470], ['coffin', 230, 800],
    ['deadtree', 180, 330], ['deadtree', 2230, 330], ['deadtree', 760, 380], ['deadtree', 1080, 1130], ['deadtree', 2220, 1130], ['deadtree', 1330, 1720], ['deadtree', 160, 1740],
    ['candles', 1320, 960], ['candles', 1020, 560], ['candles', 560, 760], ['candles', 1820, 700], ['candles', 800, 1440], ['candles', 1560, 1120], ['candles', 1880, 1640], ['candles', 380, 1160], ['candles', 1300, 1560], ['candles', 2160, 860]],
  hospital: [['wall', 620, 520], ['wall', 760, 455], ['wall', 1720, 560], ['wall', 1860, 495], ['wall', 560, 1420], ['wall', 1640, 1480], ['wall', 1780, 1415], ['wall', 1060, 1640], ['wall', 1180, 340],
    ['bed', 340, 460], ['bed', 480, 760], ['bed', 960, 620], ['bed', 1480, 420], ['bed', 2060, 760], ['bed', 340, 1180], ['bed', 820, 1240], ['bed', 1500, 1260], ['bed', 2060, 1240], ['bed', 1380, 1600], ['bed', 800, 1640], ['bed', 2140, 340],
    ['curtain', 480, 500], ['curtain', 1080, 660], ['curtain', 1600, 440], ['curtain', 480, 1220], ['curtain', 1640, 1130], ['curtain', 2180, 1280], ['curtain', 720, 940],
    ['operating', 1240, 720], ['operating', 260, 1540], ['operating', 2100, 1600], ['operating', 1780, 860],
    ['cabinet', 180, 280], ['cabinet', 1000, 300], ['cabinet', 1960, 360], ['cabinet', 200, 900], ['cabinet', 2260, 1000], ['cabinet', 620, 1720], ['cabinet', 1620, 1740],
    ['wheelchair', 860, 860], ['wheelchair', 1440, 900], ['wheelchair', 1120, 1280], ['wheelchair', 1880, 1080], ['wheelchair', 560, 1050], ['wheelchair', 1320, 1420]],
  carnival: [['ferris', 420, 620], ['carousel', 1760, 620], ['tent', 1180, 470], ['tent', 480, 1520], ['tent', 2060, 1560],
    ['booth', 820, 560], ['booth', 2160, 700], ['booth', 900, 1420], ['booth', 1500, 1500], ['booth', 240, 1130], ['booth', 1480, 560],
    ['cotton', 700, 1200], ['cotton', 1720, 1180], ['cotton', 1240, 1700], ['cotton', 1960, 330], ['cotton', 640, 300],
    ['lights', 1000, 1080], ['lights', 1420, 1160], ['lights', 720, 680], ['lights', 1960, 1100], ['lights', 480, 1080], ['lights', 1180, 1340], ['lights', 1720, 1640], ['lights', 180, 1690], ['lights', 2240, 1240], ['lights', 1320, 640]],
  swamp: [['stilt', 420, 500], ['stilt', 1980, 560], ['stilt', 560, 1560], ['stilt', 1860, 1600],
    ['mangrove', 200, 860], ['mangrove', 860, 420], ['mangrove', 1540, 420], ['mangrove', 2220, 960], ['mangrove', 1020, 1640], ['mangrove', 220, 1720], ['mangrove', 2230, 260], ['mangrove', 1480, 1360], ['mangrove', 180, 280], ['mangrove', 820, 1160],
    ['shrine', 1200, 640], ['shrine', 340, 1240], ['shrine', 2060, 1240], ['shrine', 1320, 1720],
    ['boat', 640, 830], ['boat', 1700, 760], ['boat', 1180, 1420], ['boat', 2140, 1700], ['boat', 1200, 260],
    ['lotus', 520, 920], ['lotus', 700, 1000], ['lotus', 1640, 920], ['lotus', 1840, 860], ['lotus', 1080, 1330], ['lotus', 1280, 1290], ['lotus', 1010, 280], ['lotus', 2050, 1420]],
};
// บึงน้ำ [x, y, rx, ry] และแนวรางรถไฟ
export const WATER = [[610, 900, 260, 130], [1740, 850, 270, 125], [1180, 1330, 300, 110], [1130, 250, 330, 95], [2090, 1440, 200, 110], [330, 1380, 180, 90]];
export const TRACK = 830;
export let props = [], solids = [];
const PRE = { village: 'prop' };
export function setMap(key) {
  props = LAYOUTS[key].map(([kind, x, y]) => ({ kind, x, y, lit: true, sprite: `${PRE[key] || key}_${kind}`, ...KIND[kind] }));
  solids = props.flatMap(p => p.solids.map(([dx, dy, r]) => ({ x: p.x + dx, y: p.y + dy, r })));
}
export const mapSprites = key => [...new Set(LAYOUTS[key].map(([k]) => `${PRE[key] || key}_${k}`)), MAPS[key].tile, ...(key === 'swamp' ? ['swamp_water'] : [])];
export const inWater = (x, y) => G.map === 'swamp' && WATER.some(([a, b, rx, ry]) => ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 0.92);

export function collide(e, r) {
  for (const s of solids) {
    const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy), min = r + s.r;
    if (d >= min) continue;
    const nx = d ? dx / d : 1, ny = d ? dy / d : 0;
    e.x = s.x + nx * min; e.y = s.y + ny * min;
    e.bump = { x: -ny, y: nx }; // ทิศเลี้ยวอ้อมสิ่งกีดขวาง
  }
}
export function bound(e, r) { e.x = clamp(e.x, r + 20, MAP.w - r - 20); e.y = clamp(e.y, r + 50, MAP.h - r - 10); }
export const blocked = (x, y) => solids.some(s => (x - s.x) ** 2 + (y - s.y) ** 2 < (s.r * 0.85) ** 2);
export const outside = p => p.x < 0 || p.y < 0 || p.x > MAP.w || p.y > MAP.h;

export function spawnPoint(h) {
  const { x, y, w, h: vh } = G.cam;
  let best = null, bd = -1;
  for (let i = 0; i < 60; i++) {
    const p = { x: rand(50, MAP.w - 50), y: rand(90, MAP.h - 30) };
    if (blocked(p.x, p.y)) continue;
    const off = p.x < x - 70 || p.x > x + w + 70 || p.y < y - 20 || p.y > y + vh + h + 20;
    const d = dist(p, G.player);
    if (off && d < 1100) return p;
    if (d > bd) { bd = d; best = p; }
  }
  return best;
}
export function resizeCamera(w, h) {
  const c = G.cam;
  c.zoom = Math.sqrt((w * h) / (1200 * 700));
  c.zoom = Math.max(c.zoom, w / MAP.w, h / MAP.h);
  c.w = w / c.zoom; c.h = h / c.zoom;
}
export function follow(dt, snap) {
  const c = G.cam, p = G.player, k = snap ? 1 : 1 - Math.exp(-9 * dt);
  c.x += (clamp(p.x + Math.cos(p.angle) * 50 - c.w / 2, 0, MAP.w - c.w) - c.x) * k;
  c.y += (clamp(p.y - 40 + Math.sin(p.angle) * 40 - c.h / 2, 0, MAP.h - c.h) - c.y) * k;
}

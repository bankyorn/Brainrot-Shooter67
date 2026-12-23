import { initAudio } from './audio.js';
export const input = { mx: 0, my: 0, sx: innerWidth / 2, sy: innerHeight / 2, fire: false, touch: false, aim: null, auto: false, cast: null, drag: null, pressed: new Set() };
const keys = new Set();
const sticks = { move: null, aim: null, skill: null };
const R = 56;
let useId = null; // นิ้วที่กดปุ่มค้นอยู่
const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

export function press(action) { input.pressed.add(action); }
export function take(action) { return input.pressed.delete(action); }
export function releaseAll() {
  useId = null;
  keys.clear(); input.fire = false; input.auto = false; input.cast = null; input.drag = null; input.aim = null; input.pressed.clear();
  for (const s of ['move', 'aim', 'skill']) endStick(s);
}
function endStick(name) {
  sticks[name] = null;
  if (name === 'skill') { input.drag = null; document.getElementById('cancel').classList.remove('on', 'hot'); }
  document.getElementById('stick-' + name).classList.remove('on');
}
export function initInput(canvas) {
  const map = { Space: 'dash', KeyQ: 'skill0', KeyE: 'skill1', KeyF: 'skill2', KeyR: 'reload', KeyC: 'finish', KeyX: 'drop', KeyM: 'map', Escape: 'pause', KeyP: 'pause', Tab: 'grow',
    Digit1: 'w0', Digit2: 'w1', Digit3: 'w2', Digit4: 'w3', Digit5: 'w4', Digit6: 'w5', Digit7: 'w6', Digit8: 'w7' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    initAudio();
    keys.add(e.code);
    if (map[e.code] && !e.repeat) press(map[e.code]);
    if (e.code === 'Tab' && document.body.classList.contains('playing')) e.preventDefault();
    if ((e.code === 'Space' || e.code.startsWith('Arrow')) && e.target.tagName !== 'BUTTON') e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', releaseAll);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => press(e.deltaY > 0 ? 'next' : 'prev'), { passive: true });
  addEventListener('pointerdown', initAudio);
  // บนมือถือ เบราว์เซอร์บางตัวปลดล็อกเสียงตอนปล่อยนิ้วเท่านั้น
  addEventListener('pointerup', initAudio);
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') {
      setTouch(false); input.sx = e.clientX; input.sy = e.clientY;
      if (e.button === 0) input.fire = true;
      if (e.button === 2) press('skill2');
      return;
    }
    setTouch(true); e.preventDefault();
    const name = e.clientX < innerWidth / 2 ? 'move' : 'aim';
    if (sticks[name]) return;
    sticks[name] = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    const el = document.getElementById('stick-' + name);
    el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px';
    el.firstElementChild.style.transform = ''; el.classList.add('on');
  });
  // ปุ่มโจมตี: กดค้างยิงผีใกล้สุดเอง ลากเพื่อเล็งเอง
  document.getElementById('attack').addEventListener('pointerdown', e => {
    e.preventDefault(); setTouch(true);
    if (sticks.aim) return;
    const b = e.currentTarget.getBoundingClientRect();
    sticks.aim = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, auto: true };
    const el = document.getElementById('stick-aim'); el.style.left = b.x + b.width / 2 + 'px'; el.style.top = b.y + b.height / 2 + 'px'; el.firstElementChild.style.transform = ''; el.classList.add('on');
  });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { input.sx = e.clientX; input.sy = e.clientY; return; }
    for (const n of ['move', 'aim', 'skill']) {
      const s = sticks[n];
      if (s?.id !== e.pointerId) continue;
      let dx = e.clientX - s.x, dy = e.clientY - s.y;
      const l = Math.hypot(dx, dy), k = l > R ? R / l : 1;
      s.dx = dx * k / R; s.dy = dy * k / R;
      document.getElementById('stick-' + n).firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
      if (n === 'skill') aimSkill(s, e, l);
    }
  });
  // สกิล: แตะ = ใช้ทันที กดค้างแล้วลาก = เล็งจุด ปล่อยเพื่อยิง
  const cancel = document.getElementById('cancel');
  function aimSkill(s, e, l) {
    if (l > 14) s.moved = true;
    if (!s.moved) return;
    const b = cancel.getBoundingClientRect(), hot = Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2) < 44;
    cancel.classList.add('on'); cancel.classList.toggle('hot', hot);
    input.drag = { i: s.i, a: Math.atan2(s.dy, s.dx), k: Math.min(1, l / 80), hot };
  }
  document.querySelectorAll('[data-act^="press:skill"]').forEach((b, i) => b.addEventListener('pointerdown', e => {
    e.preventDefault(); if (e.pointerType === 'mouse') { press('skill' + i); return; }
    setTouch(true); if (b.classList.contains('locked')) { press('skill' + i); return; }
    if (sticks.skill) return;
    const r = b.getBoundingClientRect(), el = document.getElementById('stick-skill');
    sticks.skill = { id: e.pointerId, i, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    el.style.left = r.x + r.width / 2 + 'px'; el.style.top = r.y + r.height / 2 + 'px'; el.firstElementChild.style.transform = ''; el.classList.add('on');
  }));
  const use = document.getElementById('use'); use.addEventListener('pointerdown', e => { e.preventDefault(); setTouch(e.pointerType !== 'mouse'); useId = e.pointerId; });
  const up = e => {
    if (useId === e.pointerId) useId = null;
    if (e.pointerType === 'mouse') { if (e.button === 0) input.fire = false; return; }
    if (sticks.skill?.id === e.pointerId) {
      const s = sticks.skill, d = input.drag;
      if (e.type === 'pointerup' && !d?.hot) { input.cast = d && { i: s.i, a: d.a, k: d.k }; press('skill' + s.i); }
      endStick('skill');
    }
    for (const n of ['move', 'aim']) if (sticks[n]?.id === e.pointerId) endStick(n);
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
export function setTouch(on) {
  if (on !== input.touch) { input.touch = on; document.body.classList.toggle('touch', on); }
}
export function readInput() {
  input.use = keys.has('KeyG') || useId !== null;
  const d = (...c) => c.some(k => keys.has(k)) ? 1 : 0;
  let x = d(MOVE[3], MOVE[7]) - d(MOVE[1], MOVE[6]), y = d(MOVE[2], MOVE[5]) - d(MOVE[0], MOVE[4]);
  if (sticks.move) { x = sticks.move.dx; y = sticks.move.dy; }
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  input.mx = l < 0.12 ? 0 : x; input.my = l < 0.12 ? 0 : y;
  if (input.touch) {
    const a = sticks.aim, on = a && Math.hypot(a.dx, a.dy) > 0.25;
    input.aim = on ? Math.atan2(a.dy, a.dx) : null; input.auto = !!a?.auto && !on; input.fire = !!on || input.auto;
  }
}

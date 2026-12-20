// SENJA RUNWAY AGUNG — kendali keyboard + mouse.
// W/S throttle, panah pitch/roll, A/D yaw, G gear, F flaps, L lampu,
// 1/2 pilihan DECISION, C codex, M ledger, Enter sortie berikut,
// klik panel DECISION / refit, seret mouse untuk pitch+roll.

export function createInput() {
  return {
    keys: new Set(),
    mouseSteerX: 0,
    mouseSteerY: 0,
    dragging: false,
    clickQueue: [],
  };
}

export function attachInput(canvas, input, onAction) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    input.keys.add(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    onAction('key', key);
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 1280,
      y: (event.clientY - rect.top) / rect.height * 720,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = toGameCoords(event);
    input.dragging = true;
    input.dragStart = point;
    input.clickQueue.push(point);
    onAction('click', point);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging || !input.dragStart) return;
    const point = toGameCoords(event);
    input.mouseSteerX = clampUnit((point.x - input.dragStart.x) / 180);
    input.mouseSteerY = clampUnit((point.y - input.dragStart.y) / 180);
  });
  window.addEventListener('pointerup', () => {
    input.dragging = false;
    input.mouseSteerX = 0;
    input.mouseSteerY = 0;
  });
}

export function clampUnit(v) {
  return Math.max(-1, Math.min(1, v));
}

// Menerjemahkan tombol tertahan menjadi input model terbang.
export function readFlightInput(input) {
  const k = input.keys;
  let throttleDelta = 0;
  if (k.has('w') || k.has('shift')) throttleDelta += 1;
  if (k.has('s') || k.has('control')) throttleDelta -= 1;
  let pitch = 0;
  if (k.has('arrowup')) pitch -= 1;
  if (k.has('arrowdown')) pitch += 1;
  let roll = 0;
  if (k.has('arrowleft')) roll -= 1;
  if (k.has('arrowright')) roll += 1;
  let yaw = 0;
  if (k.has('a')) yaw -= 1;
  if (k.has('d')) yaw += 1;
  pitch += input.mouseSteerY;
  roll += input.mouseSteerX;
  return {
    throttleDelta,
    pitch: clampUnit(pitch),
    roll: clampUnit(roll),
    yaw,
  };
}

export function hitBox(boxes, point) {
  return boxes.find((b) => point.x >= b.x && point.x <= b.x + b.w
    && point.y >= b.y && point.y <= b.y + b.h) || null;
}

// Gamepad: stik kiri pitch/roll, trigger throttle, tombol DECISION.
export function readGamepadInput() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const pad = [...pads].find((p) => p && p.connected);
  if (!pad) return null;
  const dead = (v) => (Math.abs(v) < 0.14 ? 0 : clampUnit(v));
  const trigger = (i) => (pad.buttons[i] ? pad.buttons[i].value : 0);
  return {
    throttleDelta: clampUnit(trigger(7) - trigger(6)),
    pitch: dead(pad.axes[1] || 0),
    roll: dead(pad.axes[0] || 0),
    yaw: dead(pad.axes[2] || 0),
    decisionA: !!(pad.buttons[2] && pad.buttons[2].pressed),
    decisionB: !!(pad.buttons[1] && pad.buttons[1].pressed),
    gearToggle: !!(pad.buttons[3] && pad.buttons[3].pressed),
  };
}

export function mergePadInput(manual, pad) {
  if (!pad) return manual;
  const padActive = pad.pitch !== 0 || pad.roll !== 0
    || pad.throttleDelta !== 0 || pad.yaw !== 0;
  if (!padActive) return manual;
  return {
    throttleDelta: manual.throttleDelta || pad.throttleDelta,
    pitch: manual.pitch || pad.pitch,
    roll: manual.roll || pad.roll,
    yaw: manual.yaw || pad.yaw,
  };
}

export const CONTROL_HELP = [
  'W/S throttle · ↑↓ pitch · ←→ roll · A/D yaw · G gear · F flaps · L lampu',
  '1/2 DECISION · H briefing · C codex · M ledger · Enter sortie berikut · 0 suara',
];

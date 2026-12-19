import { createRenderer } from './gravity-renderer.js';
import { appendFields, setupConfigurator, fillWheel, wheel, diffuseLight, tonemapToImageData } from './mbss-shell.js';

const tau = Math.PI * 2;
const { sqrt, abs, pow, exp, log, floor, max, min, acos } = Math;
// Range-reduce to the nearest table entry, then rotate by the residual
// (at most pi/8192). Cubic correction keeps errors below Float32 precision.
const samples = 8192;
const quarter = samples >> 2;
const sampleMask = samples - 1;
const radians = tau / samples;
const invRadians = samples / tau;
const inv6 = 1 / 6;
const sine = new Float64Array(samples + quarter);
for (let i = 0; i < sine.length; i++) sine[i] = Math.sin(i * radians);
function sin(angle) {
  const k = floor(angle * invRadians + 0.5);
  const i = k & sampleMask, d = angle - k * radians, d2 = d * d;
  return sine[i] * (1 - d2 * 0.5) + sine[i + quarter] * d * (1 - d2 * inv6);
}
function cos(angle) {
  const k = floor(angle * invRadians + 0.5);
  const i = k & sampleMask, d = angle - k * radians, d2 = d * d;
  return sine[i + quarter] * (1 - d2 * 0.5) - sine[i] * d * (1 - d2 * inv6);
}

// Fixed integer falloffs are common in the highlights and edge masks.
function pow3(x) { return x*x*x; }
function pow4(x) { const q = x*x; return q*q; }
function pow5(x) { return pow4(x)*x; }
function pow6(x) { return pow3(x*x); }
function pow8(x) { return pow4(x*x); }
function pow10(x) { return pow5(x*x); }

const capacity = 100000;
const toneModes = ['Reinhard', 'Filmic', 'Chromatic'];

const defaults = {
  particles: 56000, speed: 100, duration: 65, persistence: 94, diffusion: 24,
  modes: 5, amplitude: 60, overtones: 60, drift: 38, order: 82,
  zoom: 100, orbit: 34, depth: 52,
  hue: 200, span: 90, accent: 60, white: 6, exposure: 50, bloom: 58,
  toneMode: 'Chromatic', veil: 20, grain: 14
};

const scenes = [
  // ── Group I: Harmonic Shells ──
  {
    id: 'glass', group: 'Harmonic Shells', name: 'Glass Harmonics',
    hue: 204, span: 92, accent: 76, modes: 5, amplitude: 62, overtones: 66,
    order: 78, orbit: 40, zoom: 104, persistence: 93, diffusion: 24,
    exposure: 50, bloom: 62, veil: 22, white: 6, toneMode: 'Chromatic'
  },
  {
    id: 'hopf', group: 'Harmonic Shells', name: 'Hopf Loom',
    hue: 222, span: 78, accent: 68, modes: 4, amplitude: 52, overtones: 58,
    order: 86, orbit: 36, zoom: 112, persistence: 94, diffusion: 20,
    exposure: 54, bloom: 58, veil: 18, white: 6, toneMode: 'Chromatic'
  },
  {
    id: 'torus', group: 'Harmonic Shells', name: 'Harmonic Torus',
    hue: 22, span: 52, accent: -56, modes: 5, amplitude: 58, overtones: 62,
    order: 84, orbit: 38, zoom: 104, persistence: 94, diffusion: 22,
    exposure: 50, bloom: 58, veil: 20, white: 7, toneMode: 'Filmic'
  },
  {
    id: 'polyhedron', group: 'Harmonic Shells', name: 'Crystalline Polyhedron',
    hue: 40, span: 44, accent: 168, modes: 6, amplitude: 54, overtones: 64,
    order: 88, orbit: 42, zoom: 102, persistence: 93, diffusion: 18,
    exposure: 50, bloom: 56, veil: 16, white: 10, toneMode: 'Chromatic'
  },

  // ── Group II: Sacred Cymatics ──
  {
    id: 'astrolabe', group: 'Sacred Cymatics', name: 'Cymatic Astrolabe',
    hue: 196, span: 56, accent: 62, modes: 5, amplitude: 54, overtones: 62,
    order: 92, orbit: 24, zoom: 96, depth: 38, persistence: 92, diffusion: 16,
    exposure: 54, bloom: 52, veil: 14, white: 10, toneMode: 'Chromatic'
  },
  {
    id: 'caustics', group: 'Sacred Cymatics', name: 'Solar Caustics',
    hue: 28, span: 44, accent: -24, modes: 5, amplitude: 66, overtones: 60,
    order: 86, orbit: 24, zoom: 110, depth: 52, persistence: 94, diffusion: 22,
    exposure: 50, bloom: 62, veil: 22, white: 9, toneMode: 'Filmic'
  },
  {
    id: 'lattice', group: 'Sacred Cymatics', name: 'Interference Lattice',
    hue: 166, span: 68, accent: -124, modes: 5, amplitude: 58, overtones: 66,
    order: 90, orbit: 26, zoom: 104, depth: 46, persistence: 92, diffusion: 16,
    exposure: 54, bloom: 54, veil: 16, white: 8, toneMode: 'Chromatic'
  },
  {
    id: 'mandala', group: 'Sacred Cymatics', name: 'Standing Mandala',
    hue: 284, span: 64, accent: -90, modes: 4, amplitude: 56, overtones: 58,
    order: 92, orbit: 30, zoom: 102, depth: 44, persistence: 93, diffusion: 16,
    exposure: 54, bloom: 54, veil: 16, white: 9, toneMode: 'Chromatic'
  },

  // ── Group III: Atmospheric & Cosmic ──
  {
    id: 'cathedral', group: 'Atmospheric & Cosmic', name: 'Cathedral of Echoes',
    hue: 16, span: 38, accent: 26, modes: 6, amplitude: 48, overtones: 56,
    order: 82, orbit: 24, zoom: 112, depth: 58, persistence: 95, diffusion: 26,
    exposure: 54, bloom: 64, veil: 26, white: 8, toneMode: 'Filmic'
  },
  {
    id: 'aurora', group: 'Atmospheric & Cosmic', name: 'Aurora Veil',
    hue: 150, span: 152, accent: 144, modes: 4, amplitude: 68, overtones: 56,
    order: 76, orbit: 22, zoom: 108, depth: 56, persistence: 95, diffusion: 36,
    exposure: 54, bloom: 64, veil: 34, white: 5, toneMode: 'Filmic'
  },
  {
    id: 'magnetar', group: 'Atmospheric & Cosmic', name: 'Magnetar',
    hue: 234, span: 66, accent: -44, modes: 5, amplitude: 58, overtones: 62,
    order: 84, orbit: 34, zoom: 100, depth: 48, persistence: 94, diffusion: 22,
    exposure: 52, bloom: 62, veil: 20, white: 7, toneMode: 'Chromatic'
  },
  {
    id: 'horizon', group: 'Atmospheric & Cosmic', name: 'Event Horizon',
    hue: 28, span: 42, accent: -172, modes: 4, amplitude: 58, overtones: 60,
    order: 84, orbit: 26, zoom: 104, depth: 50, persistence: 95, diffusion: 24,
    exposure: 54, bloom: 66, veil: 26, white: 10, toneMode: 'Filmic'
  },

  // ── Group IV: Living & Kinetic Resonators ──
  {
    id: 'mystify', group: 'Living & Kinetic', name: 'Mystify',
    hue: 194, span: 96, accent: 132, modes: 4, amplitude: 10, overtones: 28,
    drift: 56, order: 88, orbit: 12, zoom: 100, depth: 18,
    persistence: 84, diffusion: 8, exposure: 58, bloom: 56, veil: 10,
    white: 8, toneMode: 'Chromatic'
  },
  {
    id: 'lissajous', group: 'Living & Kinetic', name: 'Lissajous Relic',
    hue: 318, span: 64, accent: 58, modes: 5, amplitude: 60, overtones: 60,
    order: 86, orbit: 38, zoom: 102, depth: 48, persistence: 95, diffusion: 20,
    exposure: 56, bloom: 58, veil: 18, white: 7, toneMode: 'Chromatic'
  },
  {
    id: 'calyx', group: 'Living & Kinetic', name: 'Abyssal Calyx',
    hue: 264, span: 78, accent: -78, modes: 5, amplitude: 62, overtones: 66,
    order: 80, orbit: 28, zoom: 106, depth: 58, persistence: 95, diffusion: 28,
    exposure: 50, bloom: 62, veil: 24, white: 6, toneMode: 'Filmic'
  },
  {
    id: 'attractor', group: 'Living & Kinetic', name: 'Strange Attractor',
    hue: 188, span: 68, accent: -176, modes: 5, amplitude: 60, overtones: 62,
    order: 84, orbit: 36, zoom: 104, depth: 50, persistence: 95, diffusion: 22,
    exposure: 56, bloom: 60, veil: 20, white: 6, toneMode: 'Chromatic'
  },
  {
    id: 'spire', group: 'Living & Kinetic', name: 'Vortex Spire',
    hue: 238, span: 64, accent: -188, modes: 5, amplitude: 56, overtones: 58,
    order: 86, orbit: 34, zoom: 102, depth: 50, persistence: 94, diffusion: 20,
    exposure: 52, bloom: 58, veil: 20, white: 8, toneMode: 'Chromatic'
  },
  {
    id: 'pendulum', group: 'Wave Studies', name: 'Pendulum Choir',
    hue: 29, span: 64, accent: 157, modes: 6, order: 88, drift: 46,
    persistence: 95, orbit: 22, zoom: 99, exposure: 35, white: 10
  },
  {
    id: 'tides', group: 'Wave Studies', name: 'Binary Tides',
    hue: 203, span: 74, accent: 132, modes: 7, amplitude: 72, drift: 32,
    zoom: 112, persistence: 94, orbit: 32, bloom: 78, exposure: 58
  },
  {
    id: 'firewheel', group: 'Wave Studies', name: 'Firewheel',
    hue: 8, span: 48, accent: 42, modes: 9, drift: 41, amplitude: 74,
    persistence: 96, orbit: 27, diffusion: 38, toneMode: 'Filmic', exposure: 37
  },
  {
    id: 'passage', group: 'Wave Studies', name: 'Star Passage',
    hue: 256, span: 285, accent: 82, modes: 4, order: 94, overtones: 76,
    particles: 68000, depth: 24, persistence: 96, drift: 36, bloom: 86,
    exposure: 69, toneMode: 'Filmic', white: 9
  },
  {
    id: 'glacier', group: 'Wave Studies', name: 'Glacial Echoes',
    hue: 176, span: 64, accent: 59, modes: 4, amplitude: 82, orbit: 19,
    persistence: 92, drift: 31, depth: 28, exposure: 61, veil: 35
  },
  {
    id: 'medusa', group: 'Wave Studies', name: 'Porcelain Medusa',
    hue: 315, span: 85, accent: -126, modes: 8, amplitude: 67, orbit: 28,
    zoom: 104, persistence: 97, diffusion: 42, white: 13, exposure: 41
  }
];

const $ = id => document.getElementById(id);
const form = document.querySelector('form');
const dialog = document.querySelector('dialog');
const { theme, cycle, resolution, renderer } = form.elements;
const fields = new Map();
const add = (id, specs) => appendFields(id, specs, fields);

add('sim-fields', [
  ['particles', 'Particles', 5000, capacity, 1000],
  ['speed', 'Playback (%)', 1, 300],
  ['duration', 'Seconds per preset', 10, 300],
  ['persistence', 'Trail persistence', 0, 99],
  ['diffusion', 'Diffusion', 0, 100]
]);
add('emitter-fields', [
  ['modes', 'Harmonic', 1, 14],
  ['amplitude', 'Amplitude', 0, 100],
  ['overtones', 'Overtones', 0, 100],
  ['drift', 'Phase drift', 0, 100],
  ['order', 'Node contrast', 0, 100, 1, true]
]);
add('cycle-fields', [
  ['zoom', 'Zoom (%)', 50, 200],
  ['orbit', 'Camera motion', 0, 100],
  ['depth', 'Depth focus', 0, 100, 1, true]
]);
add('color-mode-fields', [
  ['hue', 'Base hue', 0, 360],
  ['span', 'Spectrum width', 0, 360],
  ['accent', 'Overtone shift', -180, 180],
  ['white', 'White floor', 0, 30],
  ['exposure', 'Exposure', 1, 100],
  ['bloom', 'Bloom (GPU)', 0, 100]
]);
add('optics-fields', [
  ['toneMode', 'Tone curve', toneModes, null, 1, true],
  ['veil', 'Luminous veil', 0, 100],
  ['grain', 'Film grain', 0, 100]
]);

setupConfigurator({
  settingsButton: $('settings'),
  settingsDialog: dialog,
  titlebar: $('titlebar'),
  closeButtons: [$('close'), $('close-footer')]
});

// Populate grouped preset selector.
const groups = new Map();
for (const scene of scenes) {
  let optgroup = groups.get(scene.group);
  if (!optgroup) {
    optgroup = document.createElement('optgroup');
    optgroup.label = scene.group;
    groups.set(scene.group, optgroup);
    theme.append(optgroup);
  }
  optgroup.append(new Option(scene.name, scene.name));
}

const key = 'lab-resonance';
let saved;
try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
const edits = saved?.edits && typeof saved.edits === 'object' ? saved.edits : {};
cycle.checked = saved?.cycle ?? true;
resolution.value = saved?.resolution || '960';
if (!resolution.value) resolution.value = '960';
renderer.value = saved?.renderer || 'auto';
if (!renderer.value) renderer.value = 'auto';

let settings, index, sceneId, time, age, fresh, pending;
let frameCount = 0;
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let dragYaw = 0, dragPitch = 0, dragPointer = null, dragLastX = 0, dragLastY = 0;

function save() {
  try {
    localStorage.setItem(key, JSON.stringify({
      theme: theme.value, cycle: cycle.checked,
      resolution: resolution.value, renderer: renderer.value, edits
    }));
  } catch {}
}

function sanitizeEdits(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const clean = {};
  for (const [name, field] of fields) {
    if (!(name in raw)) continue;
    const val = raw[name];
    if (field.tagName === 'SELECT') {
      if (toneModes.includes(val)) clean[name] = val;
    } else if (typeof val === 'number' && Number.isFinite(val)) {
      clean[name] = max(Number(field.min), min(Number(field.max), val));
    }
  }
  return clean;
}

function choose(i) {
  index = (i + scenes.length) % scenes.length;
  const scene = scenes[index];
  sceneId = scene.id;
  theme.value = scene.name;
  settings = { ...defaults, ...scene, ...sanitizeEdits(edits[scene.name]) };
  for (const [name, field] of fields) {
    field.value = settings[name];
    const out = field.parentElement.querySelector('output');
    if (out) out.value = field.value;
  }
  time = age = 0;
  dragYaw = dragPitch = 0;
  fresh = pending = true;
}

function navigate(delta) { choose(index + delta); save(); }
$('prev').onclick = () => navigate(-1);
$('next').onclick = () => navigate(1);
$('replay').onclick = () => choose(index);
$('reset').onclick = () => { delete edits[theme.value]; navigate(0); };

function pause(value) {
  paused = value;
  $('pause').textContent = paused ? 'Resume motion' : 'Pause motion';
}
$('pause').onclick = () => pause(!paused);
pause(paused);

form.onsubmit = e => e.preventDefault();
form.oninput = ({ target }) => {
  if (target === theme) { cycle.checked = false; choose(theme.selectedIndex); }
  if (target === renderer || target === resolution) resize();
  if (fields.has(target.name)) {
    const val = target.tagName === 'SELECT' ? target.value : target.valueAsNumber;
    settings[target.name] = val;
    (edits[theme.value] ??= {})[target.name] = val;
    const out = target.parentElement.querySelector('output');
    if (out) out.value = target.value;
    if (paused || ['particles', 'modes'].includes(target.name)) fresh = true;
    pending = true;
  }
  save();
};

window.addEventListener('keydown', e => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight') navigate(1);
  else if (e.key === 'ArrowLeft') navigate(-1);
  else if (e.key === 'r' || e.key === 'R') choose(index);
  else if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); pause(!paused); }
  else if (e.key >= '1' && e.key <= '9') {
    const pick = Number(e.key) - 1;
    if (pick < scenes.length) { cycle.checked = false; choose(pick); save(); }
  }
});

const cpuCanvas = document.querySelector('canvas');
const gpuCanvas = cpuCanvas.cloneNode();
let surface = cpuCanvas, gpu, glRenderer, width, height, size, ctx, light, pixels, words;
let lastWheelFloor = NaN;

function bindCanvasPointer(el) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragPointer = e.pointerId;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (dragPointer !== e.pointerId) return;
    const dx = e.clientX - dragLastX;
    const dy = e.clientY - dragLastY;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    dragYaw += dx * 0.0045;
    dragPitch = max(-1.1, min(1.1, dragPitch + dy * 0.0045));
    pending = true;
  });
  const endDrag = e => {
    if (dragPointer !== e.pointerId) return;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    dragPointer = null;
  };
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);
}
bindCanvasPointer(cpuCanvas);
bindCanvasPointer(gpuCanvas);

function resize() {
  const limit = Number(resolution.value);
  const scale = limit ? min(devicePixelRatio, limit / innerWidth, limit * 0.75 / innerHeight) : devicePixelRatio;
  width = max(4, Math.round(innerWidth * scale));
  height = max(4, Math.round(innerHeight * scale));
  size = min(width, height);
  gpu = null;
  if (renderer.value !== 'cpu') {
    try {
      glRenderer ??= createRenderer(gpuCanvas, renderer.value === 'auto', true);
      if (glRenderer && (!glRenderer.software || renderer.value === 'gpu')) {
        gpuCanvas.width = width;
        gpuCanvas.height = height;
        if (glRenderer.resize(width, height)) gpu = glRenderer;
      }
    } catch (e) { console.warn('Resonance GPU fallback', e); }
  }
  const next = gpu ? gpuCanvas : cpuCanvas;
  if (surface !== next) surface.replaceWith(next);
  surface = next;
  renderer.options[0].text = gpu ? 'Automatic · GPU' : 'Automatic · Software';
  if (!gpu) {
    cpuCanvas.width = width;
    cpuCanvas.height = height;
    ctx = cpuCanvas.getContext('2d', { alpha: false });
    pixels = ctx.createImageData(width, height);
    words = new Uint32Array(pixels.data.buffer);
    light = new Float32Array(width * height * 3);
  } else light = pixels = words = null;
  fresh = pending = true;
}
window.addEventListener('resize', resize);
gpuCanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); glRenderer = null; resize(); });
gpuCanvas.addEventListener('webglcontextrestored', resize);

// Low-discrepancy R2 + golden-ratio coordinates keep every grain attached cleanly
// to its moving manifold across frames without aliasing or grid moire.
const seeds = new Float32Array(capacity * 4);
// The glass shells reuse these latitude terms for every frame and mode.
const latitude = new Float64Array(capacity * 3);
// The stars within a cluster share a moving center and a pulse envelope.
const clusters = new Float64Array(192 * 4);
const vertices = new Float32Array(capacity * 6);
const previous = new Float32Array(capacity * 2);
for (let i = 0; i < capacity; i++) {
  const h = ((((i + 1) * 374761393) ^ ((i + 1) >> 7)) * 1274126177) >>> 0;
  seeds[i * 4] = (i * 0.7548776662466927) % 1;
  seeds[i * 4 + 1] = (i * 0.5698402960980532) % 1;
  seeds[i * 4 + 2] = (i * 0.3819660112501051) % 1;
  seeds[i * 4 + 3] = (h / 4294967295) - 0.5;
  const y = 2 * seeds[i * 4 + 1] - 1;
  const sr = sqrt(max(0, 1 - y * y));
  latitude[3*i] = sr;
  latitude[3*i+1] = acos(y);
  latitude[3*i+2] = pow(sr + 1e-4, 0.4);
}

// Precomputed geometric constants for Icosahedral Polyhedron, 5-Fold Quasicrystal, and Mystify.
const golden = (1 + sqrt(5)) * 0.5;
const icoInv = 1 / sqrt(1 + golden * golden);
const icoAxes = [
  [0, icoInv, golden * icoInv],
  [0, -icoInv, golden * icoInv],
  [icoInv, golden * icoInv, 0],
  [-icoInv, golden * icoInv, 0],
  [golden * icoInv, 0, icoInv],
  [golden * icoInv, 0, -icoInv]
];
// Orthonormal basis pairs (u, v) for each of the 6 icosahedral great circles.
const icoCircles = icoAxes.map(([nx, ny, nz]) => {
  let ux = ny, uy = -nx, uz = 0;
  let len = sqrt(ux * ux + uy * uy);
  if (len < 0.1) { ux = 0; uy = nz; uz = -ny; len = sqrt(uy * uy + uz * uz); }
  ux /= len; uy /= len; uz /= len;
  const vx = ny * uz - nz * uy;
  const vy = nz * ux - nx * uz;
  const vz = nx * uy - ny * ux;
  return [ux, uy, uz, vx, vy, vz];
});

const qcPhase = new Float64Array(15);
const qcCos = new Float64Array(5);
const qcSin = new Float64Array(5);
const qcKCos = new Float64Array(5);
const qcKSin = new Float64Array(5);
for (let k = 0; k < 5; k++) {
  qcCos[k] = cos(k * tau / 5);
  qcSin[k] = sin(k * tau / 5);
}

const lissajousRatios = [
  [2, 3, 5], [3, 4, 5], [3, 5, 7], [4, 5, 7], [2, 5, 7], [3, 4, 7]
];
function dwell(x) {
  const s = x < 0.25 ? 0 : x > 0.75 ? 1 : (x - 0.25) * 2;
  return s * s * s * (s * (s * 6 - 15) + 10);
}

// Pure triangle-wave wall bounce in [-1, 1] for deterministic Mystify polygon trails.
function bounce(v) {
  const m = ((v + 1) % 4 + 4) % 4;
  return m <= 2 ? (m - 1) : (3 - m);
}

// Reusable scratch arrays (zero per-frame allocations).
const srcX = new Float64Array(4);
const srcZ = new Float64Array(4);
const srcK = new Float64Array(4);
const srcPh = new Float64Array(4);

// Mystify polygon cache: 2 polygons x 12 trail echoes x up to 8 vertices x 3 coords.
const mystPolys = 2;
const mystEchoes = 12;
const mystMaxV = 8;
const mystV = new Float32Array(mystPolys * mystEchoes * mystMaxV * 3);
// Spread initial vertex positions across all quadrants with incommensurate bounce velocities.
const mystSeed = new Float64Array(mystPolys * mystMaxV * 6);
for (let p = 0; p < mystPolys; p++) {
  for (let v = 0; v < mystMaxV; v++) {
    const k = (p * mystMaxV + v) * 6;
    const ang = (v / 4) * tau + p * 0.9 + 0.45;
    mystSeed[k] = cos(ang) * 1.45 + p * 0.55;
    mystSeed[k + 1] = sin(ang) * 1.45 - p * 0.45;
    mystSeed[k + 2] = sin(ang * 1.7 + p * 1.9) * 1.3;
    const dirX = ((v + p) & 1) ? 1 : -1;
    const dirY = ((v * 3 + p + 1) & 1) ? 1 : -1;
    mystSeed[k + 3] = dirX * (0.52 + 0.38 * ((v * 0.618 + p * 0.37) % 1));
    mystSeed[k + 4] = dirY * (0.48 + 0.40 * ((v * 0.382 + p * 0.61) % 1));
    mystSeed[k + 5] = (v % 2 === 0 ? 1 : -1) * (0.28 + 0.24 * ((v * 0.754 + p * 0.41) % 1));
  }
}

function softwareStroke(x, y, px, py, hue, energy) {
  const dx = x - px, dy = y - py;
  const adx = dx < 0 ? -dx : dx, ady = dy < 0 ? -dy : dy;
  const span = adx > ady ? adx : ady;
  const hNorm = ((hue % 360) + 360) % 360;
  const c = (hNorm | 0) * 3;
  const stride = width * 3;
  const maxX = width - 2, maxY = height - 2;
  if (span <= 1) {
    const sx = (px + x) * 0.5, sy = (py + y) * 0.5;
    if (sx < 1 || sy < 1 || sx >= maxX || sy >= maxY) return;
    const er = energy * wheel[c], eg = energy * wheel[c + 1], eb = energy * wheel[c + 2];
    const ix = sx | 0, iy = sy | 0;
    const u = sx - ix, v = sy - iy;
    const iu = 1 - u, iv = 1 - v;
    const w00 = iu * iv, w10 = u * iv, w01 = iu * v, w11 = u * v;
    const q = (ix + width * iy) * 3;
    light[q] += er * w00; light[q + 1] += eg * w00; light[q + 2] += eb * w00;
    light[q + 3] += er * w10; light[q + 4] += eg * w10; light[q + 5] += eb * w10;
    const q2 = q + stride;
    light[q2] += er * w01; light[q2 + 1] += eg * w01; light[q2 + 2] += eb * w01;
    light[q2 + 3] += er * w11; light[q2 + 4] += eg * w11; light[q2 + 5] += eb * w11;
    return;
  }
  const n = span >= 20 ? 20 : Math.ceil(span);
  const invN = 1 / n;
  const eStep = energy * invN;
  const er = eStep * wheel[c], eg = eStep * wheel[c + 1], eb = eStep * wheel[c + 2];
  const stepX = dx * invN, stepY = dy * invN;
  let sx = px + stepX * 0.5, sy = py + stepY * 0.5;
  for (let k = 0; k < n; k++, sx += stepX, sy += stepY) {
    if (sx < 1 || sy < 1 || sx >= maxX || sy >= maxY) continue;
    const ix = sx | 0, iy = sy | 0;
    const u = sx - ix, v = sy - iy;
    const iu = 1 - u, iv = 1 - v;
    const w00 = iu * iv, w10 = u * iv, w01 = iu * v, w11 = u * v;
    const q = (ix + width * iy) * 3;
    light[q] += er * w00; light[q + 1] += eg * w00; light[q + 2] += eb * w00;
    light[q + 3] += er * w10; light[q + 4] += eg * w10; light[q + 5] += eb * w10;
    const q2 = q + stride;
    light[q2] += er * w01; light[q2 + 1] += eg * w01; light[q2 + 2] += eb * w01;
    light[q2 + 3] += er * w11; light[q2 + 4] += eg * w11; light[q2 + 5] += eb * w11;
  }
}

function draw(dt) {
  const s = settings;
  const retention = fresh ? 0 : pow(s.persistence / 100, dt * 60);
  const neighbor = retention * 0.002 * s.diffusion * min(1, dt * 60);
  const center = retention - 4 * neighbor;
  const whiteFloor = s.white / 100;
  const toneIndex = max(0, toneModes.indexOf(s.toneMode));
  const grainAmount = s.grain / 100;
  const veilAmount = s.veil / 100;

  if (!gpu) {
    if (whiteFloor !== lastWheelFloor) {
      fillWheel(wheel, whiteFloor);
      lastWheelFloor = whiteFloor;
    }
    diffuseLight(light, width * 3, center, neighbor);
  }

  if (dragPointer === null && !paused) {
    const relax = exp(-dt * 1.4);
    dragYaw *= relax;
    dragPitch *= relax;
  }

  const t = time;
  const phase = t * s.drift * 0.028;
  const m = s.modes;
  const amp = s.amplitude / 100;
  const over = s.overtones / 100;
  const order = s.order / 100;
  const orb = s.orbit / 35;
  const depthStrength = (s.depth / 100) * 0.62;
  const count = s.particles;
  const invCount = 1 / count;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const aspectX = width / size;
  const aspectY = height / size;
  const baseHue = s.hue;
  const hueSpan = s.span;
  const accentShift = s.accent;
  const id = sceneId;

  // Scene-tailored 3-axis camera choreography.
  let yaw = 0, pitch = 0, roll = 0, camZ = 3.25, focalZ = 3.15, depthSpread = 0.54, jitter = 0.007;
  if (id === 'glass') {
    yaw = t * 0.15 * orb; pitch = 0.24 * sin(t * 0.13) * orb; roll = 0.11 * sin(t * 0.09) * orb;
    camZ = 3.18; focalZ = 2.98; depthSpread = 0.6;
  } else if (id === 'hopf') {
    yaw = t * 0.14 * orb; pitch = 0.36 * cos(t * 0.11) * orb; roll = 0.16 * sin(t * 0.08) * orb;
    camZ = 3.55; focalZ = 3.35; depthSpread = 0.46;
  } else if (id === 'torus') {
    yaw = t * 0.16 * orb; pitch = 0.44 + 0.22 * sin(t * 0.12) * orb; roll = 0.14 * cos(t * 0.09) * orb;
    camZ = 3.35; focalZ = 3.2; depthSpread = 0.54;
  } else if (id === 'polyhedron') {
    yaw = t * 0.17 * orb; pitch = 0.32 * sin(t * 0.12) * orb; roll = 0.15 * cos(t * 0.1) * orb;
    camZ = 3.28; focalZ = 3.15; depthSpread = 0.52; jitter = 0.005;
  } else if (id === 'astrolabe') {
    yaw = t * 0.08 * orb; pitch = 0.42 + 0.14 * sin(t * 0.14) * orb; roll = 0.07 * cos(t * 0.11) * orb;
    camZ = 3.35; focalZ = 3.3; depthSpread = 0.4; jitter = 0.004;
  } else if (id === 'caustics') {
    yaw = t * 0.07 * orb; pitch = 0.56 + 0.11 * sin(t * 0.13) * orb; roll = 0.04 * cos(t * 0.1) * orb;
    camZ = 3.25; focalZ = 3.25; depthSpread = 0.42; jitter = 0.005;
  } else if (id === 'lattice') {
    yaw = t * 0.09 * orb; pitch = 0.36 + 0.18 * sin(t * 0.13) * orb; roll = 0.08 * sin(t * 0.09) * orb;
    camZ = 3.25; focalZ = 3.2; depthSpread = 0.46; jitter = 0.004;
  } else if (id === 'mandala') {
    yaw = t * 0.14 * orb; pitch = 0.34 + 0.16 * sin(t * 0.12) * orb; roll = 0.06 * cos(t * 0.09) * orb;
    camZ = 3.45; focalZ = 3.35; depthSpread = 0.45; jitter = 0.004;
  } else if (id === 'cathedral') {
    yaw = 0.13 * sin(t * 0.17) * orb; pitch = 0.05 * cos(t * 0.13) * orb - 0.03; roll = 0.04 * sin(t * 0.1) * orb;
    camZ = 1.95; focalZ = 3.4; depthSpread = 0.26; jitter = 0.005;
  } else if (id === 'aurora') {
    yaw = 0.20 * sin(t * 0.11) * orb; pitch = -0.06 + 0.07 * cos(t * 0.09) * orb; roll = 0.04 * sin(t * 0.07) * orb;
    camZ = 2.85; focalZ = 2.95; depthSpread = 0.42; jitter = 0.01;
  } else if (id === 'magnetar') {
    yaw = t * 0.14 * orb; pitch = 0.24 + 0.22 * sin(t * 0.13) * orb; roll = 0.18 * cos(t * 0.09) * orb;
    camZ = 3.65; focalZ = 3.45; depthSpread = 0.46;
  } else if (id === 'horizon') {
    yaw = t * 0.09 * orb; pitch = 0.30 + 0.14 * sin(t * 0.11) * orb; roll = 0.12 * sin(t * 0.08) * orb;
    camZ = 3.35; focalZ = 3.25; depthSpread = 0.46; jitter = 0.005;
  } else if (id === 'mystify') {
    yaw = 0.08 * sin(t * 0.14) * orb; pitch = 0.06 * cos(t * 0.11) * orb; roll = 0.03 * sin(t * 0.08) * orb;
    camZ = 3.2; focalZ = 3.2; depthSpread = 0.25; jitter = 0.002;
  } else if (id === 'lissajous') {
    yaw = t * 0.17 * orb; pitch = 0.28 * sin(t * 0.13) * orb; roll = 0.14 * sin(t * 0.09) * orb;
    camZ = 3.45; focalZ = 3.3; depthSpread = 0.52;
  } else if (id === 'calyx') {
    yaw = 0.24 * sin(t * 0.12) * orb; pitch = 0.22 * cos(t * 0.14) * orb; roll = t * 0.05 * orb;
    camZ = 3.2; focalZ = 3.05; depthSpread = 0.52;
  } else if (id === 'attractor') {
    yaw = t * 0.16 * orb; pitch = 0.32 + 0.20 * sin(t * 0.13) * orb; roll = 0.12 * cos(t * 0.09) * orb;
    camZ = 3.35; focalZ = 3.2; depthSpread = 0.5;
  } else if (id === 'passage' || id === 'glacier') {
    yaw = 0.15 * sin(t * 0.24) * orb;
    pitch = id === 'glacier' ? 0.16 + 0.07 * orb * sin(t * 0.18) : 0.08 * orb * cos(t * 0.2);
    roll = (id === 'glacier' ? 0.04 : 0.42) * orb * sin(t * 0.14);
    camZ = 2.5; focalZ = 3.6; depthSpread = 0.22;
  } else if (id === 'pendulum' || id === 'tides' || id === 'firewheel') {
    yaw = 0.68 * orb * sin(t * 0.21);
    pitch = (id === 'tides' ? 0.53 : 0.22) + 0.32 * orb * cos(t * 0.16);
    roll = 0.15 * orb * sin(t * 0.12);
    camZ = 3.55;
  } else {
    yaw = t * 0.17 * orb; pitch = 0.16 * sin(t * 0.12) * orb; roll = 0.08 * cos(t * 0.09) * orb;
    camZ = 3.55; focalZ = 3.4; depthSpread = 0.48;
  }

  yaw += dragYaw;
  pitch += dragPitch;

  const cy = cos(yaw), sy = sin(yaw);
  const cx = cos(pitch), sx = sin(pitch);
  const cz = cos(roll), sz = sin(roll);
  const r00 = cz * cy + sz * sx * sy, r01 = -sz * cx, r02 = cz * sy - sz * sx * cy;
  const r10 = sz * cy - cz * sx * sy, r11 = cz * cx, r12 = sz * sy + cz * sx * cy;
  const r20 = -cx * sy, r21 = -sx, r22 = cx * cy;

  const lens = size * s.zoom * 0.0112;
  const fadeIn = paused ? 1 : min(1, 0.25 + 0.75 * min(1, age * 1.6));
  const exposure = fadeIn * (1 - retention) * s.exposure * 0.0145 * size * size * invCount;

  // Per-frame scene precomputations.
  let c4a = 1, s4a = 0, c4b = 1, s4b = 0;
  if (id === 'hopf') {
    const a4 = phase * 0.38;
    const b4 = phase * 0.24 + 0.6;
    c4a = cos(a4); s4a = sin(a4);
    c4b = cos(b4); s4b = sin(b4);
  }

  let cymK1 = 0, cymK2 = 0, cymN1 = 0, cymN2 = 0, cymMix = 0, cymStep = 0;
  if (id === 'astrolabe') {
    cymN1 = max(2, Math.round(m));
    cymN2 = cymN1 + 2;
    cymK1 = 3.2 + 0.52 * m;
    cymK2 = 5.4 + 0.46 * m + 1.05 * sin(phase * 0.31);
    cymMix = 0.5 + 0.5 * sin(phase * 0.24);
    cymStep = 0.26 * (0.25 + 0.75 * order);
  }

  if (id === 'caustics') {
    const kBase = 4.6 + m * 0.75;
    for (let k = 0; k < 4; k++) {
      const ang = k * (tau * 0.25) + phase * (0.24 + k * 0.055) * (k % 2 === 0 ? 1 : -0.82);
      const rad = 0.72 + 0.44 * sin(phase * 0.31 + k * 1.7);
      srcX[k] = rad * cos(ang);
      srcZ[k] = rad * sin(ang) * 0.88;
      srcK[k] = kBase * (0.88 + 0.14 * k);
      srcPh[k] = phase * (1.85 + 0.22 * k) + k * 1.4;
    }
  }

  let lissP = 3, lissQ = 4, lissR = 5, lissLock = 1;
  if (id === 'lissajous') {
    const cyc = phase * 0.13;
    const stage = floor(cyc);
    const local = cyc - stage;
    const blend = dwell(local);
    const len = lissajousRatios.length;
    const rA = lissajousRatios[((stage % len) + len) % len];
    const rB = lissajousRatios[(((stage + 1) % len) + len) % len];
    const modeShift = (m - 5) * 0.22;
    lissP = rA[0] + (rB[0] - rA[0]) * blend + modeShift;
    lissQ = rA[1] + (rB[1] - rA[1]) * blend + modeShift * 0.5;
    lissR = rA[2] + (rB[2] - rA[2]) * blend;
    const glide = abs(blend - 0.5) * 2;
    lissLock = glide * glide;
  }

  // Mystify: precompute bouncing vertices for 2 polygons x 12 crisp trail echoes.
  let mystVerts = 4;
  if (id === 'mystify') {
    mystVerts = max(3, min(mystMaxV, Math.round(m)));
    const bx = 1.34 * aspectX;
    const by = 1.34 * aspectY;
    const bz = 0.38;
    const echoStep = 0.062 + (1 - order) * 0.045;
    for (let p = 0; p < mystPolys; p++) {
      for (let e = 0; e < mystEchoes; e++) {
        const te = (phase + 2.6) * 0.85 - e * echoStep;
        for (let v = 0; v < mystVerts; v++) {
          const sk = (p * mystMaxV + v) * 6;
          const out = ((p * mystEchoes + e) * mystMaxV + v) * 3;
          mystV[out] = bounce(mystSeed[sk] + mystSeed[sk + 3] * te) * bx;
          mystV[out + 1] = bounce(mystSeed[sk + 1] + mystSeed[sk + 4] * te) * by;
          mystV[out + 2] = bounce(mystSeed[sk + 2] + mystSeed[sk + 5] * te) * bz;
        }
      }
    }
  }

  const calP = max(3, Math.round(m));
  const mandK = max(2, Math.round(m)) + 1 + 0.65 * sin(phase * 0.31);
  const mPi = m * Math.PI, mandKPi = mandK * Math.PI, mandPh = phase * 0.25;
  const cymW2 = 0.52 * over * cymMix, cymW1 = 1 - cymW2;
  const cymK2b = cymK2 * 0.86, cymK1b = cymK1 * 1.12;
  const cymN1p = cymN1 + 1, cymN2m = max(1, cymN2 - 1);
  const cymP1 = phase * 0.34, cymP2 = -phase * 0.24, cymP3 = -phase * 0.19, cymP4 = phase * 0.28;
  const qcFrequency = 3.8 + m * 0.72;
  if (id === 'lattice') {
    for (let k = 0; k < 5; k++) {
      const ph = phase * (0.42 + 0.06 * k) * (k % 2 === 0 ? 1 : -0.8);
      for (let layer = 0; layer < 3; layer++) qcPhase[layer * 5 + k] = ph + layer * 0.75;
      qcKCos[k] = 0.2 * qcFrequency * qcCos[k];
      qcKSin[k] = 0.2 * qcFrequency * qcSin[k];
    }
  }
  if (id === 'passage') {
    for (let k = 0; k < clusters.length; k += 4) {
      const progress = (seeds[k] + phase * 0.079) % 1;
      const angle = seeds[k+1] * tau + phase * 0.17;
      const r = 0.45 + 3.6 * seeds[k+2] + amp * sin(m * angle - phase + progress * 7);
      clusters[k] = r * cos(angle);
      clusters[k+1] = r * sin(angle);
      clusters[k+2] = 8 - 10.3 * progress;
      clusters[k+3] = min(1, progress * 12, (1-progress) * 16);
    }
  }
  const jumpLimit = size * 0.14;
  let n = 0;

  for (let i = 0; i < count; i++) {
    const si = i * 4;
    const u = seeds[si], v = seeds[si + 1], w = seeds[si + 2], dust = seeds[si + 3];
    const frac = i * invCount;
    const a = tau * u, b = tau * v;

    let x = 0, y = 0, z = 0;
    let wave = 0;
    let intensity = 1;
    let hue = baseHue;

    if (id === 'glass') {
      // ── GLASS HARMONICS: nested double-shell spherical eigenmodes + caustic rings ──
      if (frac < 0.56) {
        const h = 2 * v - 1;
        const sr = latitude[3*i];
        const theta = latitude[3*i+1];
        const w1 = cos(m * a + phase) * sin((m + 2) * theta + phase * 0.55) * latitude[3*i+2];
        const w2 = sin((m + 2) * a - phase * 0.72) * cos((2 * m + 1) * theta - phase * 0.38) * sr;
        wave = w1 + over * 0.52 * w2;
        const r = 0.94 + amp * (0.33 * wave + 0.07 * cos((2 * m + 3) * theta - phase * 1.05)) + dust * 0.012;
        x = sr * r * cos(a); y = h * r; z = sr * r * sin(a);
        const node = 1 / (0.28 + wave * wave * (10 + order * 16));
        intensity = (0.36 + 0.92 * order * node * 0.32) * (0.65 + 0.55 * (1 - abs(h)));
        hue = baseHue + hueSpan * (0.36 * sin(wave * 1.9 + phase * 0.25) + 0.18 * h);
      } else if (frac < 0.80) {
        const h = 2 * v - 1;
        const sr = latitude[3*i];
        const theta = latitude[3*i+1];
        wave = sin((m + 1) * a - phase * 1.25) * cos((m + 3) * theta + phase * 0.7)
             + over * 0.4 * cos((2 * m) * a + 5 * h - phase);
        const r = 0.46 + amp * 0.22 * wave + dust * 0.01;
        x = sr * r * cos(a); y = h * r; z = sr * r * sin(a);
        intensity = 0.8 + 1.35 / (0.4 + wave * wave * (8 + order * 14));
        hue = baseHue + accentShift + hueSpan * (0.2 * wave);
      } else if (frac < 0.93) {
        const ring = (i & 1) ? 1 : -1;
        wave = sin(m * a - phase * 1.35 * ring) + over * 0.45 * cos((2 * m + 1) * a + phase);
        const rad = 1.34 + amp * 0.11 * wave + (w - 0.5) * 0.04;
        const rx0 = rad * cos(a), rz0 = rad * sin(a);
        const ry0 = 0.045 * amp * cos(m * a + phase);
        const tilt = 0.46 * ring;
        const ct = cos(tilt), st = sin(tilt);
        x = rx0 * ct - ry0 * st; y = rx0 * st + ry0 * ct; z = rz0;
        intensity = 0.65 + 1.85 * pow4(0.5 + 0.5 * cos(m * a - phase * 1.35 * ring));
        hue = baseHue - 24 + hueSpan * 0.2 * wave;
      } else {
        const h = 2 * v - 1;
        const sr = sqrt(max(0, 1 - h * h));
        const r = 1.4 + 0.95 * w;
        const driftA = a + phase * (0.14 / (0.6 + w));
        x = sr * r * cos(driftA); y = h * r; z = sr * r * sin(driftA);
        intensity = 0.3 + 0.75 * pow6(0.5 + 0.5 * sin(phase * 1.5 + w * 23));
        hue = baseHue + hueSpan * (w - 0.5);
      }

    } else if (id === 'hopf') {
      // ── HOPF LOOM: crisp interlocking 4D Clifford tori & stereographic Hopf fiber braids ──
      const isDust = frac >= 0.92;
      let eta, theta, phi, isPrimaryFiber = false;
      if (isDust) {
        eta = 0.35 + 0.95 * w;
        theta = a + phase * 0.32;
        phi = b - phase * 0.16;
      } else if (frac < 0.72) {
        // 3 well-separated concentric Clifford tori woven from crisp discrete Hopf circles.
        isPrimaryFiber = true;
        const torusIdx = i % 3;
        const etaBase = torusIdx === 0 ? 0.42 : torusIdx === 1 ? 0.78 : 1.14;
        const numFibers = max(8, Math.round(m) * 4);
        const fIdx = floor(v * numFibers);
        const qPhi = (fIdx + 0.5) / numFibers;
        phi = (v * (1 - 0.84 * order) + qPhi * (0.84 * order)) * tau + torusIdx * 0.4;
        eta = etaBase + (w - 0.5) * 0.045 * (1.2 - 0.8 * order);
        theta = a;
      } else {
        // Translucent silk membrane connecting the nested Clifford tori.
        eta = 0.38 + v * 0.82;
        theta = a;
        phi = tau * w;
      }
      wave = sin(m * theta + 2 * phi + phase) * cos(max(1, m - 1) * phi - phase * 0.65)
           + over * 0.4 * sin((2 * m + 1) * theta - 3 * phi + phase * 1.15);
      const etaMod = max(0.14, min(1.44, eta + amp * 0.14 * wave));
      const ce = cos(etaMod), se = sin(etaMod);
      const x4 = ce * cos(theta + phi);
      const y4 = ce * sin(theta + phi);
      const z4 = se * cos(theta - phi);
      const w4 = se * sin(theta - phi);
      const rx4 = x4 * c4a - w4 * s4a;
      const rw4 = x4 * s4a + w4 * c4a;
      const ry4 = y4 * c4b - z4 * s4b;
      const rz4 = y4 * s4b + z4 * c4b;
      // Dramatic stereographic projection reveals grand sweeping 4D arches & hollow braided core.
      const denom = max(0.32, 1.30 - rw4);
      const s3 = 1.08 / denom;
      x = rx4 * s3; y = ry4 * s3; z = rz4 * s3;
      const projFade = min(1.3, 0.75 / (denom + 0.15));
      if (isPrimaryFiber) {
        const pulse = pow3(0.5 + 0.5 * cos(m * theta - phase * 1.5 + phi * 2));
        intensity = (0.48 + 1.55 * pulse) * projFade;
        hue = baseHue + hueSpan * (0.42 * (etaMod - 0.78) * 1.6 + 0.22 * sin(phi * 2 + phase * 0.25))
            + accentShift * pulse * 0.7;
      } else if (isDust) {
        intensity = 0.28 + 0.65 * pow5(0.5 + 0.5 * sin(theta * 3 + phase));
        hue = baseHue + accentShift * 0.6;
      } else {
        intensity = 0.22 * projFade * (0.5 + 0.8 / (0.35 + wave * wave * 8));
        hue = baseHue + hueSpan * (0.4 * sin(etaMod * 3 - phase * 0.3));
      }

    } else if (id === 'torus') {
      // ── HARMONIC TORUS: Möbius-twisted toroidal acoustic cavity & hollow glowing core ──
      if (frac < 0.68) {
        const twist = b + a * 0.5;
        const w1 = cos(m * a + (m + 2) * twist + phase) * cos(max(1, m - 1) * a - 3 * twist - phase * 0.68);
        const w2 = sin((2 * m) * a - (m + 1) * twist + phase * 1.1);
        wave = w1 + over * 0.45 * w2;
        const R = 1.04 + amp * 0.14 * sin(m * a + phase * 0.7);
        const rTube = 0.44 + amp * (0.17 * wave + 0.05 * cos((m + 3) * twist - phase)) + dust * 0.01;
        const ringR = R + rTube * cos(twist);
        x = ringR * cos(a);
        z = ringR * sin(a);
        y = rTube * sin(twist) + 0.10 * amp * sin(2 * a - phase);
        const ridge = 1 / (0.24 + wave * wave * (9 + order * 18));
        intensity = 0.28 + 0.95 * ridge * 0.34;
        hue = baseHue + hueSpan * (0.38 * sin(wave * 1.8 + 0.4 * a) + 0.2 * cos(twist));
      } else if (frac < 0.88) {
        // Braided double-filament standing wave threading through the hollow toroidal core.
        const strand = (i & 1) ? 1 : -1;
        const ang = a;
        const braid = (m + 1) * ang + phase * 1.1 * strand;
        const R = 1.04 + 0.14 * amp * cos(braid);
        x = R * cos(ang);
        z = R * sin(ang);
        y = 0.15 * amp * sin(braid) + 0.06 * strand * sin(m * ang - phase);
        const beat = pow3(0.5 + 0.5 * cos(m * ang - phase * 1.6 * strand));
        intensity = 0.65 + 1.65 * beat;
        hue = baseHue + accentShift + hueSpan * (0.2 * sin(braid));
      } else {
        // Orbiting acoustic sparks drifting outside the torus.
        const r = 1.52 + 0.62 * w;
        const ang = a + phase * (0.16 / (0.5 + w));
        x = r * cos(ang);
        z = r * sin(ang);
        y = (v - 0.5) * 1.25;
        intensity = 0.3 + 0.8 * pow5(0.5 + 0.5 * sin(phase * 1.8 + w * 31));
        hue = baseHue + accentShift * 0.5 + hueSpan * (w - 0.5);
      }

    } else if (id === 'polyhedron') {
      // ── CRYSTALLINE POLYHEDRON: icosahedral standing-wave geodesic lattice ──
      if (frac < 0.62) {
        const h = 2 * v - 1;
        const sr = sqrt(max(0, 1 - h * h));
        const px0 = sr * cos(a), py0 = h, pz0 = sr * sin(a);
        const kg = 4.2 + m * 0.72;
        let sum = 0;
        for (let k = 0; k < 6; k++) {
          const ax = icoAxes[k];
          const dot = px0 * ax[0] + py0 * ax[1] + pz0 * ax[2];
          sum += cos(kg * dot + phase * (k % 2 === 0 ? 0.65 : -0.55));
        }
        wave = sum / 3;
        const ov = over * 0.32 * sin(kg * 1.8 * (px0 * py0 + py0 * pz0 + pz0 * px0) + phase);
        wave += ov;
        const r = 1.06 + amp * 0.24 * wave + dust * 0.008;
        x = px0 * r; y = py0 * r; z = pz0 * r;
        const crest = 1 / (0.18 + wave * wave * (8 + order * 24));
        intensity = 0.22 + 0.85 * crest * 0.3 + 0.45 * pow3(max(0, wave * 0.55));
        hue = baseHue + hueSpan * (0.45 * sin(wave * 1.6)) + accentShift * min(1, max(0, -wave * 0.55));
      } else if (frac < 0.88) {
        // Six luminous geodesic great-circle bands orthogonal to the icosahedral axes.
        const cIdx = i % 6;
        const gc = icoCircles[cIdx];
        const ca = cos(a), sa = sin(a);
        const mod = 1.14 + 0.08 * amp * cos(m * 2 * a + phase * (cIdx % 2 === 0 ? 1 : -1)) + (w - 0.5) * 0.025;
        x = (gc[0] * ca + gc[3] * sa) * mod;
        y = (gc[1] * ca + gc[4] * sa) * mod;
        z = (gc[2] * ca + gc[5] * sa) * mod;
        const bead = pow4(0.5 + 0.5 * cos(10 * a - phase * 1.4 + cIdx));
        intensity = 0.52 + 1.55 * bead;
        hue = baseHue + (cIdx % 2 === 0 ? 0 : accentShift * 0.85) + hueSpan * 0.18 * sin(a * 5);
      } else {
        // Internal harmonic chords connecting opposite icosahedral vertices.
        const ax = icoAxes[i % 6];
        const sLine = (u - 0.5) * 2.35;
        const vib = 0.08 * amp * sin(sLine * m * 2.2 - phase * 1.6) * (1 - sLine * sLine * 0.55);
        const gc = icoCircles[i % 6];
        x = ax[0] * sLine + gc[0] * vib;
        y = ax[1] * sLine + gc[1] * vib;
        z = ax[2] * sLine + gc[2] * vib;
        intensity = 0.42 + 1.1 * pow4(abs(cos(sLine * 3.5 + phase)));
        hue = baseHue + accentShift;
      }

    } else if (id === 'astrolabe') {
      // ── CYMATIC ASTROLABE: 3D tilted circular quartz resonator with gradient-focused nodes ──
      const discR = 1.30;
      if (frac < 0.78) {
        let r = sqrt(max(0.0004, u)) * discR;
        let th = b;
        let f0 = 0, fOrig = 0;
        for (let step = 0; step < 3; step++) {
          let a0, k0, idx0, d0, d2, c1, s1, si, ci;
          a0 = cymK1 * r; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sK1 = si * c1 + ci * s1, cK1 = ci * c1 - si * s1;

          a0 = cymN1 * th + cymP1; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sN1 = si * c1 + ci * s1, cN1 = ci * c1 - si * s1;

          a0 = cymK2 * r; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sK2 = si * c1 + ci * s1, cK2 = ci * c1 - si * s1;

          a0 = cymN2 * th + cymP2; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sN2 = si * c1 + ci * s1, cN2 = ci * c1 - si * s1;

          let fVal = (cK1 * cN1 - cK2 * cN2) * cymW1;
          let dfdr = (-cymK1 * sK1 * cN1 + cymK2 * sK2 * cN2) * cymW1;
          let dfdt = (-cymN1 * cK1 * sN1 + cymN2 * cK2 * sN2) * cymW1;

          if (cymW2 > 1e-6) {
            a0 = cymK2b * r; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
            c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
            const sK2b = si * c1 + ci * s1, cK2b = ci * c1 - si * s1;

            a0 = cymN1p * th + cymP3; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
            c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
            const sN1p = si * c1 + ci * s1, cN1p = ci * c1 - si * s1;

            a0 = cymK1b * r; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
            c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
            const sK1b = si * c1 + ci * s1, cK1b = ci * c1 - si * s1;

            a0 = cymN2m * th + cymP4; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
            c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
            const sN2m = si * c1 + ci * s1, cN2m = ci * c1 - si * s1;

            fVal += (sK2b * cN1p + cK1b * sN2m) * cymW2;
            dfdr += (cymK2b * cK2b * cN1p - cymK1b * sK1b * sN2m) * cymW2;
            dfdt += (-cymN1p * sK2b * sN1p + cymN2m * cK1b * cN2m) * cymW2;
          }
          f0 = fVal;
          if (step === 0) fOrig = f0;
          if (step === 2) break;
          const invR = 1 / (r + 0.18);
          const gt = dfdt * invR;
          const g2 = dfdr * dfdr + gt * gt + 0.08;
          const move = (f0 / g2) * cymStep;
          r = max(0.02, min(discR, r - move * dfdr));
          th -= move * gt * invR;
        }
        wave = f0;
        const rimFade = 1 - 0.42 * pow4(r / discR);
        x = r * cos(th); y = r * sin(th);
        z = amp * 0.32 * fOrig * (1 - 0.55 * (r / discR) * (r / discR)) * (1 - 0.52 * order);
        const nodal = 1 / (0.04 + f0 * f0 * (18 + order * 240));
        intensity = rimFade * (0.14 + 0.28 * nodal);
        hue = baseHue + hueSpan * ((r / discR - 0.5) * 0.8 + 0.22 * sin(fOrig * 2.1 + phase * 0.25))
            + accentShift * min(1, nodal * 0.055);
      } else if (frac < 0.90) {
        const ringPick = i % 3;
        const baseR = ringPick === 0 ? 1.33 : ringPick === 1 ? 1.43 : 0.90;
        const tick = pow6(0.5 + 0.5 * cos(cymN1 * 4 * a + phase * 0.4 * (ringPick - 1)));
        const r = baseR + 0.02 * amp * sin(cymN2 * a - phase) + dust * 0.008;
        x = r * cos(a); y = r * sin(a);
        z = 0.025 * (ringPick - 1) + 0.035 * amp * cos(cymN1 * a + phase * 0.5);
        intensity = ringPick === 2 ? (0.18 + 0.45 * tick) : (0.40 + 1.3 * tick);
        hue = baseHue + accentShift * (ringPick === 1 ? 0.75 : 0.25);
      } else {
        const r = sqrt(u) * discR * 0.95;
        const f = cos(cymK1 * r) * cos(cymN1 * b + phase * 0.34)
                - cos(cymK2 * r) * cos(cymN2 * b - phase * 0.24);
        wave = f;
        x = r * cos(b); y = r * sin(b);
        z = 0.10 + amp * 0.48 * abs(f) * (1 - 0.65 * (r / discR) * (r / discR));
        intensity = 0.22 + 0.55 * abs(f);
        hue = baseHue + accentShift + hueSpan * 0.25 * f;
      }

    } else if (id === 'caustics') {
      // ── SOLAR CAUSTICS: true Snell-refracted optical caustic webs + overhead wave canopy ──
      if (frac < 0.78) {
        const gx = (u - 0.5) * 4.5;
        const gz = (v - 0.5) * 3.9;
        let phiSum = 0, gradX = 0, gradZ = 0;
        for (let k = 0; k < 4; k++) {
          const dx = gx - srcX[k], dz = gz - srcZ[k];
          const d = sqrt(dx * dx + dz * dz + 0.08);
          const atten = 1 / (1 + 0.24 * d);
          const kw = srcK[k];
          const arg = kw * d - srcPh[k];
          phiSum += cos(arg) * atten;
          const g = -kw * sin(arg) * atten / d;
          gradX += g * dx;
          gradZ += g * dz;
        }
        const ovScale = over * 0.38;
        if (ovScale > 0.01) {
          const pOv = 3.6 * gx + 2.8 * gz - phase * 1.3;
          const qOv = 2.9 * gx - 3.7 * gz + phase * 1.1;
          phiSum += ovScale * (cos(pOv) + cos(qOv)) * 0.45;
          gradX -= ovScale * (3.6 * sin(pOv) + 2.9 * sin(qOv)) * 0.38;
          gradZ -= ovScale * (2.8 * sin(pOv) - 3.7 * sin(qOv)) * 0.38;
        }
        wave = phiSum * 0.35;
        const refract = amp * (0.052 + 0.072 * order);
        x = gx + refract * gradX;
        z = gz + refract * gradZ;
        y = -0.54 + 0.09 * amp * wave;
        const radialMask = exp(-(gx * gx + gz * gz) * 0.19);
        const gradMag = sqrt(gradX * gradX + gradZ * gradZ);
        const causticBoost = 0.34 + 0.16 * min(10, gradMag) * (0.4 + 0.6 * order);
        intensity = radialMask * causticBoost;
        // Centered warm solar amber -> copper troughs & incandescent honey-gold ridges.
        hue = baseHue + hueSpan * (0.36 * sin(wave * 1.8) + 0.14 * min(1, gradMag * 0.14));
      } else if (frac < 0.91) {
        const gx = (u - 0.5) * 4.2;
        const gz = (v - 0.5) * 3.6;
        let phiSum = 0;
        for (let k = 0; k < 4; k++) {
          const dx = gx - srcX[k], dz = gz - srcZ[k];
          const d = sqrt(dx * dx + dz * dz + 0.08);
          phiSum += cos(srcK[k] * d - srcPh[k]) / (1 + 0.24 * d);
        }
        wave = phiSum * 0.35;
        x = gx; z = gz; y = 0.68 + 0.18 * amp * wave;
        const radialMask = exp(-(gx * gx + gz * gz) * 0.22);
        intensity = radialMask * (0.14 + 0.36 * pow3(0.5 + 0.5 * sin(wave * 2.2)));
        hue = baseHue + accentShift + hueSpan * 0.25 * wave;
      } else {
        const r = sqrt(u) * 1.9;
        const ang = b + phase * 0.12;
        x = r * cos(ang); z = r * sin(ang);
        y = -0.50 + ((w + phase * 0.06) % 1) * 1.18;
        intensity = 0.34 + 0.85 * pow5(0.5 + 0.5 * sin(phase * 1.9 + u * 37));
        hue = baseHue + 10 + hueSpan * 0.25 * (w - 0.5);
      }

    } else if (id === 'lattice') {
      // ── INTERFERENCE LATTICE: 3D 5-fold Penrose quasicrystal standing-wave field ──
      const layer = i % 3;
      const layerZ = (layer - 1) * 0.44;
      const spanXY = 3.2;
      let lx = (u - 0.5) * spanXY;
      let ly = (v - 0.5) * spanXY;
      const phBase = layer * 5;
      const stepQC = 0.14 * (0.3 + 0.7 * order);
      const shiftTarget = (layer === 1 && over > 0.35) ? 0.22 : 0;
      let q0 = 0, qOrig = 0;
      // Migrate grains onto razor-sharp quasicrystal nodal honeycombs & star polygons.
      for (let st = 0; st < 3; st++) {
        let sum = 0, gx = 0, gy = 0;
        for (let k = 0; k < 5; k++) {
          const arg = qcFrequency * (lx * qcCos[k] + ly * qcSin[k]) + qcPhase[phBase + k];
          const kk = floor(arg * invRadians + 0.5);
          const idx = kk & sampleMask, d = arg - kk * radians, d2 = d * d;
          const c1 = 1 - d2 * 0.5, s1 = d * (1 - d2 * inv6);
          const si = sine[idx], ci = sine[idx + quarter];
          sum += ci * c1 - si * s1;
          if (st < 2) {
            const sn = si * c1 + ci * s1;
            gx -= sn * qcKCos[k];
            gy -= sn * qcKSin[k];
          }
        }
        q0 = sum * 0.2;
        if (st === 0) qOrig = q0;
        if (st === 2) break;
        const g2 = gx * gx + gy * gy + 0.1;
        const mv = ((q0 - shiftTarget) / g2) * stepQC;
        lx -= mv * gx;
        ly -= mv * gy;
      }
      wave = q0;
      x = lx;
      y = ly;
      z = layerZ + amp * 0.32 * qOrig + over * 0.12 * sin(lx * 2.5 - ly * 2.5 + phase);
      const mask = exp(-(lx * lx + ly * ly) * 0.38);
      const nodal = 1 / (0.045 + q0 * q0 * (16 + order * 190));
      const starPeak = pow3(max(0, qOrig)) * 1.8;
      intensity = mask * (0.12 + 0.26 * nodal + starPeak) * (layer === 1 ? 1.15 : 0.72);
      hue = baseHue + hueSpan * (0.36 * qOrig + (layer - 1) * 0.22)
          + accentShift * min(1, starPeak * 0.85);

    } else if (id === 'mandala') {
      // ── STANDING MANDALA: twin parallel Chladni plates linked by vertical acoustic pillars ──
      const plateS = 1.18;
      const halfHPlate = 0.56;
      if (frac < 0.68) {
        const top = (i & 1) ? 1 : -1;
        let sx = (u - 0.5) * 2;
        let sz = (v - 0.5) * 2;
        const ph = mandPh * top;
        const stScale = 0.18 * (0.25 + 0.75 * order);
        let f0 = 0, fOrig = 0;
        for (let step = 0; step < 3; step++) {
          let a0, k0, idx0, d0, d2, c1, s1, si, ci;
          a0 = mPi * sx + ph; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sMx = si * c1 + ci * s1, cMx = ci * c1 - si * s1;

          a0 = mandKPi * sz; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sKz = si * c1 + ci * s1, cKz = ci * c1 - si * s1;

          a0 = mandKPi * sx; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sKx = si * c1 + ci * s1, cKx = ci * c1 - si * s1;

          a0 = mPi * sz - ph; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sMz = si * c1 + ci * s1, cMz = ci * c1 - si * s1;

          f0 = cMx * cKz - cKx * cMz;
          if (step === 0) fOrig = f0;
          if (step === 2) break;
          const gx = -mPi * sMx * cKz + mandKPi * sKx * cMz;
          const gz = -mandKPi * cMx * sKz + mPi * cKx * sMz;
          const g2 = gx * gx + gz * gz + 0.12;
          const mv = (f0 / g2) * stScale;
          sx = max(-1, min(1, sx - mv * gx));
          sz = max(-1, min(1, sz - mv * gz));
        }
        wave = f0;
        x = sx * plateS;
        z = sz * plateS;
        y = top * halfHPlate + amp * 0.18 * fOrig * (1 - 0.5 * order);
        const nodal = 1 / (0.035 + f0 * f0 * (20 + order * 240));
        intensity = 0.12 + 0.28 * nodal;
        hue = baseHue + hueSpan * (0.32 * (sx * sz) + 0.22 * top) + accentShift * min(1, nodal * 0.045);
      } else if (frac < 0.90) {
        // Vertical standing-wave acoustic columns joining glowing nodal intersections between plates.
        let sx = (u - 0.5) * 2;
        let sz = (v - 0.5) * 2;
        let f0 = 0;
        for (let step = 0; step < 3; step++) {
          let a0, k0, idx0, d0, d2, c1, s1, si, ci;
          a0 = mPi * sx + mandPh; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sMx = si * c1 + ci * s1, cMx = ci * c1 - si * s1;

          a0 = mandKPi * sz; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sKz = si * c1 + ci * s1, cKz = ci * c1 - si * s1;

          a0 = mandKPi * sx; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sKx = si * c1 + ci * s1, cKx = ci * c1 - si * s1;

          a0 = mPi * sz - mandPh; k0 = floor(a0 * invRadians + 0.5); idx0 = k0 & sampleMask; d0 = a0 - k0 * radians; d2 = d0 * d0;
          c1 = 1 - d2 * 0.5; s1 = d0 * (1 - d2 * inv6); si = sine[idx0]; ci = sine[idx0 + quarter];
          const sMz = si * c1 + ci * s1, cMz = ci * c1 - si * s1;

          f0 = cMx * cKz - cKx * cMz;
          if (step === 2) break;
          const gx = -mPi * sMx * cKz + mandKPi * sKx * cMz;
          const gz = -mandKPi * cMx * sKz + mPi * cKx * sMz;
          const g2 = gx * gx + gz * gz + 0.15;
          const mv = (f0 / g2) * 0.22;
          sx = max(-1, min(1, sx - mv));
          sz = max(-1, min(1, sz - mv));
        }
        const yCol = (w - 0.5) * 2 * halfHPlate;
        const standing = cos(yCol * (3 + m * 0.8) + phase * 1.4);
        wave = standing;
        x = sx * plateS + 0.045 * amp * standing * sin(sz * 4);
        z = sz * plateS + 0.045 * amp * standing * cos(sx * 4);
        y = yCol;
        const onNode = 1 / (0.06 + f0 * f0 * 65);
        intensity = 0.22 * onNode * (0.45 + 0.85 * standing * standing);
        hue = baseHue + accentShift + hueSpan * 0.22 * (yCol / halfHPlate);
      } else {
        // Luminous square resonator frame edges.
        const top = (i & 1) ? 1 : -1;
        const edge = (i >> 1) & 3;
        const pEdge = (u - 0.5) * 2 * plateS;
        if (edge === 0) { x = pEdge; z = plateS; }
        else if (edge === 1) { x = pEdge; z = -plateS; }
        else if (edge === 2) { x = plateS; z = pEdge; }
        else { x = -plateS; z = pEdge; }
        y = top * halfHPlate;
        intensity = 0.55 + 0.75 * pow3(0.5 + 0.5 * cos(pEdge * 5 + phase));
        hue = baseHue + accentShift * 0.5;
      }

    } else if (id === 'cathedral') {
      // ── CATHEDRAL OF ECHOES: endless Gothic ribbed vault + mirror floor + rose window ──
      const spanZ = 8.8;
      if (frac < 0.86) {
        const isReflect = frac >= 0.62;
        const zWrap = ((v * spanZ - phase * 0.72) % spanZ + spanZ) % spanZ;
        z = zWrap - 1.4;
        const sArc = 2 * u - 1;
        const absS = abs(sArc);
        const signS = sArc < 0 ? -1 : 1;
        const ang = absS * 1.50;
        let vx = signS * (1.32 * sin(ang) - 0.15 * absS * (1 - absS));
        let vy = 1.42 * cos(ang) + 0.36 * (1 - absS) * (1 - absS) - 0.30;
        const bay = cos(z * 3.85);
        const rib = pow10(abs(bay));
        const lancet = pow6(abs(cos(sArc * m * Math.PI * 0.5)));
        wave = sin(m * sArc * Math.PI + phase) * cos(z * 1.9 - phase * 0.75)
             + over * 0.38 * cos((m + 2) * sArc * Math.PI - z * 3.85 + phase * 0.4);
        // Keep primary structural Gothic ribs crisp & monumental while bays shimmer.
        const radialDisp = 1 + amp * 0.08 * wave * (1 - 0.65 * rib) + 0.055 * rib;
        vx *= radialDisp;
        vy = (vy + 0.30) * radialDisp - 0.30;
        const distFade = exp(-max(0, z - 0.8) * 0.23) * min(1, (z + 1.35) * 1.6);
        if (isReflect) {
          const floorY = -0.78;
          const ripple = 0.045 * amp * sin(z * 7.5 - phase * 2.4 + vx * 3.8);
          x = vx + ripple;
          y = floorY - (vy - floorY) * 0.74 + 0.018 * cos(z * 11 - phase * 3);
          intensity = distFade * (0.22 + 0.82 * rib + 0.32 * lancet);
          hue = baseHue - 12 + hueSpan * (0.28 * sin(wave * 1.4 + z * 0.25));
        } else {
          x = vx; y = vy;
          intensity = distFade * (0.28 + 1.65 * rib + 0.56 * lancet * (0.5 + 0.5 * order));
          hue = baseHue + hueSpan * (0.34 * sin(wave * 1.6 + 0.35 * z)) + accentShift * rib * 0.7;
        }
      } else if (frac < 0.94) {
        const r = 0.14 + 1.15 * sqrt(u);
        const petal = cos(m * b + phase * 0.45) * cos(r * 5.2 - phase * 0.8)
                    + over * 0.42 * cos((2 * m) * b - phase * 0.6);
        wave = petal;
        x = r * cos(b); y = r * sin(b) + 0.22; z = 6.2 + 0.16 * amp * petal;
        const ring = pow8(abs(cos(r * 4.5)));
        intensity = 0.6 + 1.65 * ring + 0.85 / (0.25 + petal * petal * 12);
        hue = baseHue + accentShift * 0.75 + hueSpan * (0.32 * (r - 0.6));
      } else {
        const zWrap = ((w * spanZ - phase * 0.45) % spanZ + spanZ) % spanZ;
        z = zWrap - 1.0;
        x = (u - 0.5) * 2.1 + 0.18 * sin(phase * 0.8 + v * 12);
        y = ((v + phase * 0.11) % 1) * 2.15 - 0.76;
        const distFade = exp(-max(0, z - 0.5) * 0.22);
        intensity = distFade * (0.5 + 0.95 * pow5(0.5 + 0.5 * sin(phase * 2.2 + u * 31)));
        hue = baseHue + accentShift;
      }

    } else if (id === 'aurora') {
      // ── AURORA VEIL: full-widescreen 3D vertical-ray magnetospheric curtains ──
      if (frac < 0.91) {
        const band = i % 3;
        const sPos = (u - 0.5) * 6.6;
        const bandZ = -0.75 + band * 1.02;
        const fold = 0.62 * sin(0.72 * sPos + phase * 0.42 + band * 1.9)
                   + 0.32 * cos(1.55 * sPos - phase * 0.56 + band * 0.9)
                   + over * 0.24 * sin((0.5 + m * 0.35) * sPos + phase * 0.82);
        const rayFreq = 4.6 + m * 1.45;
        const ray = 0.5 + 0.5 * sin(sPos * rayFreq + phase * 1.35 + band * 2.1)
                  * cos(sPos * 2.4 - phase * 0.85 + band);
        wave = fold;
        const h = v * v;
        const baseCurve = -0.44 + band * 0.14 + 0.22 * sin(0.58 * sPos - phase * 0.32 + band * 1.4) + amp * 0.24 * fold;
        const rayHeight = (1.10 + 1.05 * ray) * (0.62 + 0.58 * amp);
        x = sPos + 0.28 * cos(1.05 * sPos + phase * 0.34 + band) + dust * 0.025;
        y = baseCurve + h * rayHeight;
        z = bandZ + amp * 0.84 * fold;
        const rimGlow = exp(-h * 3.2);
        const rayCol = 0.32 + 1.60 * pow(ray, 2.3 + order * 1.5);
        const edgeFade = exp(-sPos * sPos * 0.06);
        intensity = edgeFade * (0.14 + rimGlow * 1.45 + (1 - h) * 0.6) * rayCol * (band === 1 ? 1.1 : 0.86);
        // Emerald-aqua lower ionization edge ascending smoothly into sapphire, violet & crimson tips.
        hue = baseHue + hueSpan * (h * 1.05 + 0.08 * sin(sPos * 0.8 + phase * 0.3)) + (band - 1) * 12;
      } else {
        x = (u - 0.5) * 7.4;
        y = (v - 0.5) * 4.4;
        z = 2.6 + w * 2.4;
        const twinkle = pow5(0.5 + 0.5 * sin(phase * 2.6 + u * 73 + v * 41));
        intensity = 0.32 + 1.35 * twinkle;
        hue = baseHue + accentShift * (w - 0.3);
      }

    } else if (id === 'magnetar') {
      // ── MAGNETAR: sweeping 3D dipole magnetic flux arches, eclipse corona & polar jets ──
      if (frac < 0.72) {
        const theta = 0.14 + u * (Math.PI - 0.28);
        const st = sin(theta), ct = cos(theta);
        const numShells = 5;
        const qL = (floor(w * numShells) + 0.5) / numShells;
        const lMix = w * (1 - 0.74 * order) + qL * (0.74 * order);
        const L = 0.78 + lMix * 1.62;
        const numArcs = max(8, Math.round(m) * 3);
        const qPhi = (floor(v * numArcs) + 0.5) / numArcs;
        const phiBase = (v * (1 - 0.76 * order) + qPhi * (0.76 * order)) * tau;
        const twist = 0.56 * ct * (1 + 0.32 * sin(phase * 0.55)) + phase * 0.22;
        const phi = phiBase + twist;
        wave = sin((2.4 + m * 1.4) * theta - phase * 1.9 + phiBase * 2)
             + over * 0.42 * cos((4 + m * 2.0) * theta + phase * 1.25 - phiBase * 3);
        const r = L * st * st * (1 + amp * 0.14 * wave) + dust * 0.01;
        x = r * st * cos(phi); y = r * ct; z = r * st * sin(phi);
        const alfven = pow(0.5 + 0.5 * sin((2.4 + m * 1.4) * theta - phase * 1.9 + phiBase * 2), 2.5);
        const polarBoost = 0.65 + 0.95 * ct * ct;
        intensity = (0.42 + 1.35 * alfven) * polarBoost * (1.2 - 0.32 * lMix);
        hue = baseHue + hueSpan * (0.38 * ct + 0.22 * sin(wave * 1.5)) + accentShift * alfven * 0.75;
      } else if (frac < 0.87) {
        const isRim = frac < 0.77;
        const r = isRim ? (0.34 + 0.035 * w) : (0.42 + 1.18 * pow(u, 0.72));
        const spiral = cos(m * a - 6.2 * r + phase * 1.5) + over * 0.4 * sin((m + 2) * a + 4 * r - phase);
        wave = spiral;
        const ang = a + phase * (0.36 / (0.3 + r));
        x = r * cos(ang); z = r * sin(ang);
        y = isRim ? (0.025 * sin(m * a + phase)) : (amp * 0.15 * spiral * (r - 0.3) + dust * 0.012);
        intensity = isRim
          ? (1.15 + 1.25 * pow3(0.5 + 0.5 * cos(m * a + phase)))
          : ((0.24 + 0.95 * pow3(0.5 + 0.5 * spiral)) * exp(-(r - 0.4) * 0.65));
        hue = baseHue + accentShift + hueSpan * (0.22 * spiral);
      } else {
        const pole = (i & 1) ? 1 : -1;
        const h = 0.32 + 1.72 * v;
        const helix = a + h * 4.5 * pole - phase * 2.6;
        wave = sin(h * 7.5 - phase * 3.1 + a);
        const rJet = (0.032 + 0.12 * pow(h, 1.25)) * (1 + 0.25 * amp * wave);
        x = rJet * cos(helix); y = pole * h; z = rJet * sin(helix);
        const fade = exp(-h * 0.7) * min(1, (h - 0.25) * 4);
        intensity = fade * (0.58 + 1.45 * pow4(0.5 + 0.5 * wave));
        hue = baseHue + accentShift * 0.95 + hueSpan * 0.18 * (h - 1);
      }

    } else if (id === 'horizon') {
      // ── EVENT HORIZON: relativistic photon ring, Einstein halo & gravitational-wave spiral ──
      if (frac < 0.24) {
        // Blazing asymmetric Doppler-beamed photon ring framing the dark singularity shadow.
        const r = 0.46 + 0.055 * pow(v, 1.8) + 0.018 * amp * sin(m * a - phase * 2.2);
        x = r * cos(a); y = r * sin(a); z = 0.02 * sin(a * 3 + phase);
        const doppler = 0.45 + 1.55 * pow(max(0, 0.5 - 0.5 * cos(a + 0.35)), 1.6);
        intensity = doppler * (1.05 + 0.85 * exp(-v * 6));
        hue = baseHue + hueSpan * (0.28 * (0.5 - 0.5 * cos(a)));
      } else if (frac < 0.44) {
        // Gravitationally lensed upper & lower Einstein halo arches bending accretion light over poles.
        const top = (i & 1) ? 1 : -1;
        const ang = u * Math.PI;
        const r = 0.48 + 0.44 * pow(v, 1.5) * sin(ang);
        const bend = sin(ang);
        x = r * cos(ang);
        y = top * (0.46 + (r - 0.46) * 0.95) * pow(bend + 1e-4, 0.45);
        z = -0.35 * (1 - bend) + 0.06 * amp * sin(m * ang - phase * 1.4);
        const doppler = 0.55 + 1.15 * pow(max(0, 0.5 - 0.5 * cos(ang + 0.2)), 1.5);
        intensity = doppler * exp(-v * 2.4) * (0.45 + 0.85 * bend);
        hue = baseHue + hueSpan * (0.22 * (v - 0.5));
      } else if (frac < 0.88) {
        // Sweeping quadrupole gravitational-wave spiral & warped accretion disc.
        const r = 0.50 + 1.85 * pow(u, 0.82);
        const ang = b + phase * (0.42 / (0.35 + r * 0.7));
        const strain = cos(2 * ang - (4.8 + m * 0.6) * r + phase * 2.2)
                     + over * 0.42 * cos(4 * ang - 8.2 * r + phase * 3.1);
        wave = strain;
        const rMod = r * (1 + 0.07 * amp * strain);
        x = rMod * cos(ang);
        z = rMod * sin(ang);
        y = 0.11 * amp * strain * exp(-r * 0.38) + dust * 0.015;
        const doppler = 0.55 + 0.95 * pow(max(0, 0.5 - 0.5 * cos(ang + 0.3)), 1.4);
        const spiralRidge = pow(max(0, 0.5 + 0.42 * strain), 2.2 + order * 1.4);
        const innerGlow = exp(-(r - 0.5) * 0.92);
        intensity = doppler * (0.20 + 1.35 * spiralRidge) * (0.32 + 1.25 * innerGlow);
        hue = baseHue + hueSpan * (0.35 * strain) + accentShift * min(1, max(0, (r - 1.15) * 0.75));
      } else {
        // Background starfield deflected around the Einstein radius.
        const rawX = (u - 0.5) * 5.2;
        const rawY = (v - 0.5) * 3.8;
        const d = sqrt(rawX * rawX + rawY * rawY) + 1e-4;
        const deflect = 0.24 / (d + 0.22);
        x = rawX * (1 + deflect);
        y = rawY * (1 + deflect);
        z = 2.4 + w * 2.0;
        const twinkle = pow5(0.5 + 0.5 * sin(phase * 2.2 + u * 67 + v * 43));
        intensity = (d < 0.44 ? 0 : 0.35 + 1.1 * twinkle);
        hue = baseHue + accentShift;
      }

    } else if (id === 'mystify') {
      // ── MYSTIFY: luminous homage to Windows 'Mystify Your Mind' with harmonic edge resonance ──
      const cycleHue = phase * 16;
      if (frac < 0.88) {
        const poly = i & 1;
        const echo = floor(w * mystEchoes);
        const edge = floor(v * mystVerts);
        const edgeNext = (edge + 1) % mystVerts;
        const baseIdx = (poly * mystEchoes + echo) * mystMaxV;
        const i0 = (baseIdx + edge) * 3;
        const i1 = (baseIdx + edgeNext) * 3;
        const x0 = mystV[i0], y0 = mystV[i0 + 1], z0 = mystV[i0 + 2];
        const x1 = mystV[i1], y1 = mystV[i1 + 1], z1 = mystV[i1 + 2];
        // Continuous parameter along each straight polygon edge + gentle harmonic bow.
        const sEdge = u;
        const bow = amp * 0.14 * sin(sEdge * Math.PI) * sin(sEdge * (m * 2) * Math.PI + phase * 1.4 + poly * 2);
        const ex = x1 - x0, ey = y1 - y0;
        const eLen = sqrt(ex * ex + ey * ey) + 1e-4;
        x = x0 + ex * sEdge - (ey / eLen) * bow;
        y = y0 + ey * sEdge + (ex / eLen) * bow;
        z = z0 + (z1 - z0) * sEdge + 0.04 * over * sin(sEdge * tau + phase);
        // Classic Mystify crisp leading polygon with smoothly fading accordion trail echoes.
        const echoFade = pow(1 - echo / mystEchoes, 1.35);
        const cornerGlow = 1 + 0.55 * pow6(abs(sEdge - 0.5) * 2);
        intensity = (0.34 + 1.35 * echoFade) * cornerGlow * (echo === 0 ? 1.45 : 0.85);
        hue = baseHue + cycleHue + (poly ? accentShift : 0)
            + hueSpan * (0.45 * (echo / mystEchoes) + 0.16 * (sEdge - 0.5));
      } else {
        // Incandescent vertex sparks & subtle wall-ricochet glints on the leading polygons.
        const poly = i & 1;
        const vert = (i >> 1) % mystVerts;
        const vi = (poly * mystEchoes * mystMaxV + vert) * 3;
        const vx = mystV[vi], vy = mystV[vi + 1], vz = mystV[vi + 2];
        const rad = 0.015 + 0.065 * pow(u, 2.2);
        x = vx + rad * cos(b);
        y = vy + rad * sin(b);
        z = vz;
        intensity = 0.65 + 1.6 * exp(-u * 5);
        hue = baseHue + cycleHue + (poly ? accentShift : 0);
      }

    } else if (id === 'lissajous') {
      // ── LISSAJOUS RELIC: 3D Frenet-twisted braided harmonic ribbon with rational locking ──
      const isGhost = frac >= 0.78 && frac < 0.92;
      const isSpark = frac >= 0.92;
      const sCurve = tau * u * 2;
      const pOff = isGhost ? 1.05 : 0;
      const p1 = phase * 0.44 + pOff;
      const p2 = phase * 0.31 + 1.15 - pOff * 0.7;
      const p3 = -phase * 0.27 + 2.25 + pOff * 0.5;
      const cx0 = 1.20 * sin(lissP * sCurve + p1);
      const cy0 = 1.04 * sin(lissQ * sCurve + p2);
      const cz0 = 0.96 * sin(lissR * sCurve + p3);
      if (isSpark) {
        const spread = 0.18 + (1 - lissLock) * 0.95 * amp;
        const spA = tau * v, spB = tau * w;
        x = cx0 + spread * cos(spA) * sin(spB);
        y = cy0 + spread * sin(spA) * sin(spB);
        z = cz0 + spread * cos(spB);
        intensity = 0.38 + 1.0 * pow5(0.5 + 0.5 * sin(phase * 2.4 + u * 53));
        hue = baseHue + accentShift + hueSpan * 0.35 * (w - 0.5);
      } else {
        const tx = 1.20 * lissP * cos(lissP * sCurve + p1);
        const ty = 1.04 * lissQ * cos(lissQ * sCurve + p2);
        const tz = 0.96 * lissR * cos(lissR * sCurve + p3);
        const tLen = sqrt(tx * tx + ty * ty + tz * tz) + 1e-5;
        const ux = tx / tLen, uy = ty / tLen, uz = tz / tLen;
        let nx = uz, ny = 0, nz = -ux;
        let nLen = sqrt(nx * nx + nz * nz);
        if (nLen < 0.08) { nx = 0; ny = -uz; nz = uy; nLen = sqrt(ny * ny + nz * nz) + 1e-5; }
        nx /= nLen; ny /= nLen; nz /= nLen;
        const bx = uy * nz - uz * ny, by = uz * nx - ux * nz, bz = ux * ny - uy * nx;

        const twist = (lissP + lissQ) * sCurve * 0.5 + phase * 0.65;
        const ct = cos(twist), st = sin(twist);
        const ribWidth = (isGhost ? 0.11 : 0.24) * (0.45 + 0.75 * amp);
        const vEdge = (v - 0.5) * 2;
        wave = sin((lissP + lissR) * sCurve - phase * 1.1) + over * 0.45 * cos((2 * lissQ) * sCurve + phase);
        const off = vEdge * ribWidth * (1 + 0.24 * over * wave);
        const arch = (1 - vEdge * vEdge) * 0.06 * amp * sin(sCurve * m + phase);
        x = cx0 + (nx * ct + bx * st) * off + (bx * ct - nx * st) * arch;
        y = cy0 + (ny * ct + by * st) * off + (by * ct - ny * st) * arch;
        z = cz0 + (nz * ct + bz * st) * off + (bz * ct - nz * st) * arch;

        const edgeGlow = pow4(abs(vEdge));
        const lockBoost = 0.78 + 0.58 * lissLock;
        intensity = (isGhost ? 0.52 : 0.34 + 1.55 * edgeGlow * (0.4 + 0.6 * order)) * lockBoost;
        hue = baseHue + (isGhost ? accentShift : hueSpan * (0.38 * sin(sCurve * 0.5 + phase * 0.25) + 0.22 * vEdge))
            + (isGhost ? 0 : accentShift * edgeGlow * 0.65);
      }

    } else if (id === 'calyx') {
      // ── ABYSSAL CALYX: hyperbolic minimal-surface bioluminescent lotus portal ──
      if (frac < 0.68) {
        const rho = 0.18 + 1.32 * pow(u, 0.74);
        const radialW = sin(rho * 5.2 - phase * 1.45) * cos(calP * b + phase * 0.35);
        const overW = over * 0.42 * cos(rho * 9.2 + phase * 1.05) * sin((2 * calP) * b - phase * 0.48);
        wave = radialW + overW;
        const flare = rho * (1 + 0.24 * amp * cos(calP * b + 0.45 * rho - phase * 0.38) + 0.11 * amp * wave);
        const curl = 0.15 * amp * pow(rho, 2.15);
        x = flare * cos(b) - curl * cos((calP - 1) * b - phase * 0.28);
        y = flare * sin(b) + curl * sin((calP - 1) * b - phase * 0.28);
        z = -0.80 * log(rho + 0.28) + 0.32 * amp * rho * sin(calP * b + phase * 0.42) + 0.18 * amp * wave;
        const vein = pow8(abs(cos(calP * 2 * b + 0.25 * rho)));
        const rimGlow = exp(-pow(rho - 1.38, 2) * 14);
        const throatGlow = exp(-rho * 2.1);
        intensity = (0.24 + 0.95 * vein * (0.35 + 0.65 * order) + 1.1 * rimGlow + 0.85 * throatGlow)
                  * (0.65 + 0.55 * (0.5 + 0.5 * sin(rho * 5.2 - phase * 1.45)));
        hue = baseHue + hueSpan * ((rho / 1.5 - 0.5) * 0.85 + 0.18 * sin(wave * 1.7));
      } else if (frac < 0.88) {
        const rho = 0.10 + 0.64 * pow(u, 0.78);
        const pIn = calP + 1;
        wave = cos(rho * 7.8 + phase * 1.7) * sin(pIn * b - phase * 0.55);
        const r = rho * (1 + 0.28 * amp * sin(pIn * b - phase * 0.5) + 0.12 * amp * wave);
        x = r * cos(b); y = r * sin(b);
        z = -0.62 * log(rho + 0.24) - 0.18 + 0.22 * amp * wave;
        const crest = pow4(0.5 + 0.5 * cos(pIn * b - phase * 0.5));
        intensity = 0.45 + 1.45 * crest + 0.65 * exp(-pow(rho - 0.66, 2) * 28);
        hue = baseHue + accentShift + hueSpan * (0.24 * wave - 0.18 * (rho - 0.35));
      } else {
        const prog = (w + phase * 0.08) % 1;
        const rho = 0.14 + prog * 1.45;
        const ang = b + prog * 2.2 - phase * 0.22;
        x = rho * cos(ang) + 0.08 * sin(phase + u * 19);
        y = rho * sin(ang) + 0.08 * cos(phase + v * 17);
        z = -1.05 + prog * 2.35;
        intensity = (0.32 + 1.15 * pow5(0.5 + 0.5 * sin(phase * 2.1 + u * 43))) * sin(prog * Math.PI);
        hue = baseHue + accentShift * 0.7 + hueSpan * 0.32 * (prog - 0.5);
      }

    } else if (id === 'attractor') {
      // ── STRANGE ATTRACTOR: Aizawa-inspired sculpted phase-flow vortex manifold ──
      if (frac < 0.78) {
        // Streamlines plunge through the narrow central core, flare into a chalice shell, and curl back.
        const numLines = max(8, Math.round(m) * 4);
        const qLine = (floor(v * numLines) + 0.5) / numLines;
        const linePhi = (v * (1 - 0.72 * order) + qLine * (0.72 * order)) * tau;
        const sFlow = (a + phase * 0.72) % tau; // continuous circulation along each vortex loop
        const shell = 0.72 + 0.48 * w;
        const cs = cos(sFlow), ss = sin(sFlow);
        // Sculpted horn-torus / Aizawa apple profile: narrow central chimney, flared crown.
        const radProfile = shell * (0.64 + 0.62 * cs + 0.14 * cos(2 * sFlow));
        const yProfile = shell * (0.98 * ss + 0.22 * sin(2 * sFlow));
        const swirl = linePhi + 1.65 * sFlow + 0.45 * amp * sin(m * sFlow - phase * 0.8);
        wave = sin((m + 1) * sFlow + 2 * linePhi - phase * 1.3) + over * 0.4 * cos((2 * m) * sFlow - 3 * linePhi);
        const r = max(0.06, radProfile * (1 + 0.13 * amp * wave));
        x = r * cos(swirl);
        z = r * sin(swirl);
        y = yProfile + 0.10 * amp * wave;
        const packet = pow3(0.5 + 0.5 * sin(sFlow * 3 - phase * 2.2 + linePhi * 2));
        const chimneyBoost = 0.68 + 0.95 * exp(-r * 2.2);
        intensity = (0.42 + 1.25 * packet) * chimneyBoost;
        hue = baseHue + hueSpan * (0.40 * ss + 0.22 * sin(wave * 1.5)) + accentShift * exp(-r * 3.0);
      } else if (frac < 0.90) {
        // Incandescent helical axial core plunging through the attractor chimney.
        const h = (u - 0.5) * 2.45;
        const ang = h * (4.5 + m * 0.5) - phase * 2.4 + b;
        const r = 0.05 + 0.12 * h * h + 0.03 * amp * sin(h * 7 - phase * 2);
        x = r * cos(ang); y = h; z = r * sin(ang);
        intensity = (0.55 + 1.35 * pow4(0.5 + 0.5 * sin(h * 6 - phase * 2.6))) * exp(-h * h * 0.45);
        hue = baseHue + accentShift + hueSpan * 0.18 * h;
      } else {
        const r = 1.35 + 0.78 * w;
        const ang = a + phase * 0.15;
        x = r * cos(ang); z = r * sin(ang); y = (v - 0.5) * 2.1;
        intensity = 0.28 + 0.85 * pow5(0.5 + 0.5 * sin(phase * 1.8 + u * 47));
        hue = baseHue + hueSpan * (v - 0.5);
      }

    } else if (id === 'pendulum') {
      // Equally spaced frequencies move into and out of alignment.
      const count = 12 + m*3, j = i % count;
      const lane = j / (count-1) - 0.5;
      const angle = (0.42 + amp) * sin(phase * (1.35 + 0.042*j));
      const bob = frac < 0.62;
      const length = (bob ? 1 : u) * (1.5 - 0.24*lane);
      const radius = bob ? 0.065 * sqrt(u) : 0.004 + 0.016 * (1-order);
      x = lane*3.35 + radius*cos(b);
      y = 0.83 - length*cos(angle) + radius*sin(b);
      z = length*sin(angle) + over*0.04*sin(m*u*Math.PI)*cos(phase+j);
      intensity = bob ? 0.48 + 1.5*pow4(cos(angle)) : 0.2 + 0.26*u;
      hue = baseHue + lane*hueSpan + (bob ? 0 : accentShift);

    } else if (id === 'tides') {
      // Two orbiting wave sources share a membrane. Their path difference
      // determines whether the fronts reinforce or cancel at each point.
      x = 3.7*(u-0.5); y = 2.65*(v-0.5);
      const dx = 0.78*cos(phase*0.43), dy = 0.56*sin(phase*0.43);
      const l = sqrt((x-dx)**2+(y-dy)**2), r = sqrt((x+dx)**2+(y+dy)**2);
      const k = 5 + 1.8*m;
      wave = 0.5*(sin(k*l-2*phase)+sin(k*r-2*phase+over*sin(phase)));
      z = amp*0.45*wave;
      const edge = max(0, 1 - x*x*0.26 - y*y*0.52);
      intensity = edge*(0.1 + 3*pow4(wave) + order/(0.09+70*wave*wave));
      hue = baseHue + hueSpan*wave*0.42 + accentShift*l/(l+r);

    } else if (id === 'firewheel') {
      const angle = a + phase*0.28;
      const lobes = m*a - phase*0.8;
      const flame = 0.5 + 0.5*cos(lobes+v*3.5);
      const r = 0.36 + 0.63*v + amp*0.54*flame + 0.06*over*sin(3*lobes+phase);
      x = r*cos(angle); y = r*sin(angle);
      z = 0.22*sin(lobes+v*4) + 0.13*cos(3*a-phase);
      intensity = 0.13 + 1.8*pow6(flame) + order*pow8(1-v);
      hue = baseHue + hueSpan*(v-0.5) + accentShift*flame;

    } else if (id === 'passage') {
      const k = (i % (clusters.length/4))*4;
      const pulse = 0.5 + 0.5*sin(phase*3 + clusters[k+2]*1.7);
      const h = 2*v-1, radius = (0.09 + 0.24*pulse) * (0.1 + (1-order)*w + order*pow3(w));
      const shell = sqrt(1-h*h)*radius;
      x = clusters[k] + shell*cos(a);
      y = clusters[k+1] + shell*sin(a);
      z = clusters[k+2] + radius*h;
      intensity = clusters[k+3]*(0.18 + 1.9*pulse)*(1-0.7*w);
      hue = baseHue + hueSpan*(seeds[k+1]-0.5) + accentShift*over*w;

    } else if (id === 'glacier') {
      // A moving relief map with narrow bands following its contours.
      x = (u-0.5)*8;
      const progress = (v + phase*0.065) % 1;
      z = 5.6 - 7.15*progress;
      wave = sin(x*m*0.51 + z + phase)*cos(z*2.3 - x + phase*0.35)
           + over*0.44*cos(5*x+3*z+phase);
      y = amp*(wave*0.66 + 0.26*sin(x*3-z)) - 0.42;
      const ridge = pow8(cos(12*y+phase));
      intensity = (0.18 + 2.2*order*ridge) * min(1, progress*12, (1-progress)*15);
      hue = baseHue + hueSpan*y*0.46 + accentShift*ridge;

    } else if (id === 'medusa') {
      const beat = sin(phase*1.65);
      const bell = frac < 0.54;
      const j = floor(u*(12+2*m));
      const angle = bell ? a : tau*j/(12+2*m) + 0.7*v;
      const rim = (0.82+amp*0.15*beat)*(1 + over*0.09*cos(m*angle));
      const r = bell ? rim*sin(v*1.65) : rim*(0.85-0.55*v) + 0.025*dust;
      const flutter = amp*0.13*sin(10*v-phase*2+j);
      x = r*cos(angle) + (bell ? 0 : v*(0.28*sin(phase+5*v)+flutter));
      y = 0.26 + (bell ? 0.66*cos(v*1.65) : -1.62*v) + 0.1*beat;
      z = r*sin(angle) + (bell ? 0 : v*flutter);
      intensity = bell ? 0.46 + order*pow6(cos(m*angle*0.5)) : (1-v)*(0.35+0.8*pow4(cos(8*v-phase)));
      hue = baseHue + hueSpan*(v-0.5) + (bell ? 0 : accentShift*(1-v));
    } else {
      // ── VORTEX SPIRE: ascending double-helix acoustic tower with vibrating harmonic harp rungs ──
      const hSpan = 2.95;
      if (frac < 0.56) {
        const strand = (i & 1) ? 0 : Math.PI;
        const yPos = (u - 0.5) * hSpan;
        const taper = 0.42 + 0.56 * (0.5 + 0.5 * cos(yPos * 0.92 - phase * 0.25));
        const ang = yPos * (2.2 + m * 0.25) + strand + phase * 0.65;
        wave = sin(yPos * (m * 1.6) - phase * 1.6) + over * 0.4 * cos(yPos * 7.5 + phase);
        const ribOff = (v - 0.5) * 0.20 * (0.5 + 0.5 * amp);
        const rad = taper * (1 + 0.14 * amp * wave) + ribOff * 0.4;
        x = rad * cos(ang);
        z = rad * sin(ang);
        y = yPos + ribOff;
        const edgeGlow = pow3(abs(v - 0.5) * 2);
        const endFade = exp(-pow4(yPos / 1.48) * 1.6);
        intensity = endFade * (0.34 + 1.35 * edgeGlow + 0.55 * pow3(0.5 + 0.5 * wave));
        hue = baseHue + hueSpan * (0.36 * (yPos / 1.5) + 0.2 * sin(ang));
      } else if (frac < 0.86) {
        // Vibrating horizontal harmonic harp-strings bridging across the twin helices.
        const numRungs = max(10, Math.round(m) * 4);
        const rungIdx = floor(v * numRungs);
        const yPos = ((rungIdx + 0.5) / numRungs - 0.5) * (hSpan * 0.92);
        const taper = 0.42 + 0.56 * (0.5 + 0.5 * cos(yPos * 0.92 - phase * 0.25));
        const ang = yPos * (2.2 + m * 0.25) + phase * 0.65;
        const xA = taper * cos(ang), zA = taper * sin(ang);
        const sRung = u; // [0, 1] across the bridge
        const harmonic = 1 + (rungIdx % 3);
        const pluck = sin(sRung * Math.PI * harmonic) * cos(phase * (2.1 + 0.35 * harmonic) + rungIdx * 0.7);
        const vib = 0.16 * amp * pluck * sin(sRung * Math.PI);
        x = xA * (1 - 2 * sRung) - sin(ang) * vib * 0.45;
        z = zA * (1 - 2 * sRung) + cos(ang) * vib * 0.45;
        y = yPos + vib;
        const endFade = exp(-pow4(yPos / 1.48) * 1.6);
        intensity = endFade * (0.45 + 1.4 * abs(pluck) * (0.4 + 0.6 * order));
        hue = baseHue + accentShift + hueSpan * (0.24 * (sRung - 0.5) + 0.18 * (yPos / 1.5));
      } else {
        // Spiraling ethereal mist motes ascending around the acoustic spire.
        const prog = (w + phase * 0.07) % 1;
        const yPos = (prog - 0.5) * hSpan;
        const r = 0.95 + 0.75 * u;
        const ang = b + prog * 3.8 + phase * 0.25;
        x = r * cos(ang); z = r * sin(ang); y = yPos;
        intensity = (0.28 + 0.95 * pow5(0.5 + 0.5 * sin(phase * 2 + u * 41))) * sin(prog * Math.PI);
        hue = baseHue + accentShift * 0.4 + hueSpan * (prog - 0.5);
      }
    }

    // 3D rotation & perspective projection.
    const rx = r00 * x + r01 * y + r02 * z;
    const ry = r10 * x + r11 * y + r12 * z;
    const rz = r20 * x + r21 * y + r22 * z;
    const depth = camZ + rz;
    const o = i * 2;
    if (depth < 0.16) {
      previous[o] = 0;
      continue;
    }
    const scale = lens / depth;
    const sx = halfW + rx * scale;
    const sy = halfH - (ry + dust * jitter) * scale;
    if (sx < 2 || sy < 2 || sx > width - 3 || sy > height - 3) {
      previous[o] = 0;
      continue;
    }
    let px = previous[o], py = previous[o + 1];
    if (fresh || !px || abs(px - sx) + abs(py - sy) > jumpLimit) {
      px = sx; py = sy;
    }
    previous[o] = sx;
    previous[o + 1] = sy;

    const dDelta = (depth - focalZ) * depthSpread;
    const dof = 1 / (1 + depthStrength * dDelta * dDelta);
    const nearFade = min(1, (depth - 0.16) * 1.8);
    const energy = exposure * intensity * dof * nearFade;
    if (!Number.isFinite(energy) || energy <= 1e-5) continue;

    if (gpu) {
      vertices[n++] = sx; vertices[n++] = sy; vertices[n++] = hue;
      vertices[n++] = energy; vertices[n++] = px; vertices[n++] = py;
    } else {
      softwareStroke(sx, sy, px, py, hue, energy);
    }
  }

  if (gpu) {
    gpu.render(vertices, n, center, neighbor, {
      bloom: s.bloom / 72,
      whiteFloor,
      grain: grainAmount,
      veil: veilAmount,
      toneMode: toneIndex,
      dt
    });
  } else {
    tonemapToImageData(light, pixels, words, {
      toneMode: toneIndex,
      grain: grainAmount,
      seed: frameCount
    });
    ctx.putImageData(pixels, 0, 0);
  }
  frameCount++;
  fresh = pending = false;
}

let last;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = min(0.1, (now - (last ?? now)) / 1000);
  last = now;
  if (paused && !pending) return;
  if (!paused) {
    time += dt * settings.speed / 100;
    age += dt;
    if (cycle.checked && age >= settings.duration) choose(index + 1);
  }
  draw(dt);
}

choose(max(0, scenes.findIndex(p => p.name === saved?.theme)));
resize();
requestAnimationFrame(frame);

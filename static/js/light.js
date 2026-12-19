import { forms } from './light-forms.js';
import { presets, orbDistTypes, starPatterns, colorSchemes } from './light-presets.js';
import { createRenderer } from './gravity-renderer.js';
import { wheel, fillWheel, diffuseLight, tonemapToImageData, appendFields, setupConfigurator } from './mbss-shell.js';

const canvas = document.querySelector('canvas');
const gpuCanvas = canvas.cloneNode();
let gpu;
let cachedRenderer;
let vertices;
let vertexLength = 0;
const context = canvas.getContext('2d', { alpha: false });
const settingsButton = document.querySelector('#settings');
const settingsDialog = document.querySelector('dialog');
const form = document.querySelector('form');
const pauseButton = document.querySelector('#pause');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'lab-mbss-light';
const tau = 2 * Math.PI;
const maxParticles = 99999;
const maxOrbs = 999;
const maxSplinePts = 99;

let paused = motionPreference.matches;
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  // Local storage is optional.
}

let active = presets.findIndex(p => p.name === saved.theme);
if (active < 0) active = 0;
const overrides = saved.overrides && typeof saved.overrides === 'object' ? saved.overrides : {};
form.elements.cycle.checked = saved.cycle ?? (!saved.theme || saved.theme === 'cycle');
const defaultTps = 20;
let tps = Number.isInteger(saved.tps) ? saved.tps : defaultTps;
const renderer = form.elements.renderer;
renderer.value = saved.renderer || 'auto';
if (!renderer.value) renderer.value = 'auto';
const resolution = form.elements.resolution;
resolution.value = saved.resolution || '960';
if (!resolution.value) resolution.value = '960';

// Populate grouped preset selector.
const groups = new Map();
for (const preset of presets) {
  let optgroup = groups.get(preset.group);
  if (!optgroup) {
    optgroup = document.createElement('optgroup');
    optgroup.label = preset.group;
    groups.set(preset.group, optgroup);
    form.elements.theme.append(optgroup);
  }
  optgroup.append(new Option(preset.name, preset.name));
}

const fields = new Map();
const addFields = (id, specs) => appendFields(id, specs, fields);

const symmetryModes = ['Antipodal', 'Single', 'Triad'];
const blendModes = ['Additive', 'Max · Crisp'];
const toneModes = ['Reinhard', 'Filmic', 'Chromatic'];
const defaults = {
  diffusion: 22,
  swirl: 0,
  drag: 0,
  orbSpin: 25,
  symmetry: 'Antipodal',
  depthFog: 20,
  blendMode: 'Additive',
  toneMode: 'Filmic',
  bloom: 32,
  grain: 0,
  veil: 18,
  whiteFloor: 4
};
const localWheel = new Float32Array(wheel.length);
let lastWheelFloor = NaN;

addFields('sim-fields', [
  ['tps', 'Playback speed', 1, 100, 1, true],
  ['stars', 'Particles', 2000, maxParticles],
  ['orbs', 'Orbs', 10, maxOrbs],
  ['blend', 'Trail persistence', 0, 99],
  ['diffusion', 'Trail diffusion', 0, 100],
  ['burstSpeed', 'Burst speed', 10, 999],
  ['roll', 'Roll speed', 0, 200],
  ['swirl', 'Swirl', -100, 100],
  ['drag', 'Radial damping', 0, 100]
]);
addFields('orb-fields', [
  ['distType', 'Orb distribution', orbDistTypes],
  ['pattern', 'Star pattern', starPatterns],
  ['burstFrames', 'Burst frames', 20, 3000],
  ['burstBias', 'Burst bias', 0, 200],
  ['radiusMax', 'Max orb radius', 20, 9999],
  ['radiusExp', 'Radius exponent', 1, 120],
  ['coreMult', 'Core radius mult', 0, 1000],
  ['orbBias', 'Core bias', 10, 500],
  ['orbLife', 'Star life exp', 100, 6000],
  ['orbSpeed', 'Star velocity', 10, 9999],
  ['orbSpin', 'Per-orb variety', 0, 100],
  ['symmetry', 'Symmetry', symmetryModes]
]);
addFields('halo-fields', [
  ['haloPercent', 'Halo percent', 0, 50],
  ['haloMult', 'Halo radius mult', 0, 1000],
  ['haloExp', 'Halo exponent', 10, 999],
  ['haloSpeed', 'Halo velocity', 0, 4000],
  ['haloBright', 'Halo brightness', 1, 100],
  ['haloHueOff', 'Halo hue offset', 0, 360]
]);
addFields('spline-fields', [
  ['splinePts', 'Control points', 4, maxSplinePts],
  ['splineSteps', 'Morph steps', 10, 4000],
  ['splineBiasPts', 'Bias points', 1, 99],
  ['splineBiasExp', 'Bias exponent', 0, 9999],
  ['splineBiasSpeed', 'Bias speed', 0, 100],
  ['splineArcs', 'Nebula arcs', 0, 99]
]);
addFields('travel-fields', [
  ['visitOrbs', 'Visit orbs', 1, 200],
  ['ctrlVector', 'Points between', 1, 20],
  ['ctrlOrbs', 'Points through', 1, 20],
  ['ctrlFrames', 'Frames per point', 20, 1500]
]);
addFields('color-fields', [
  ['colorScheme', 'Color scheme', colorSchemes, null, 1, true],
  ['brightness', 'Cone brightness', 1, 100],
  ['fade', 'Darkness fade', 0, 100],
  ['bias', 'Brightness bias', 0, 999],
  ['whiteFloor', 'White floor', 0, 20]
]);
addFields('hue-fields', [
  ['hue', 'Wheel start angle', 0, 360],
  ['twist', 'Twist angle', -360, 360],
  ['wedge', 'Starting wedge', 0, 360],
  ['maxWedge', 'Ending wedge', 0, 360],
  ['orbWedge', 'Orb wedge', 0, 180],
  ['wedgeFrames', 'Wedge frames', 1, 30000],
  ['hueFrames', 'Hue cycle frames', 0, 99999, 1, true]
]);
addFields('look-fields', [
  ['blendMode', 'Blend mode', blendModes],
  ['toneMode', 'Tone curve', toneModes],
  ['bloom', 'Glow bloom', 0, 100],
  ['depthFog', 'Depth fog', 0, 100],
  ['grain', 'Film grain', 0, 100],
  ['veil', 'Glow texture', 0, 100]
]);

const units = {
  tps: ' TPS', blend: '%', diffusion: '%', haloPercent: '%', roll: ' mdeg/tick',
  bloom: '%', depthFog: '%', grain: '%', veil: '%', whiteFloor: '%', orbSpin: '%', drag: '%'
};
function updateField(name, field) {
  const value = field.type === 'range' ? field.valueAsNumber : field.value;
  if (name === 'tps') tps = value;
  else settings[name] = value;
  const output = field.parentElement.querySelector('output');
  if (output) output.value = value.toLocaleString() + (units[name] || '');
}

let settings;
let clock = 0;
let dirty = true;
let repaint = false;
const rebuildFields = new Set([
  'orbs', 'distType', 'burstSpeed', 'burstBias', 'burstFrames', 'radiusMax', 'radiusExp',
  'colorScheme', 'orbBias', 'haloExp', 'haloMult', 'splinePts', 'splineBiasExp',
  'visitOrbs', 'ctrlVector', 'ctrlOrbs', 'ctrlFrames', 'pattern'
]);

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      theme: settings.name,
      cycle: form.elements.cycle.checked,
      tps,
      resolution: resolution.value,
      renderer: renderer.value,
      overrides
    }));
  } catch {
    // Keep session edits if storage is unavailable.
  }
}

function choose(index) {
  active = (index + presets.length) % presets.length;
  const preset = presets[active];
  settings = { ...defaults, ...preset, ...(overrides[preset.name] || {}) };
  // Old saves included the default count even when only color was edited.
  // Upgrade that default once without replacing other custom counts.
  if (preset.group === 'Featured' && settings.orbs === 14 && !settings.singleOrbDefault) {
    settings.orbs = 1;
  }
  fields.get('orbs').min = preset.orbs === 1 ? 1 : 10;
  form.elements.theme.value = preset.name;
  form.elements.cycleProps.checked = !!settings.cycleProps;
  for (const [name, field] of fields) {
    const val = name === 'tps' ? tps : settings[name];
    field.value = val;
    if (field.tagName === 'SELECT' && !field.value) field.value = preset[name];
    updateField(name, field);
  }
  clock = 0;
  dirty = true;
}

form.addEventListener('input', event => {
  const field = event.target;
  if (field === renderer) {
    selectRenderer();
  } else if (field === resolution) {
    resize();
  } else if (field.name === 'theme') {
    form.elements.cycle.checked = false;
    choose(presets.findIndex(p => p.name === field.value));
  } else if (field.name === 'cycleProps') {
    settings.cycleProps = field.checked;
    overrides[settings.name] = { ...settings };
    repaint = true;
  } else if (fields.has(field.name)) {
    updateField(field.name, field);
    if (field.name !== 'tps') {
      if (presets[active].group === 'Featured') settings.singleOrbDefault = true;
      overrides[settings.name] = { ...settings };
      if (rebuildFields.has(field.name)) {
        clock = 0;
        dirty = true;
      } else {
        repaint = true;
      }
    }
  }
  persist();
});

function navigate(delta) {
  choose(active + delta);
  persist();
}
document.querySelector('#prev').onclick = () => navigate(-1);
document.querySelector('#next').onclick = () => navigate(1);
document.querySelector('#replay').onclick = () => choose(active);
document.querySelector('#reset').onclick = () => {
  delete overrides[settings.name];
  tps = defaultTps;
  navigate(0);
};
function setPaused(value) {
  paused = value;
  pauseButton.textContent = paused ? 'Resume motion' : 'Pause motion';
}
pauseButton.onclick = () => setPaused(!paused);
motionPreference.onchange = event => setPaused(event.matches);
setPaused(paused);

setupConfigurator({
  settingsButton,
  settingsDialog,
  titlebar: document.querySelector('#titlebar'),
  closeButtons: [document.querySelector('#close'), document.querySelector('#close-footer')]
});

// ---- Simulation state ----
const orbPos = new Float32Array(maxOrbs * 3);
const orbVel = new Float32Array(maxOrbs * 3);
const orbRad = new Float32Array(maxOrbs);
const orbFactor = new Float32Array(maxOrbs);
const orbPhase = new Float32Array(maxOrbs);
const orbTilt = new Float32Array(maxOrbs);
const orbQ = new Float32Array(maxOrbs * 3);
const orbCdf = new Float64Array(maxOrbs);
const orbWeight = new Float32Array(maxOrbs);
const limbVisibility = new Float32Array(maxOrbs);
const orbHue = new Float32Array(maxOrbs);
const orbExposure = new Float32Array(maxOrbs);
const orbCosAng = new Float32Array(maxOrbs);
const orbSinAng = new Float32Array(maxOrbs);
const orbCosTilt = new Float32Array(maxOrbs);
const orbSinTilt = new Float32Array(maxOrbs);
const orbPhaseOff = new Float32Array(maxOrbs);

const pOrb = new Uint16Array(maxParticles);
const pOff = new Float32Array(maxParticles * 3);
const pVel = new Float32Array(maxParticles * 3);
const pLife = new Int16Array(maxParticles);
const pHueOff = new Float32Array(maxParticles); // Degrees offset from orb base hue
const pFade = new Float32Array(maxParticles);   // 0..1 brightness weight (63-(j>>6))/63
const pHalo = new Uint8Array(maxParticles);     // 0 star, 1 halo

const starTable = new Float32Array(4096);
const haloTable = new Float32Array(4096);
const biasTable = new Float32Array(2048);

const splineA = new Float32Array(maxSplinePts * 3);
const splineB = new Float32Array(maxSplinePts * 3);
const splineCur = new Float32Array(maxSplinePts * 3);
let splinePhase = 0;
let biasPhase = 0;

// Camera traversal window (4 cubic spline points).
const camWin = new Float32Array(4 * 3);
const camPos = new Float32Array(3);
const prevBasis = new Float32Array(9);
const viewBasis = new Float32Array(9);
const prevQ = new Float32Array(maxOrbs * 3);
const viewQ = new Float32Array(maxOrbs * 3);
const camTarget = new Float32Array(3);
const camUp = new Float32Array([0, 1, 0]);
const camMat = new Float32Array(9);
let camQueue = [];
let camCursor = 0;
let nextVisit = 0;
let camPhase = 0;

let step = 0;
let burstT = 0;
let totalFrames = 1000;
let light, pixels, pixels32;
let width, height, size;

function sampleUnitSphere(out, offset, scale) {
  const y = 2 * Math.random() - 1;
  const q = Math.sqrt(Math.max(0, 1 - y * y));
  const a = Math.random() * tau;
  out[offset] = q * Math.cos(a) * scale;
  out[offset + 1] = y * scale;
  out[offset + 2] = q * Math.sin(a) * scale;
}

function samplePatternDir(patternCode, scale, out, off) {
  // Codes 0..13 match OrbDistType directly; 14..17 mix them; 20..22 are Lab extras.
  let code = patternCode;
  if (code === 14) code = 1 + Math.floor(Math.random() * 5);       // Mix Star Lines
  else if (code === 15) code = 6 + Math.floor(Math.random() * 5);  // Mix Globe Arcs
  else if (code === 16) code = 1 + Math.floor(Math.random() * 10); // Mix Lines, Arcs
  else if (code === 17) code = Math.floor(Math.random() * 11);     // Mix Lines, Arcs, Sphere
  else if (code === 19) code = Math.random() < 0.35 ? 18 : Math.floor(Math.random() * 14); // Mix All

  if (code === 0) {
    sampleUnitSphere(out, off, scale);
    return;
  }
  if (code >= 1 && code <= 5) {
    const n = [8, 12, 16, 24, 32][code - 1];
    const y = scale * Math.cos(Math.PI * Math.floor(n * Math.random()) / n);
    const a = tau * Math.floor(n * Math.random()) / n;
    const q = Math.sqrt(Math.max(0, scale * scale - y * y));
    out[off] = q * Math.cos(a);
    out[off + 1] = y;
    out[off + 2] = q * Math.sin(a);
    return;
  }
  if (code >= 6 && code <= 10) {
    const n = [4, 6, 10, 16, 24][code - 6];
    let y, a;
    if (Math.random() < 0.5) {
      y = scale * Math.cos(Math.PI * Math.floor(n * Math.random()) / n);
      a = tau * Math.random();
    } else {
      y = scale * (2 * Math.random() - 1);
      a = tau * Math.floor(n * Math.random()) / n;
    }
    const q = Math.sqrt(Math.max(0, scale * scale - y * y));
    out[off] = q * Math.cos(a);
    out[off + 1] = y;
    out[off + 2] = q * Math.sin(a);
    return;
  }
  if (code >= 11 && code <= 13) {
    const r = scale * Math.random();
    const a = tau * Math.random();
    const u = r * Math.cos(a);
    const v = r * Math.sin(a);
    let plane = code - 11;
    if (plane === 2) {
      const pick = Math.random();
      plane = pick < 1 / 3 ? 0 : pick < 2 / 3 ? 1 : 2;
    }
    if (plane === 0) { out[off] = u; out[off + 1] = 0; out[off + 2] = v; }      // X-Z
    else if (plane === 1) { out[off] = 0; out[off + 1] = u; out[off + 2] = v; } // Y-Z
    else { out[off] = u; out[off + 1] = v; out[off + 2] = 0; }                  // X-Y
    return;
  }
  if (code === 20) {
    // Galaxies: 3-arm logarithmic spiral disk with subtle bulge
    const arm = Math.floor(Math.random() * 3);
    const r = Math.pow(Math.random(), 0.72);
    const theta = arm * (tau / 3) + r * 4.8 + (Math.random() - 0.5) * (0.35 + 0.45 * (1 - r));
    const thickness = (Math.random() - 0.5) * 0.16 * (1.2 - r);
    out[off] = r * Math.cos(theta) * scale;
    out[off + 1] = thickness * scale;
    out[off + 2] = r * Math.sin(theta) * scale;
    return;
  }
  if (code === 21) {
    // Point Attractor: dual-lobe butterfly curve reminiscent of Lorenz trajectories
    const t = Math.random() * tau * 2;
    const lobe = Math.random() < 0.5 ? 1 : -1;
    const r = 0.55 + 0.35 * Math.sin(3 * t) + (Math.random() - 0.5) * 0.08;
    const x = lobe * (0.42 + 0.48 * Math.cos(t) * r);
    const y = 0.65 * Math.sin(t) * r;
    const z = 0.4 * Math.sin(2 * t) * r + (Math.random() - 0.5) * 0.06;
    const inv = scale / Math.max(0.1, Math.hypot(x, y, z));
    out[off] = x * inv;
    out[off + 1] = y * inv;
    out[off + 2] = z * inv;
    return;
  }
  if (code === 22) {
    // Fractal IFS: Barnsley-inspired recursive frond cluster in 3D
    let x = 0, y = 0;
    for (let k = 0; k < 10; k++) {
      const r = Math.random();
      let nx, ny;
      if (r < 0.02) { nx = 0; ny = 0.16 * y; }
      else if (r < 0.85) { nx = 0.85 * x + 0.04 * y; ny = -0.04 * x + 0.85 * y + 1.6; }
      else if (r < 0.92) { nx = 0.2 * x - 0.26 * y; ny = 0.23 * x + 0.22 * y + 1.6; }
      else { nx = -0.15 * x + 0.28 * y; ny = 0.26 * x + 0.24 * y + 0.44; }
      x = nx; y = ny;
    }
    const twist = (y * 0.12);
    const sx = x * 0.24;
    const sy = (y - 5) * 0.18;
    const sz = Math.sin(twist) * sx * 0.9;
    out[off] = sx * scale;
    out[off + 1] = sy * scale;
    out[off + 2] = sz * scale;
    return;
  }
  sampleUnitSphere(out, off, scale);
}

function evalSpline(tNorm, out, off) {
  const K = settings.splinePts;
  const i0 = Math.floor(tNorm) % K;
  const idx0 = (i0 + K) % K;
  const idx1 = (idx0 + 1) % K;
  const idx2 = (idx0 + 2) % K;
  const idx3 = (idx0 + 3) % K;
  const x = tNorm - Math.floor(tNorm);
  const xm = 1 - x;
  const w0 = (xm * xm * xm) / 6;
  const w1 = (3 * x * x * x - 6 * x * x + 4) / 6;
  const w2 = (-3 * x * x * x + 3 * x * x + 3 * x + 1) / 6;
  const w3 = (x * x * x) / 6;
  const o0 = idx0 * 3, o1 = idx1 * 3, o2 = idx2 * 3, o3 = idx3 * 3;
  out[off] = w0 * splineCur[o0] + w1 * splineCur[o1] + w2 * splineCur[o2] + w3 * splineCur[o3];
  out[off + 1] = w0 * splineCur[o0 + 1] + w1 * splineCur[o1 + 1] + w2 * splineCur[o2 + 1] + w3 * splineCur[o3 + 1];
  out[off + 2] = w0 * splineCur[o0 + 2] + w1 * splineCur[o1 + 2] + w2 * splineCur[o2 + 2] + w3 * splineCur[o3 + 2];
}

function buildTables() {
  const s = settings;
  const orbExp = 0.01 * s.orbBias;
  const haloExp = 1 / Math.max(0.01, 0.1 * s.haloExp);
  const haloMul = 0.01 * s.haloMult;
  for (let j = 0; j < 4096; j++) {
    const u = (j + 1) / 4096;
    starTable[j] = Math.pow(u, orbExp) + 1e-12;
    haloTable[j] = haloMul * Math.pow(1 - u, haloExp) + 1e-12;
  }
  const bExp = 0.0001 * s.splineBiasExp;
  for (let k = 0; k < 1024; k++) {
    const z = 0.5 * Math.pow((k + 1) / 1024, bExp);
    biasTable[k * 2] = 1 - z;
    biasTable[k * 2 + 1] = z;
  }
}

function enqueueOrbSegment(prevIdx, currIdx, nextIdx) {
  const A = settings.ctrlVector;
  const B = settings.ctrlOrbs;
  const p = [orbPos[prevIdx * 3], orbPos[prevIdx * 3 + 1], orbPos[prevIdx * 3 + 2]];
  const q = [orbPos[currIdx * 3], orbPos[currIdx * 3 + 1], orbPos[currIdx * 3 + 2]];
  const r = [orbPos[nextIdx * 3], orbPos[nextIdx * 3 + 1], orbPos[nextIdx * 3 + 2]];
  const lerp3 = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t];
  for (let j = 1; j <= A; j++) {
    const e = (1 - Math.cos(Math.PI * j / (A + 1))) * 0.5;
    camQueue.push(lerp3(p, q, e));
  }
  const a = (1 - Math.cos(Math.PI * A / (A + 1))) * 0.5;
  const b = a + 0.75 * (1 - a);
  const c0 = lerp3(p, q, a), c1 = lerp3(p, q, b), c2 = lerp3(r, q, b), c3 = lerp3(r, q, a);
  for (let k = 1; k <= B; k++) {
    const t = k / (B + 1);
    const u = 1 - t;
    const b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t;
    camQueue.push([
      b0 * c0[0] + b1 * c1[0] + b2 * c2[0] + b3 * c3[0],
      b0 * c0[1] + b1 * c1[1] + b2 * c2[1] + b3 * c3[1],
      b0 * c0[2] + b1 * c1[2] + b2 * c2[2] + b3 * c3[2]
    ]);
  }
}

function launch() {
  const s = settings;
  const N = s.orbs;
  const distCode = orbDistTypes.indexOf(s.distType);
  const patCode = starPatterns.indexOf(s.pattern);
  const radMul = patCode === 20 ? 2 : 1; // Galaxies double radius per disassembly note
  const baseSpeed = 0.1 * s.burstSpeed;
  const burstBiasExp = 0.01 * s.burstBias;
  const radExp = 0.1 * s.radiusExp;
  const schemeCode = colorSchemes.indexOf(s.colorScheme);
  const visits = Math.max(1, Math.min(N - 1, s.visitOrbs));

  buildTables();

  for (let i = 0; i < N; i++) {
    const o = i * 3;
    orbPos[o] = orbPos[o + 1] = orbPos[o + 2] = 0;
    const spd = baseSpeed * Math.pow(Math.random(), burstBiasExp) + 1e-12;
    samplePatternDir(distCode < 0 ? 0 : distCode, spd, orbVel, o);
    orbRad[i] = 0.00025 + s.radiusMax * Math.pow((N - i) / N, radExp) * radMul;
    orbPhase[i] = Math.random() * tau;
    orbTilt[i] = (Math.random() - 0.5) * Math.PI;
  }
  orbVel[2] = Math.abs(orbVel[2]);
  if (N > 1) {
    const vOff = visits * 3;
    orbVel[vOff] = -orbVel[0];
    orbVel[vOff + 1] = -orbVel[1];
    orbVel[vOff + 2] = -orbVel[2];
  }

  // Place the visited stars on alternating sides of the expanding field.
  // Leave the other stars random so each crossing has a different backdrop.
  if (s.pulsar || s.flyby) {
    for (let i = 0; i <= visits; i++) {
      const angle = i * 2.54;
      const speed = baseSpeed * (0.62 + 0.12 * Math.sin(i * 1.8));
      orbVel[i * 3] = speed * Math.sin(angle);
      orbVel[i * 3 + 1] = speed * 0.34 * Math.sin(i * 1.4);
      orbVel[i * 3 + 2] = -speed * Math.cos(angle);
    }
  }

  const radDenom = s.radiusMax + 0.00025;
  for (let i = 0; i < N; i++) {
    const o = i * 3;
    const vx = orbVel[o], vy = orbVel[o + 1], vz = orbVel[o + 2];
    if (schemeCode === 0) orbFactor[i] = orbRad[i] / radDenom;
    else if (schemeCode === 1) orbFactor[i] = Math.hypot(vx, vy, vz) / baseSpeed;
    else orbFactor[i] = (vx + vy + vz) / baseSpeed;
  }

  for (let k = 0; k < maxSplinePts; k++) {
    sampleUnitSphere(splineA, k * 3, 1);
    sampleUnitSphere(splineB, k * 3, 1);
    splineCur[k * 3] = splineA[k * 3];
    splineCur[k * 3 + 1] = splineA[k * 3 + 1];
    splineCur[k * 3 + 2] = splineA[k * 3 + 2];
  }
  splinePhase = 0;
  biasPhase = 0;

  // Pulsars use direct crossings (about 90 seconds each at 20 TPS).
  // A single sculpture still gets the full camera choreography.
  const segments = (s.ctrlVector + s.ctrlOrbs) * (N === 1 ? s.visitOrbs : visits);
  totalFrames = Math.max(200, Math.round(s.ctrlFrames * (s.pulsar || s.flyby ? segments * 0.56 : segments + 3)));
  step = 0;
  burstT = 0;

  // Initialize camera facing the cluster slightly offset so opening frame reads with depth.
  camPos[0] = 0; camPos[1] = 0; camPos[2] = -Math.max(1200, s.radiusMax * 3.8);
  camTarget[0] = 0; camTarget[1] = 0; camTarget[2] = 0;
  camUp[0] = 0; camUp[1] = 1; camUp[2] = 0;
  camQueue = [[0, 0, -Math.max(1200, s.radiusMax * 3.8)], [0, 0, 0]];
  camCursor = 0;
  nextVisit = 0;
  camPhase = 0;
  for (let i = 0; i < 4; i++) {
    const pt = camQueue[Math.min(i, camQueue.length - 1)];
    camWin[i * 3] = pt[0];
    camWin[i * 3 + 1] = pt[1];
    camWin[i * 3 + 2] = pt[2];
  }

  // Clear particles so they respawn cleanly across the orbs.
  pLife.fill(0);
}

function updateCameraBasis(rollRad) {
  let fx = camTarget[0] - camPos[0];
  let fy = camTarget[1] - camPos[1];
  let fz = camTarget[2] - camPos[2];
  const fl = Math.hypot(fx, fy, fz);
  if (fl > 1e-4) { fx /= fl; fy /= fl; fz /= fl; }
  else { fx = 0; fy = 0; fz = 1; }

  // Rotate up vector around forward axis for gentle roll.
  const cr = Math.cos(rollRad), sr = Math.sin(rollRad);
  let ux = camUp[0], uy = camUp[1], uz = camUp[2];
  const dotUF = ux * fx + uy * fy + uz * fz;
  // Gram-Schmidt orthogonalize up against forward.
  ux -= dotUF * fx; uy -= dotUF * fy; uz -= dotUF * fz;
  const ul = Math.hypot(ux, uy, uz);
  if (ul > 1e-4) { ux /= ul; uy /= ul; uz /= ul; }
  else { ux = 0; uy = 1; uz = 0; }
  // Apply incremental roll using Rodrigues' formula.
  const cx = fy * uz - fz * uy;
  const cy = fz * ux - fx * uz;
  const cz = fx * uy - fy * ux;
  const rx = ux * cr + cx * sr;
  const ry = uy * cr + cy * sr;
  const rz = uz * cr + cz * sr;
  camUp[0] = rx; camUp[1] = ry; camUp[2] = rz;

  // Right = up × forward (left-handed view matching z>0 forward).
  const rightX = ry * fz - rz * fy;
  const rightY = rz * fx - rx * fz;
  const rightZ = rx * fy - ry * fx;

  camMat[0] = rightX; camMat[1] = rightY; camMat[2] = rightZ;
  camMat[3] = rx;     camMat[4] = ry;     camMat[5] = rz;
  camMat[6] = fx;     camMat[7] = fy;     camMat[8] = fz;
}

function cycledValue(index, fallback) {
  if (!settings.cycleProps || !settings.cycles || !settings.cycles[index]) return fallback;
  const [low, high, frames] = settings.cycles[index];
  if (!frames || low === high) return low;
  return low + (high - low) * (1 - Math.cos(step * Math.PI / frames)) * 0.5;
}

// Slow down at each core and carry the gaze through it. Turn toward the
// next star while immersed in the flare, before the field opens up again.
function crossingCamera(progress, visits, flyby) {
  const leg = Math.min(visits - 1, Math.floor(progress));
  const from = leg * 3, to = from + 3;
  const t = progress - leg;
  const u = t * t * (3 - 2 * t);
  const dx = orbVel[to] - orbVel[from];
  const dy = orbVel[to + 1] - orbVel[from + 1];
  const dz = orbVel[to + 2] - orbVel[from + 2];
  for (let j = 0; j < 3; j++) {
    camPos[j] = orbPos[from + j] * (1 - u) + orbPos[to + j] * u;
  }

  // Ease from the incoming heading along the shortest arc. The first
  // crossing starts just outside the core, skimming its luminous edge.
  let yaw = Math.atan2(dx, dz);
  let pitch = Math.atan2(dy, Math.hypot(dx, dz));
  if (leg === 0 && !flyby) {
    const skim = orbRad[0] * Math.max(0, 1 - t * 4) ** 2;
    camPos[0] += skim * (0.04 + 3 * t);
    camPos[2] -= skim * 0.38;
  } else if (leg > 0 && t < 0.08) {
    const px = orbVel[from] - orbVel[from - 3];
    const py = orbVel[from + 1] - orbVel[from - 2];
    const pz = orbVel[from + 2] - orbVel[from - 1];
    const a = Math.atan2(px, pz) - yaw;
    const v = t / 0.08;
    const weight = 1 - v * v * (3 - 2 * v);
    yaw += Math.atan2(Math.sin(a), Math.cos(a)) * weight;
    pitch += (Math.atan2(py, Math.hypot(px, pz)) - pitch) * weight;
  }
  if (flyby) {
    // Pass beside the core on a curved path. Match offsets at each join
    // so the turn reveals the surrounding field without cutting through it.
    const a = (leg + u) * Math.PI;
    const distance = flyby * (orbRad[leg] * (1 - u) + orbRad[leg + 1] * u);
    // Arc around the closest star during the turn so its rim stays in view.
    const back = 1.35 * distance * Math.exp(-32 * Math.min(t, 1 - t) ** 2);
    camPos[0] -= back * Math.sin(yaw) * Math.cos(pitch);
    camPos[1] -= back * Math.sin(pitch);
    camPos[2] -= back * Math.cos(yaw) * Math.cos(pitch);
    camPos[0] += distance * Math.cos(a);
    camPos[1] += distance * Math.sin(a * 1.5 + 0.7);
    camPos[2] += distance * Math.sin(a);
  }
  camTarget[0] = camPos[0] + 100 * Math.sin(yaw) * Math.cos(pitch);
  camTarget[1] = camPos[1] + 100 * Math.sin(pitch);
  camTarget[2] = camPos[2] + 100 * Math.cos(yaw) * Math.cos(pitch);
}

const tempDir = new Float32Array(3);
function advance() {
  const s = settings;
  const N = s.orbs;
  const patCode = starPatterns.indexOf(s.pattern);
  const visits = Math.max(1, Math.min(N - 1, s.visitOrbs));
  const A = s.ctrlVector, B = s.ctrlOrbs, C = Math.max(1, s.ctrlFrames);
  const L = Math.max(1, Math.min(s.burstFrames, C * (A + B), Math.floor(totalFrames / 2)));

  // Expansion / closing burst on orb centers.
  let burstFrac = 1;
  if (step < L) {
    const scale = Math.cos(Math.PI * burstT / (2 * L));
    for (let i = 0; i < N * 3; i++) orbPos[i] += orbVel[i] * scale;
    burstT++;
    burstFrac = Math.min(1, burstT / L);
  } else if (step >= totalFrames - L) {
    burstT = Math.max(0, burstT - 1);
    const scale = Math.cos(Math.PI * burstT / (2 * L));
    for (let i = 0; i < N * 3; i++) orbPos[i] -= orbVel[i] * scale;
    burstFrac = Math.min(1, burstT / L);
  }

  // Advance spline control point morphing & bias phase.
  if (s.splineSteps > 0) {
    splinePhase += 1 / s.splineSteps;
    if (splinePhase >= 1) {
      splinePhase -= 1;
      splineA.set(splineB);
      for (let k = 0; k < maxSplinePts; k++) sampleUnitSphere(splineB, k * 3, 1);
    }
    const K = s.splinePts;
    const t = splinePhase;
    for (let i = 0; i < K * 3; i++) splineCur[i] = splineA[i] + (splineB[i] - splineA[i]) * t;
  }
  const biasSpd = cycledValue(9, s.splineBiasSpeed);
  biasPhase = (biasPhase + 0.0001 * biasSpd) % 1;

  // Update camera position along orb traversal spline.
  prevBasis.set(camMat);
  for (let j = 0; j < N * 3; j++) prevQ[j] = orbQ[j];
  const formSampler = forms[s.pattern];
  const sculpted = patCode >= 23;
  const phase = step * 0.004;
  if (s.pulsar || s.flyby) {
    crossingCamera(step * visits / totalFrames, visits, s.flyby);
  } else if (s.pattern === 'Throat of Light' || s.pattern === 'Wave Basin') {
    const tunnel = s.pattern === 'Throat of Light';
    const r = orbRad[0];
    camPos[0] = orbPos[0] + r * (tunnel ? 0.12 : 0.65) * Math.sin(phase);
    camPos[1] = orbPos[1] + r * (tunnel ? 0.09 * Math.cos(phase * 1.6) : 0.65 + 0.28 * Math.cos(phase));
    camPos[2] = orbPos[2] + r * (tunnel ? -1.05 - 1.26 * Math.cos(phase * 1.6) : -1.6 + Math.sin(phase));
    camTarget[0] = orbPos[0];
    camTarget[1] = orbPos[1];
    camTarget[2] = camPos[2] + 2 * r;
  } else if (sculpted && !s.flight) {
    // Follow the largest formation through expansion. Offset the gaze from
    // its center so the near folds travel across the frame in close passes.
    const angle = 0.64 * Math.sin(phase * 0.89) + 0.18;
    const elevation = 0.42 * Math.sin(phase * 1.34 + 0.65);
    const circular = patCode === 25 || patCode === 26 || !!formSampler;
    const dist = s.radiusMax * ((circular ? 2.06 : 1.62) + 0.48 * Math.cos(phase * 1.75));
    camTarget[0] = orbPos[0] + s.radiusMax * 0.28 * Math.sin(phase * 1.5 + 1);
    camTarget[1] = orbPos[1] + s.radiusMax * 0.18 * Math.cos(phase);
    camTarget[2] = orbPos[2];
    camPos[0] = camTarget[0] + dist * Math.sin(angle);
    camPos[1] = camTarget[1] + dist * elevation;
    camPos[2] = camTarget[2] - dist * Math.cos(angle);
  } else if (s.flight) {
    // Sweep from the outskirts through the core. Use the integrated
    // burst radius so the route scales with the expanding star field.
    const reach = s.burstSpeed * 0.1 * (2 * L / Math.PI) * Math.sin(burstFrac * Math.PI / 2);
    const angle = step / (C * (A + B)) * Math.PI;
    const range = Math.max(orbRad[0] * 0.68, reach * 0.53);
    const offset = range * (1.08 + 0.82 * Math.cos(angle * 1.6));
    camTarget[0] = range * 0.36 * Math.sin(angle * 1.24);
    camTarget[1] = range * 0.17 * Math.sin(angle * 1.72);
    camTarget[2] = range * 0.28 * Math.cos(angle * 0.81);
    camPos[0] = camTarget[0] + offset * Math.sin(angle);
    camPos[1] = camTarget[1] + offset * 0.43 * Math.cos(angle * 1.33);
    camPos[2] = camTarget[2] - offset * Math.cos(angle);
  } else if (step >= L) {
    camPhase += 1 / C;
    while (camPhase >= 1) {
      camPhase -= 1;
      if (camCursor >= camQueue.length - 1) {
        const prevIdx = nextVisit % N;
        const currIdx = (nextVisit + 1) % N;
        const nextIdx = (nextVisit + 2) % N;
        enqueueOrbSegment(prevIdx, currIdx, nextIdx);
        nextVisit++;
      }
      camWin.copyWithin(0, 3, 12);
      const pt = camQueue[camCursor++];
      camWin[9] = pt[0]; camWin[10] = pt[1]; camWin[11] = pt[2];
    }
    const t = camPhase, u = 1 - t;
    const w0 = (u * u * u) / 6;
    const w1 = (3 * t * t * t - 6 * t * t + 4) / 6;
    const w2 = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
    const w3 = (t * t * t) / 6;
    const tx = w0 * camWin[0] + w1 * camWin[3] + w2 * camWin[6] + w3 * camWin[9];
    const ty = w0 * camWin[1] + w1 * camWin[4] + w2 * camWin[7] + w3 * camWin[10];
    const tz = w0 * camWin[2] + w1 * camWin[5] + w2 * camWin[8] + w3 * camWin[11];
    // Track the spline from a moving offset. A stationary control point
    // must never make the eye coincide with its target and flip the view.
    const angle = step * 0.0025;
    const distance = s.radiusMax * (1.8 + 0.65 * Math.cos(phase));
    camTarget[0] += (tx - camTarget[0]) * 0.08;
    camTarget[1] += (ty - camTarget[1]) * 0.08;
    camTarget[2] += (tz - camTarget[2]) * 0.08;
    camPos[0] += (tx + Math.sin(angle) * distance - camPos[0]) * 0.025;
    camPos[1] += (ty + Math.sin(angle * 0.7) * distance * 0.5 - camPos[1]) * 0.025;
    camPos[2] += (tz - Math.cos(angle) * distance - camPos[2]) * 0.025;
  } else {
    // During opening burst keep the camera elevated and gently orbiting the expanding cloud.
    const angle = step * 0.0025;
    const dist = Math.max(1200, s.radiusMax * 3.8 + burstT * s.burstSpeed * 0.05);
    camPos[0] = Math.sin(angle) * dist * 0.45;
    camPos[1] = (0.52 + 0.16 * Math.sin(angle * 0.7)) * dist;
    camPos[2] = -Math.cos(angle) * dist * 0.85;
    camTarget[0] = camTarget[1] = camTarget[2] = 0;
  }

  const rollSpeed = cycledValue(10, s.roll) * 0.001 * Math.PI / 180;
  updateCameraBasis(rollSpeed);

  // Transform orb centers into camera space and build weighted orb CDF.
  const m0 = camMat[0], m1 = camMat[1], m2 = camMat[2];
  const m3 = camMat[3], m4 = camMat[4], m5 = camMat[5];
  const m6 = camMat[6], m7 = camMat[7], m8 = camMat[8];
  const cx = camPos[0], cy = camPos[1], cz = camPos[2];
  let totalWeight = 0;
  const orbVar = s.orbSpin / 100;
  const K = s.splinePts;
  for (let i = 0; i < N; i++) {
    const o = i * 3;
    const dx = orbPos[o] - cx;
    const dy = orbPos[o + 1] - cy;
    const dz = orbPos[o + 2] - cz;
    const qx = m0 * dx + m1 * dy + m2 * dz;
    const qy = m3 * dx + m4 * dy + m5 * dz;
    const qz = m6 * dx + m7 * dy + m8 * dz;
    orbQ[o] = qx; orbQ[o + 1] = qy; orbQ[o + 2] = qz;
    const distSq = qx * qx + qy * qy + qz * qz;
    const r = orbRad[i];
    const solidAngle = r * r / Math.max(distSq, 1e-2);
    let w = s.pulsar
      ? Math.max(1, Math.min(131072, 32768 * solidAngle) * Math.max(0, Math.min(1, 1 + 5 * qz / r)))
      : Math.max(1, Math.min(16384, Math.floor(32768 * solidAngle)));
    if (s.flyby) {
      // Fade the allocation outside the view cone. Keep a small reserve
      // for jets and rings that extend beyond the center of their orb.
      const margin = qz - Math.max(Math.abs(qx) * size / width, Math.abs(qy) * size / height);
      const visibility = Math.max(0, Math.min(1, 0.5 + margin / (2 * r)));
      w = 1 + (w - 1) * (0.025 + 0.975 * visibility);
    }
    orbWeight[i] = w;
    totalWeight += w;
    orbCdf[i] = totalWeight;
    if (orbVar > 0.001) {
      const ang = orbPhase[i] * orbVar;
      const tlt = orbTilt[i] * orbVar;
      orbCosAng[i] = Math.cos(ang);
      orbSinAng[i] = Math.sin(ang);
      orbCosTilt[i] = Math.cos(tlt);
      orbSinTilt[i] = Math.sin(tlt);
      orbPhaseOff[i] = orbVar * orbPhase[i] * K / tau;
    }
  }

  const starLifeExp = 0.0001 * cycledValue(0, s.orbLife);
  const starVelScale = 0.00001 * cycledValue(2, s.orbSpeed);
  const coreMult = 0.001 * cycledValue(3, s.coreMult);
  const haloPct = cycledValue(4, s.haloPercent) * burstFrac;
  const haloHueOff = cycledValue(6, s.haloHueOff);
  const haloVelScale = -0.00001 * cycledValue(7, s.haloSpeed);
  const orbWedgeDeg = s.orbWedge;
  const M = Math.max(1, s.splineBiasPts);
  const arcs = s.splineArcs;
  // Oversample the limb to give the shell continuous coverage at close range.
  const haloStep = Math.round(32768 * Math.min(1, haloPct * (s.pulsar ? 0.055 : 0.01)));
  let haloAccum = 0;

  const count = s.stars;
  const swirlAmt = s.swirl * 0.00022;
  const damp = 1 - s.drag * 0.00065;
  const hasSwirl = swirlAmt !== 0;
  const hasDamp = damp < 1;
  const hasOrbVar = orbVar > 0.001;
  const invCoreDenom = 1 / Math.max(1e-6, 1 + coreMult);
  const haloBright = s.haloBright / 100;
  for (let i = 0, o = 0; i < count; i++, o += 3) {
    if (pLife[i] <= 0) {
      lastSeen[o] = lastSeen[o + 1] = lastSeen[o + 2] = 0;
      // Binary search weighted orb CDF.
      const pick = Math.random() * totalWeight;
      let lo = 0, hi = N - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (orbCdf[mid] < pick) lo = mid + 1;
        else hi = mid;
      }
      const orbIdx = lo;
      const r = orbRad[orbIdx];
      const life = Math.max(2, Math.min(32000, Math.floor((1 + Math.random()) * (1 + Math.pow(orbWeight[orbIdx], starLifeExp)))));

      pOrb[i] = orbIdx;
      pLife[i] = life;

      haloAccum += haloStep;
      if (haloAccum >= 32768) {
        haloAccum -= 32768;
        const j = (Math.random() * 4096) | 0;
        // Thin projected limb with a ragged, softly receding inner edge.
        const d = haloTable[j] * r * (s.pulsar ? 0.62 : 1);
        const a = Math.random() * tau;
        const vx = d * Math.cos(a);
        const vy = d * Math.sin(a);
        pOff[o] = vx; pOff[o + 1] = vy; pOff[o + 2] = 0;
        pVel[o] = vx * haloVelScale; pVel[o + 1] = vy * haloVelScale; pVel[o + 2] = 0;
        pHueOff[i] = s.pulsar ? 0.12 * haloHueOff : haloHueOff;
        pFade[i] = s.pulsar ? haloBright * 0.55 : haloBright;
        pHalo[i] = 1;
      } else {
        let j = (Math.random() * 4096) | 0;
        const isSpline = patCode === 18 || (patCode === 19 && Math.random() < 0.35);
        let vx, vy, vz;
        if (s.pulsar && patCode === 18) {
          // A compact volume of hot gas feeds narrow, longer radial jets.
          // Correlate directions along the evolving spline, with a diffuse
          // component between jets to keep the center luminous at all angles.
          const jet = Math.random() < 0.36;
          const u = starTable[j];
          const d = r * (jet ? 0.07 + 0.78 * u : coreMult * 1.9 * u);
          if (jet) {
            const b = biasTable[(Math.random() * 2048) | 0];
            evalSpline((Math.floor(Math.random() * M) + b + biasPhase) * K / M, tempDir, 0);
            const scale = d / Math.sqrt(tempDir[0] ** 2 + tempDir[1] ** 2 + tempDir[2] ** 2 + 1e-12);
            vx = tempDir[0] * scale; vy = tempDir[1] * scale; vz = tempDir[2] * scale;
          } else {
            sampleUnitSphere(tempDir, 0, d);
            vx = tempDir[0]; vy = tempDir[1]; vz = tempDir[2];
          }
          pHueOff[i] = orbWedgeDeg * (1 - u);
        } else if (formSampler) {
          const v = starTable[j] * (Math.random() < 0.5 ? -1 : 1);
          const t = phase + orbPhase[orbIdx] * orbVar;
          pHueOff[i] = orbWedgeDeg * formSampler(tempDir, Math.random(), v, t);
          const scale = r * (1 + coreMult);
          vx = tempDir[0] * scale; vy = tempDir[1] * scale; vz = tempDir[2] * scale;
        } else if (sculpted) {
          const u = Math.random(), a = tau * u;
          const v = starTable[j] * (Math.random() < 0.5 ? -1 : 1);
          const t = phase + orbPhase[orbIdx] * 0.35;
          const radius = r * (1 + coreMult);
          let x, y, z;
          if (patCode === 23) {
            // Pleated curtain along a traveling wave.
            x = (u - 0.5) * 4;
            y = 0.36 * Math.sin(a * 1.4 + t) + v * (0.42 + 0.22 * Math.cos(a * 3 - t));
            z = 0.48 * Math.cos(a * 2.5 - t + v) + 0.13 * Math.sin(a * 9 + t) + v * 0.3;
          } else if (patCode === 24) {
            const theta = 5.6 * u + t + (Math.random() < 0.5 ? Math.PI : 0) + v * 0.55;
            x = 1.55 * u * Math.cos(theta);
            y = 0.76 * u * Math.sin(theta) + v * 0.12;
            z = u * Math.sin(theta + t * 0.4) * 0.62 + v * 0.2;
          } else if (patCode === 25) {
            const loop = 13 * a + t + v * 0.55;
            const height = 0.17 + 0.12 * Math.sin(3 * a - t);
            const d = 0.72 + height * Math.cos(loop) + v * 0.15;
            const theta = a + 0.21 * Math.sin(loop);
            x = d * Math.cos(theta); y = d * Math.sin(theta);
            z = 0.24 * Math.sin(loop) + v * 0.22 + 0.15 * Math.sin(a * 4 + t);
          } else if (patCode === 26) {
            const b = 7 * a + t + v * 0.72;
            const d = 0.85 + (0.38 + 0.12 * Math.sin(t * 1.5)) * Math.cos(b);
            x = d * Math.cos(2 * a); y = d * Math.sin(2 * a);
            z = 0.5 * Math.sin(b) + 0.22 * Math.cos(4 * a - t);
          } else {
            const bell = Math.random() < 0.62;
            const h = Math.abs(v);
            const theta = bell ? a : Math.floor(u * 28) * tau / 28 + h * 0.9;
            const d = bell ? 0.82 * Math.cos(h * 1.55) : 0.57 - h * 0.32;
            x = d * Math.cos(theta) + (bell ? 0 : h * 0.32 * Math.sin(6 * h + t));
            y = (bell ? 0.14 + 0.58 * Math.sin(h * 1.55) : 0.14 - h * 1.65) + 0.09 * Math.sin(6 * theta + t);
            z = d * Math.sin(theta);
          }
          vx = x * radius; vy = y * radius; vz = z * radius;
          pHueOff[i] = orbWedgeDeg * (0.5 + 0.5 * Math.sin(a + t + v));
        } else if (isSpline) {
          const b = biasTable[(Math.random() * 2048) | 0];
          const phaseOff = hasOrbVar ? orbPhaseOff[orbIdx] : 0;
          const t = (Math.floor(Math.random() * M) + b + biasPhase + phaseOff) * K / M;
          evalSpline(t, tempDir, 0);
          if (arcs > 0) j = Math.floor(4095 * arcs * t / K) & 4095;
          const d = (coreMult + starTable[j]) * r;
          const len = Math.sqrt(tempDir[0] * tempDir[0] + tempDir[1] * tempDir[1] + tempDir[2] * tempDir[2]) + 1e-9;
          const scale = d / len;
          vx = tempDir[0] * scale;
          vy = tempDir[1] * scale;
          vz = tempDir[2] * scale;
          pHueOff[i] = 0.5 * orbWedgeDeg * (1 - Math.cos(tau * t / K));
        } else {
          const d = (coreMult + starTable[j]) * r;
          samplePatternDir(patCode, d, tempDir, 0);
          vx = tempDir[0]; vy = tempDir[1]; vz = tempDir[2];
          pHueOff[i] = orbWedgeDeg * (d / r * invCoreDenom);
        }
        // Per-orb rotation breaks copy-pasted orb silhouettes using precomputed trig.
        if (hasOrbVar) {
          const ca = orbCosAng[orbIdx], sa = orbSinAng[orbIdx];
          const rx = vx * ca - vz * sa;
          const rz = vx * sa + vz * ca;
          const ct = orbCosTilt[orbIdx], st = orbSinTilt[orbIdx];
          const ry = vy * ct - rz * st;
          vz = vy * st + rz * ct;
          vx = rx; vy = ry;
        }
        pOff[o] = vx; pOff[o + 1] = vy; pOff[o + 2] = vz;
        pVel[o] = vx * starVelScale; pVel[o + 1] = vy * starVelScale; pVel[o + 2] = vz * starVelScale;
        // Sparse, long-lived highlights ride the same surface as the fine dust.
        pFade[i] = sculpted && (i & 127) === 0 ? 4 : (63 - (j >> 6)) / 63;
        pHalo[i] = 0;
      }
    }
    let ox = pOff[o], oy = pOff[o + 1], oz = pOff[o + 2];
    let vx = pVel[o], vy = pVel[o + 1], vz = pVel[o + 2];
    if (hasSwirl && !pHalo[i]) {
      vx -= oz * swirlAmt;
      vz += ox * swirlAmt;
      pVel[o] = vx;
      pVel[o + 2] = vz;
    }
    if (hasDamp) {
      vx *= damp; vy *= damp; vz *= damp;
      pVel[o] = vx; pVel[o + 1] = vy; pVel[o + 2] = vz;
    }
    pOff[o] = ox + vx;
    pOff[o + 1] = oy + vy;
    pOff[o + 2] = oz + vz;
    pLife[i]--;
  }
  step++;
}

// Keep independent history for each symmetry copy. A missed frame
// invalidates the endpoint (behind the camera, offscreen or hidden).
const lastX = new Float32Array(maxParticles * 3);
const lastY = new Float32Array(maxParticles * 3);
const lastSeen = new Uint32Array(maxParticles * 3);
let sampleFrame = 1;
let firstExposure = true;

function stroke(id, x, y, hue, intensity, maxBlend) {
  if (x < 1 || y < 1 || x >= width - 2 || y >= height - 2) return;
  const continuous = lastSeen[id] === sampleFrame - 1;
  let px = continuous ? lastX[id] : x;
  let py = continuous ? lastY[id] : y;
  lastSeen[id] = sampleFrame;
  lastX[id] = x;
  lastY[id] = y;
  const dx = x - px, dy = y - py;
  // Limit the shutter on extreme near-plane flybys.
  const span = Math.max(Math.abs(dx), Math.abs(dy));
  if (span > 128) {
    px = x - dx * 128 / span;
    py = y - dy * 128 / span;
  }
  if (!continuous && !firstExposure) intensity *= 0.16;
  if (gpu) {
    let k = vertexLength;
    vertices[k++] = x; vertices[k++] = y; vertices[k++] = hue;
    vertices[k++] = intensity; vertices[k++] = px; vertices[k++] = py;
    vertexLength = k;
    return;
  }

  const n = Math.max(1, Math.ceil(Math.min(128, span)));
  intensity /= n;
  let c = hue % 360;
  if (c < 0) c += 360;
  const ci = (c | 0) * 3;
  const r = intensity * localWheel[ci];
  const g = intensity * localWheel[ci + 1];
  const b = intensity * localWheel[ci + 2];
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n;
    const sx = px + (x - px) * t - 0.5, sy = py + (y - py) * t - 0.5;
    const ix = sx | 0, iy = sy | 0;
    const u = sx - ix, v = sy - iy;
    const at = (ix + iy * width) * 3;
    splat(at, r, g, b, (1 - u) * (1 - v), maxBlend);
    splat(at + 3, r, g, b, u * (1 - v), maxBlend);
    splat(at + width * 3, r, g, b, (1 - u) * v, maxBlend);
    splat(at + width * 3 + 3, r, g, b, u * v, maxBlend);
  }
}

function splat(at, r, g, b, weight, maxBlend) {
  r *= weight; g *= weight; b *= weight;
  if (maxBlend) {
    if (r + g + b > light[at] + light[at + 1] + light[at + 2]) {
      light[at] = r;
      light[at + 1] = g;
      light[at + 2] = b;
    }
  } else {
    light[at] += r;
    light[at + 1] += g;
    light[at + 2] += b;
  }
}

function draw(seconds, fresh) {
  const s = settings;
  const remaining = 1 - (clock - Math.floor(clock));
  const renderStep = step - remaining;
  const blendVal = cycledValue(11, s.blend);
  const retention = fresh ? 0 : Math.pow(blendVal / 100, seconds * 60);
  const stride = width * 3;
  // Decouple lateral diffusion (0..100%) from persistence so long trails can stay razor-sharp.
  const diffusion = (s.diffusion / 100) * 0.2 * Math.min(1, seconds * 60);
  const center = retention * (1 - 4 * diffusion);
  const neighbor = retention * diffusion;
  firstExposure = fresh;
  sampleFrame += fresh ? 2 : 1;
  vertexLength = 0;
  if (!gpu) diffuseLight(light, stride, center, neighbor);

  const whiteFloor = s.whiteFloor / 100;
  if (!gpu && whiteFloor !== lastWheelFloor) {
    fillWheel(localWheel, whiteFloor);
    lastWheelFloor = whiteFloor;
  }

  const N = s.orbs;
  const symMode = s.symmetry === 'Single' ? 0 : s.symmetry === 'Triad' ? 2 : 1;
  const maxBlend = s.blendMode === 'Max · Crisp';
  const count = s.stars;
  const copies = symMode === 0 ? 1 : symMode === 2 ? 3 : 2;
  // Max blending doesn't pile up energy across frames, so boost per-particle intensity.
  const blendBoost = maxBlend ? 4.2 / Math.max(0.2, 1 - retention) : 1;
  const exposure = (1 - retention) * size * size / (count * copies) * (s.brightness / 100) * (1.2 + s.bias / 220) * blendBoost;
  const hueBase = s.hue + (s.hueFrames ? 360 * renderStep / s.hueFrames : 0);
  const wedge = s.wedge + (s.maxWedge - s.wedge) * (1 - Math.cos(renderStep * Math.PI / Math.max(1, s.wedgeFrames))) * 0.5;
  const hueOff = hueBase - 0.5 * wedge;
  const hueSlope = wedge + s.twist;
  const fadeScale = s.fade / 100;
  const starBase = 1 - fadeScale;
  const fogScale = s.depthFog / 100;
  const refDist = Math.max(1200, s.radiusMax * 3.8);
  const fogStart = refDist * 0.6;
  const fogInv = 1 / (refDist * 1.4);
  const fogK = fogScale * 2.2;
  const focal = size * 0.85;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const cos120 = -0.5;
  const sin120 = 0.8660254;

  // Interpolate the complete view transform before projecting. Halos
  // remain camera-facing, while star geometry rotates in world space.
  for (let j = 0; j < N * 3; j++) viewQ[j] = orbQ[j] + remaining * (prevQ[j] - orbQ[j]);
  for (let j = 0; j < 9; j++) viewBasis[j] = camMat[j] + remaining * (prevBasis[j] - camMat[j]);
  const [xx, xy, xz, yx, yy, yz, zx, zy, zz] = viewBasis;

  // Hoist per-orb hue and depth-fog exposure (runs ~200-500x instead of ~60,000x).
  for (let i = 0; i < N; i++) {
    const f = orbFactor[i];
    orbHue[i] = s.pulsar ? hueBase + 0.22 * f * hueSlope : hueOff + f * hueSlope;
    let exp = exposure;
    if (s.pulsar) {
      // A core fills the field of view as the camera enters it. Compensate
      // for the finite particle budget and let the highlights overexpose.
      const depth = Math.max(0.05, viewQ[i * 3 + 2] / orbRad[i]);
      exp *= 1.6 + 2.5 / (0.12 + depth * depth);
      // Unresolved shells fade into their cores in the distance.
      limbVisibility[i] = 1 / (1 + 0.018 * depth * depth);
    }
    if (fogK > 0.001) {
      const qz = viewQ[i * 3 + 2];
      if (qz > fogStart) {
        const d = (qz - fogStart) * fogInv;
        exp /= 1 + fogK * d * d;
      }
    }
    orbExposure[i] = exp;
  }

  for (let i = 0, o = 0; i < count; i++, o += 3) {
    const orbIdx = pOrb[i];
    const oq = orbIdx * 3;
    const qx = viewQ[oq], qy = viewQ[oq + 1], qz = viewQ[oq + 2];
    const dx = pOff[o] - remaining * pVel[o];
    const dy = pOff[o + 1] - remaining * pVel[o + 1];
    const dz = pOff[o + 2] - remaining * pVel[o + 2];
    const ox = pHalo[i] ? dx : xx * dx + xy * dy + xz * dz;
    const oy = pHalo[i] ? dy : yx * dx + yy * dy + yz * dz;
    const oz = pHalo[i] ? dz : zx * dx + zy * dy + zz * dz;
    const hue = orbHue[orbIdx] + pHueOff[i];
    const bright = s.pulsar && pHalo[i] ? pFade[i] * limbVisibility[orbIdx] : pFade[i];
    const intensity = orbExposure[orbIdx] * (pHalo[i] ? 1.45 * bright : (starBase + fadeScale * bright) * (0.35 + 1.4 * bright));
    const z1 = qz + oz;
    if (z1 > 8) {
      const s1 = focal / z1;
      stroke(o, halfW + (qx + ox) * s1, halfH - (qy + oy) * s1, hue, intensity, maxBlend);
      if (symMode === 2) {
        stroke(o + 1, halfW + (qx + ox * cos120 - oy * sin120) * s1, halfH - (qy + ox * sin120 + oy * cos120) * s1, hue + 14, intensity, maxBlend);
        stroke(o + 2, halfW + (qx + ox * cos120 + oy * sin120) * s1, halfH - (qy - ox * sin120 + oy * cos120) * s1, hue - 14, intensity, maxBlend);
      }
    }
    if (symMode === 1) {
      const z2 = qz - oz;
      if (z2 > 8) {
        const s2 = focal / z2;
        stroke(o + 1, halfW + (qx - ox) * s2, halfH - (qy - oy) * s2, hue, intensity, maxBlend);
      }
    }
  }

  if (gpu) {
    gpu.render(vertices, vertexLength, center, neighbor, {
      bloom: s.bloom / 100 * 1.32,
      grain: s.grain / 100,
      veil: s.veil / 100,
      toneMode: s.toneMode === 'Filmic' ? 1 : s.toneMode === 'Chromatic' ? 2 : 0,
      maxBlend,
      whiteFloor,
      dt: seconds
    });
    return;
  }

  tonemapToImageData(light, pixels, pixels32, {
    toneMode: s.toneMode === 'Filmic' ? 1 : s.toneMode === 'Chromatic' ? 2 : 0,
    grain: s.grain / 100,
    seed: step
  });
  context.putImageData(pixels, 0, 0);
}

function selectRenderer() {
  gpu = null;
  if (renderer.value !== 'cpu') {
    try {
      cachedRenderer ??= createRenderer(gpuCanvas, renderer.value === 'auto', true);
      if (cachedRenderer && (renderer.value === 'gpu' || !cachedRenderer.software)) {
        gpu = cachedRenderer;
      }
    } catch (error) {
      console.warn('WebGL renderer unavailable', error);
    }
  }
  resize();
}

gpuCanvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  cachedRenderer = null;
  gpu = null;
  resize();
});
gpuCanvas.addEventListener('webglcontextrestored', selectRenderer);

function resize() {
  const surface = gpuCanvas.isConnected ? gpuCanvas : canvas;
  const limit = Number(resolution.value);
  const scale = resolution.value === 'native' ? devicePixelRatio :
    Math.min(devicePixelRatio, limit / surface.clientWidth, limit * 0.75 / surface.clientHeight);
  width = Math.max(2, Math.round(surface.clientWidth * scale));
  height = Math.max(2, Math.round(surface.clientHeight * scale));
  size = Math.min(width, height);
  if (gpu) {
    gpuCanvas.width = width;
    gpuCanvas.height = height;
    if (!gpu.resize(width, height)) gpu = null;
  }
  const target = gpu ? gpuCanvas : canvas;
  if (surface !== target) surface.replaceWith(target);
  renderer.options[0].textContent = gpu ? 'Automatic · GPU' : 'Automatic · Software';
  renderer.options[1].textContent = !gpu && renderer.value === 'gpu' ? 'GPU unavailable · using software' : 'GPU · WebGL 2';
  if (gpu) {
    vertices ??= new Float32Array(maxParticles * 3 * 6);
    light = pixels = pixels32 = null;
  } else {
    canvas.width = width;
    canvas.height = height;
    light = new Float32Array(width * height * 3);
    pixels = context.createImageData(width, height);
    pixels32 = new Uint32Array(pixels.data.buffer);
  }
  if (step && !dirty) draw(0, true);
}

let last;
function frame(now) {
  requestAnimationFrame(frame);
  const elapsedMs = last === undefined ? 0 : Math.min(100, now - last);
  last = now;
  if (!dirty && !repaint && (paused || elapsedMs <= 0)) return;
  if (!dirty) clock += elapsedMs * tps / 1000;
  if (clock >= totalFrames) {
    const remainder = clock - totalFrames;
    if (form.elements.cycle.checked) navigate(1);
    else choose(active);
    clock = remainder;
  }
  if (dirty) launch();
  // Give the opening frame visible expansion, especially with reduced motion.
  if (paused && dirty) clock = 32;
  const target = Math.floor(clock) + 2;
  while (step < target) advance();
  draw(elapsedMs / 1000, dirty || (paused && repaint));
  repaint = false;
  dirty = false;
}

choose(active);
selectRenderer();
window.addEventListener('resize', resize);
requestAnimationFrame(frame);

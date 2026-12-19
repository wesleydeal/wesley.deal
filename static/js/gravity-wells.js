import { presets } from './gravity-presets.js';
import { createRenderer } from './gravity-renderer.js';
import { wheel, diffuseLight, tonemapToImageData, appendFields, setupConfigurator } from './mbss-shell.js';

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
const storageKey = 'lab-gravity-wells';
const tau = 2 * Math.PI;
let paused = motionPreference.matches;
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  // Local storage is optional.
}

const legacyNames = ['Rose Storm', 'Violet Globe', 'Green Cascade'];
const legacy = legacyNames[saved.theme];
const selectedName = legacy || saved.theme;
let active = presets.findIndex(p => p.name === selectedName || (p.previousName && p.previousName === selectedName));
if (active < 0) active = 0;
const overrides = saved.overrides && typeof saved.overrides === 'object' ? saved.overrides : {};
if (legacy) overrides[legacy] = saved;
for (const { name, previousName } of presets) {
  if (previousName && overrides[previousName]) {
    overrides[name] ??= overrides[previousName];
    delete overrides[previousName];
  }
}
form.elements.cycle.checked = saved.cycle ?? (!saved.theme || saved.theme === 'cycle');
let settings;
const defaultTps = 20;
let tps = Number.isInteger(saved.tps) ? saved.tps : defaultTps;
const renderer = form.elements.renderer;
renderer.value = saved.renderer || 'auto';
if (!renderer.value) renderer.value = 'auto';
const resolution = form.elements.resolution;
resolution.value = saved.resolution || '960';
if (!resolution.value) resolution.value = '960';
let clock = 0;
let dirty = true;
let repaint = false;
let pathPhase = 0;
const launchFields = new Set(['pattern', 'particles', 'emitters', 'emitSpeed', 'shells']);

for (const preset of presets) {
  let label = preset.name;
  if (preset.pattern.startsWith('Globe Lines')) {
    label = `Wire Globe ${preset.pattern.split(' - ')[1]} · ${preset.name.replace(/ Wire Globes?$/, '')}`;
  } else if (preset.pattern === 'Tilted rings') {
    label = `Tilted Rings · ${preset.name}`;
  } else if (preset.pattern === 'Twisted ribbon') {
    label = `Ribbon · ${preset.name.replace(' Ribbon', '')}`;
  }
  form.elements.theme.append(new Option(label, preset.name));
}

const fields = new Map();
const addFields = (id, specs) => appendFields(id, specs, fields);

addFields('sim-fields', [
  ['tps', 'Playback speed', 1, 100],
  ['particles', 'Particles', 1000, 99999],
  ['gravity', 'Attractor gravity', 0, 30000],
  ['spin', 'Spin', -30, 30],
  ['trails', 'Blending', 0, 99]
]);
addFields('emitter-fields', [
  ['pattern', 'Emitter pattern', [...new Set([...presets.map(p => p.pattern), 'Globe Points - 12'])], null, 1, true],
  ['emitters', 'Emitters', 1, 9], ['wells', 'Attractors', 1, 9],
  ['emitSpeed', 'Emit speed', 1, 999], ['radius', 'Attractor radius', 0, 99],
  ['shells', 'Expansion shells', 1, 99], ['motionSteps', 'Motion steps', 1, 9999],
  ['frames', 'Frames per cycle', 50, 9999, 1, true]
]);
addFields('cycle-fields', [
  ['modulation', 'Cycle property', ['None', 'Gravity', 'Blending']]
]);
addFields('color-mode-fields', [
  ['hueMode', 'Hue computation', [...new Set(presets.map(p => p.hueMode))]],
  ['brightnessMode', 'Brightness source', ['Velocity', 'Distance']]
]);
addFields('luminance-fields', [
  ['multiplier', 'Multiplier', 1, 9999],
  ['brightness', 'Cone brightness', 1, 100],
  ['fade', 'Darkness fade', 0, 100],
  ['bias', 'Brightness bias', 0, 999]
]);
addFields('hue-fields', [
  ['hue', 'Wheel start angle', 0, 360],
  ['twist', 'Twist angle', -999, 999],
  ['wedge', 'Starting wedge', 0, 360],
  ['maxWedge', 'Ending wedge', 0, 360],
  ['wedgeFrames', 'Wedge frames', 1, 99999],
  ['hueFrames', 'Hue cycle frames', 0, 99999]
]);
addFields('stereo-fields', [
  ['stereo', 'Stereo separation', 0, 2000],
  ['offset', 'Stereo hue offset', 0, 359]
]);

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      theme: settings.name, cycle: form.elements.cycle.checked, tps, resolution: resolution.value, renderer: renderer.value, overrides
    }));
  } catch {
    // Keep session edits if storage is unavailable.
  }
}

function updateField(name, field) {
  const value = field.type === 'range' ? field.valueAsNumber : field.value;
  if (name === 'tps') tps = value;
  else settings[name] = value;
  const output = field.parentElement.querySelector('output');
  const units = { tps: ' TPS', trails: '%', spin: ' mrad/tick' };
  if (output) output.value = value.toLocaleString() + (units[name] || '');
}

function choose(index) {
  active = (index + presets.length) % presets.length;
  const preset = presets[active];
  settings = { spin: 0, stereo: 0, offset: 240, modulation: 'None', ...preset };
  form.elements.theme.value = preset.name;
  for (const [name, field] of fields) {
    field.value = name === 'tps' ? tps : overrides[preset.name]?.[name] ?? settings[name];
    if (!field.value) field.value = settings[name];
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
  } else if (fields.has(field.name)) {
    updateField(field.name, field);
    if (field.name !== 'tps') {
      overrides[settings.name] = { ...settings };
      if (launchFields.has(field.name)) {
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

const particles = new Float32Array(99999 * 8);
const wells = new Float32Array(27);
const previousWells = new Float32Array(wells.length);
let step, light, pixels, pixels32;
let width, height, size;

// The original uses a uniform cubic B-spline for attractor motion.
// Store control points in thousandths of the original world unit.
const paths = new Float32Array(9 * 3 * 4);
function randomCoordinate(axis) {
  return axis % 3 === 2 ? Math.random() * 1500 : (Math.random() - 0.5) * 2000;
}

function moveWells() {
  if (pathPhase >= 1) {
    pathPhase -= 1;
    for (let axis = 0; axis < wells.length; axis++) {
      const base = axis * 4;
      paths.copyWithin(base, base + 1, base + 4);
      paths[base + 3] = randomCoordinate(axis);
    }
  }
  const t = pathPhase;
  const u = 1 - t;
  const a = u ** 3 / 6;
  const b = (4 - 6 * t * t + 3 * t ** 3) / 6;
  const c = (4 - 6 * u * u + 3 * u ** 3) / 6;
  const d = t ** 3 / 6;
  previousWells.set(wells);
  for (let axis = 0; axis < settings.wells * 3; axis++) {
    const base = axis * 4;
    wells[axis] = a * paths[base] + b * paths[base + 1] + c * paths[base + 2] + d * paths[base + 3];
  }
  pathPhase += 1 / settings.motionSteps;
}

function launch() {
  const { pattern, emitters, shells, emitSpeed } = settings;
  const divisions = Number(pattern.split(' - ')[1]);
  const origins = Array.from({ length: emitters }, () => [
    (Math.random() - 0.5) * 1500, (Math.random() - 0.5) * 1500, Math.random() * 1500
  ]);
  pathPhase = 0;
  for (let i = 0; i < paths.length; i++) paths[i] = randomCoordinate(Math.floor(i / 4));
  if (pattern === 'Orbital arcs') {
    moveWells();
    pathPhase = 0;
  }
  for (let i = 0; i < settings.particles; i++) {
    const index = i * 8;
    const emitter = Math.floor(Math.random() * emitters);
    const direction = emitter * tau / emitters;
    const shell = Math.floor(Math.random() * shells);
    if (pattern === 'Orbital arcs') {
      // A tangential launch at sqrt(gravity) balances this integrator's 1/r force.
      const phase = direction + shell * 0.8 + Math.random() * 1.2;
      const tilt = 0.45 + shell * 0.38;
      const radius = 220 + 590 * (shell + Math.random() * 0.12) / shells;
      const speed = emitSpeed * (0.98 + Math.random() * 0.04);
      const radial = radius * Math.sin(phase);
      const tangent = speed * Math.cos(phase);
      particles[index] = wells[0] + radius * Math.cos(phase);
      particles[index + 1] = wells[1] + radial * Math.cos(tilt);
      particles[index + 2] = wells[2] + radial * Math.sin(tilt);
      particles[index + 3] = -speed * Math.sin(phase);
      particles[index + 4] = tangent * Math.cos(tilt);
      particles[index + 5] = tangent * Math.sin(tilt);
      particles[index + 6] = particles[index + 7] = speed;
      continue;
    }
    let angle = Math.random() * tau;
    let latitude = Math.asin(Math.random() * 2 - 1);
    let velocity = emitSpeed * (shell + 1);
    if (divisions) {
      const ring = Math.floor(Math.random() * divisions);
      const latitudeLine = Math.random() < 0.5;
      if (pattern.includes('Points') || latitudeLine) {
        latitude = Math.PI * (0.5 - ring / divisions);
      }
      if (pattern.includes('Points') || !latitudeLine) {
        angle = Math.floor(Math.random() * divisions) * tau / divisions;
      }
    }
    if (pattern.startsWith('Disk')) {
      latitude = 0;
      velocity *= Math.random();
    }
    let x = Math.cos(angle) * Math.cos(latitude);
    let y = Math.sin(latitude);
    let z = Math.sin(angle) * Math.cos(latitude);
    const plane = Math.floor(Math.random() * 3);
    if (pattern === 'Disk in Y-Z Plane' || (pattern === 'Disks in All Planes' && plane === 0)) {
      [x, y] = [y, x];
    } else if (pattern === 'Disks in All Planes' && plane === 2) {
      [y, z] = [z, y];
    } else if (pattern === 'Torus knot') {
      const tube = 2 * angle + shell * 0.35;
      const around = 3 * angle + direction;
      const radius = 1 + 0.32 * Math.cos(tube);
      x = radius * Math.cos(around);
      y = 0.32 * Math.sin(tube) + 0.06 * Math.sin(latitude);
      z = radius * Math.sin(around);
    } else if (pattern === 'Twisted ribbon') {
      const across = 0.24 * Math.sin(latitude);
      const twist = 2 * angle + shell * 0.3;
      const radius = 1 + across * Math.cos(twist);
      x = radius * Math.cos(angle);
      y = across * Math.sin(twist) + 0.25 * Math.sin(3 * angle + direction);
      z = radius * Math.sin(angle);
    } else if (pattern === 'Fluted shell') {
      const crest = Math.cos(5 * angle + shell * 0.8);
      const ridge = crest * (0.18 + 0.24 * Math.abs(y));
      x *= 1 + ridge;
      z *= 1 + ridge;
      y += 0.28 * crest * Math.cos(latitude);
    } else if (pattern === 'Saddle grid') {
      // Pin one coordinate to a grid line and drape both families over a saddle.
      let u = angle / Math.PI - 1;
      let v = Math.sin(latitude);
      if (Math.random() < 0.5) u = Math.round(u * 8) / 8;
      else v = Math.round(v * 8) / 8;
      const turn = direction + shell * 0.35;
      x = u * Math.cos(turn) - v * Math.sin(turn);
      y = 0.65 * (u * u - v * v) + 0.28 * v;
      z = u * Math.sin(turn) + v * Math.cos(turn);
    } else if (pattern === 'Petal fan') {
      y = 0.5 * Math.sin(3 * angle + shell) + y * 0.15;
    } else if (pattern === 'Cascade') {
      y = Math.abs(y) - 0.82;
      x *= 0.6;
    } else if (pattern === 'Twin spirals') {
      const turn = direction + 4 * latitude;
      x = Math.cos(turn);
      y = Math.sin(turn);
      velocity *= 0.6 + 0.4 * Math.cos(latitude);
    } else if (pattern === 'Tilted rings') {
      x = Math.cos(angle);
      y = Math.sin(angle) * Math.cos(shell);
      z = Math.sin(angle) * Math.sin(shell);
    } else if (pattern === 'Crystal lattice') {
      x = Math.round(x * 7) / 7;
      y = Math.round(y * 7) / 7;
    }
    particles[index] = origins[emitter][0];
    particles[index + 1] = origins[emitter][1];
    particles[index + 2] = origins[emitter][2];
    particles[index + 3] = x * velocity;
    particles[index + 4] = y * velocity;
    particles[index + 5] = z * velocity;
    particles[index + 6] = particles[index + 7] = 0;
  }
  step = 0;
  light?.fill(0);
}

function advance() {
  const population = settings.particles;
  moveWells();
  const count = settings.wells * 3;
  const gravity = settings.modulation === 'Gravity'
    ? settings.gravity * (0.92 - 0.75 * Math.cos(tau * step / 500)) : settings.gravity;
  // Rotate the transverse velocity without adding kinetic energy.
  const radians = settings.spin / 1000;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  for (let i = 0; i < population * 8; i += 8) {
    let vx = particles[i + 3];
    let vy = particles[i + 4];
    let vz = particles[i + 5];
    for (let j = 0; j < count; j += 3) {
      const dx = wells[j] - particles[i];
      const dy = wells[j + 1] - particles[i + 1];
      const dz = wells[j + 2] - particles[i + 2];
      const pull = gravity / Math.max(1, dx * dx + dy * dy + dz * dz);
      vx += dx * pull;
      vy += dy * pull;
      vz += dz * pull;
    }
    if (radians) {
      const rotatedX = vx * cosine - vy * sine;
      vy = vx * sine + vy * cosine;
      vx = rotatedX;
    }
    particles[i + 3] = vx;
    particles[i + 4] = vy;
    particles[i + 5] = vz;
    particles[i] += vx;
    particles[i + 1] += vy;
    particles[i + 2] += vz;
    particles[i + 7] = particles[i + 6];
    particles[i + 6] = Math.sqrt(vx * vx + vy * vy + vz * vz);
  }
  step++;
}

function plot(x, y, hue, intensity) {
  if (x < 1 || y < 1 || x >= width - 1 || y >= height - 1) return;
  if (gpu) {
    vertices[vertexLength++] = x;
    vertices[vertexLength++] = y;
    vertices[vertexLength++] = hue;
    vertices[vertexLength++] = intensity;
    return;
  }
  let c = hue % 360;
  if (c < 0) c += 360;
  const color = (c | 0) * 3;
  const at = ((x | 0) + (y | 0) * width) * 3;
  light[at] += intensity * wheel[color];
  light[at + 1] += intensity * wheel[color + 1];
  light[at + 2] += intensity * wheel[color + 2];
}

function draw(seconds, fresh) {
  const s = settings;
  // The integrator is one step ahead. Its last displacement is exactly
  // the updated velocity, so we can recover the previous position directly.
  const remaining = 1 - (clock - Math.floor(clock));
  const renderStep = step - remaining;
  const blending = s.modulation === 'Blending' ? s.trails * (0.83 + 0.17 * Math.cos(renderStep * tau / 500)) : s.trails;
  const retention = fresh ? 0 : Math.pow(blending / 100, seconds * 60);
  const stride = width * 3;
  // Scale diffusion as well as decay so fast displays don't smear trails.
  const diffusion = 0.2 * Math.min(1, seconds * 60);
  const center = retention * (1 - 4 * diffusion);
  const neighbor = retention * diffusion;
  vertexLength = 0;
  if (!gpu) diffuseLight(light, stride, center, neighbor);
  const exposure = (1 - retention) * size * size / s.particles * s.brightness / 100;
  const hue = s.hue + (s.hueFrames ? 360 * renderStep / s.hueFrames : 0);
  const wedge = s.wedge + (s.maxWedge - s.wedge) * (1 - Math.cos(renderStep * Math.PI / s.wedgeFrames)) / 2;
  // One focal length separates the camera from the near side of the emitter volume.
  const camera = 1000;
  const focal = size * 0.85;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const maxX = width - 1;
  const maxY = height - 1;
  const emitSpeed = s.emitSpeed;
  const multScale = s.multiplier / 24000;
  const biasOffset = s.bias / 180;
  const fadeScale = s.fade / 100;
  const stereo = s.stereo;
  const stereoScale = stereo * size / 5000;
  const offset = s.offset;
  const hueBase = hue - 0.5 * wedge;
  const hueSlope = wedge + s.twist;
  const hueMode = s.hueMode === 'Star Distance' ? 1
    : s.hueMode === 'Star Acceleration' ? 2
    : s.hueMode === 'Doppler Effect' ? 3 : 0;
  const distBrightness = s.brightnessMode === 'Distance';
  const needDist = hueMode === 1 || distBrightness;
  const limit = s.particles * 8;

  for (let i = 0; i < limit; i += 8) {
    const vz = particles[i + 5];
    const pz = particles[i + 2] - remaining * vz;
    const depth = camera + pz;
    if (depth < 50) continue;
    const px = particles[i] - remaining * particles[i + 3];
    const py = particles[i + 1] - remaining * particles[i + 4];
    const projection = focal / depth;
    const x = halfW + px * projection;
    const y = halfH + py * projection;
    if (!stereo && (x < 1 || y < 1 || x >= maxX || y >= maxY)) continue;

    const vCurr = particles[i + 6];
    const vPrev = particles[i + 7];
    const velocity = vCurr + remaining * (vPrev - vCurr);
    const distance = needDist ? Math.sqrt(px * px + py * py + pz * pz) : 0;

    let value;
    if (hueMode === 0) {
      value = velocity / (velocity + emitSpeed);
    } else if (hueMode === 1) {
      value = distance / (distance + 1200);
    } else if (hueMode === 2) {
      const acceleration = vCurr >= vPrev ? vCurr - vPrev : vPrev - vCurr;
      value = acceleration / (acceleration + 0.2);
    } else {
      value = 0.5 + 0.5 * vz / (velocity > 0.01 ? velocity : 0.01);
    }

    const colorAngle = hueBase + value * hueSlope;
    const source = distBrightness ? distance * 0.01 : velocity;
    let strength = source * multScale;
    if (strength > 5) strength = 5;
    const intensity = exposure * (biasOffset + strength) * (1 - fadeScale * (1 - value));

    if (gpu) {
      plot(x, y, colorAngle, intensity);
      if (stereo) plot(x + stereoScale * (camera / depth - 1), y, colorAngle + offset, intensity);
    } else {
      if (x >= 1 && y >= 1 && x < maxX && y < maxY) {
        const at = ((x | 0) + (y | 0) * width) * 3;
        let c = colorAngle % 360;
        if (c < 0) c += 360;
        const ci = (c | 0) * 3;
        light[at] += intensity * wheel[ci];
        light[at + 1] += intensity * wheel[ci + 1];
        light[at + 2] += intensity * wheel[ci + 2];
      }
      if (stereo) {
        const sx = x + stereoScale * (camera / depth - 1);
        if (sx >= 1 && y >= 1 && sx < maxX && y < maxY) {
          const at = ((sx | 0) + (y | 0) * width) * 3;
          let c = (colorAngle + offset) % 360;
          if (c < 0) c += 360;
          const ci = (c | 0) * 3;
          light[at] += intensity * wheel[ci];
          light[at + 1] += intensity * wheel[ci + 1];
          light[at + 2] += intensity * wheel[ci + 2];
        }
      }
    }
  }
  for (let j = 0; j < s.wells * 3; j += 3) {
    const x = wells[j] + remaining * (previousWells[j] - wells[j]);
    const y = wells[j + 1] + remaining * (previousWells[j + 1] - wells[j + 1]);
    const z = wells[j + 2] + remaining * (previousWells[j + 2] - wells[j + 2]);
    const scale = focal / (camera + z);
    for (let k = 0; k < s.radius * 6; k++) {
      const r = Math.sqrt(k / 6) * size / 420;
      plot(halfW + x * scale + r * Math.cos(k * 2.4),
        halfH + y * scale + r * Math.sin(k * 2.4), hue, exposure * 4);
    }
  }
  if (gpu) {
    gpu.render(vertices, vertexLength, center, neighbor);
    return;
  }
  tonemapToImageData(light, pixels, pixels32);
  context.putImageData(pixels, 0, 0);
}

function selectRenderer() {
  gpu = null;
  if (renderer.value !== 'cpu') {
    try {
      cachedRenderer ??= createRenderer(gpuCanvas, renderer.value === 'auto');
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
    // Two stereo points per particle plus the nine largest attractors.
    vertices ??= new Float32Array((99999 * 2 + 9 * 99 * 6) * 4);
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
  if (clock >= settings.frames) {
    const remainder = clock - settings.frames;
    if (form.elements.cycle.checked) navigate(1);
    else choose(active);
    clock = remainder;
  }
  if (dirty) launch();
  // Give the first frame a visible radius, especially with reduced motion.
  if (paused && dirty) clock = 16;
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

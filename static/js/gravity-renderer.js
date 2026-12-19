// Two linear-light targets keep trail history on the GPU, with optional
// quarter-res separable bloom, selectable tone curves, max blending, and subtle texture.
const fullscreen = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const diffuse = `#version 300 es
precision highp float;
uniform highp sampler2D history;
uniform vec2 weights;
out vec4 result;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec3 neighbors = texelFetchOffset(history, p, 0, ivec2(1, 0)).rgb
                 + texelFetchOffset(history, p, 0, ivec2(-1, 0)).rgb
                 + texelFetchOffset(history, p, 0, ivec2(0, 1)).rgb
                 + texelFetchOffset(history, p, 0, ivec2(0, -1)).rgb;
  result = vec4(weights.x * texelFetch(history, p, 0).rgb + weights.y * neighbors, 1.0);
}`;

// Quarter-res downsample with soft highlight extraction for crisp-core bloom.
const downsample = `#version 300 es
precision mediump float;
uniform mediump sampler2D source;
uniform vec2 invSize;
out vec4 result;
void main() {
  vec2 uv = gl_FragCoord.xy * invSize;
  vec2 d = invSize * 0.25;
  vec3 c = texture(source, uv + vec2(-d.x, -d.y)).rgb
         + texture(source, uv + vec2( d.x, -d.y)).rgb
         + texture(source, uv + vec2(-d.x,  d.y)).rgb
         + texture(source, uv + vec2( d.x,  d.y)).rgb;
  result = vec4(c * 0.25, 1.0);
}`;

// Build the separable filter once when compiling the program. Pair adjacent
// texels in a linear lookup so even the outer halo has no missing samples.
function bloomBlur(softGlow) {
  const radius = softGlow ? 14 : 4;
  const weights = new Float64Array(radius + 1);
  // Keep the original five bilinear taps for Gravity Wells.
  if (!softGlow) weights.set([0.227027, 0.194595, 0.121621, 0.054054, 0.016216]);
  else for (const [sigma, mix] of [[1.68, 0.62], [4.8, 0.38]]) {
    const gaussian = x => Math.exp(-0.5 * (x / sigma) ** 2);
    let sum = 1;
    for (let i = 1; i <= radius; i++) sum += 2 * gaussian(i);
    for (let i = 0; i <= radius; i++) weights[i] += mix * gaussian(i) / sum;
  }
  let taps = '';
  for (let i = 1; i < radius; i += 2) {
    const weight = weights[i] + weights[i + 1];
    const offset = i + weights[i + 1] / weight;
    taps += `
      c += (texture(source, uv + span * ${offset}).rgb
          + texture(source, uv - span * ${offset}).rgb) * ${weight};`;
  }
  return `#version 300 es
precision highp float;
uniform mediump sampler2D source;
uniform vec2 invSize;
uniform vec2 dir;
out vec4 result;
void main() {
  vec2 uv = gl_FragCoord.xy * invSize;
  vec2 span = dir * invSize;
  vec3 c = texture(source, uv).rgb * ${weights[0]};
  ${taps}
  result = vec4(c, 1.0);
}`;
}

const display = `#version 300 es
precision mediump float;
uniform mediump sampler2D image;
uniform mediump sampler2D bloomTex;
uniform vec2 invFullSize;
uniform float bloomAmount;
uniform float grainAmount;
uniform float veilAmount;
uniform float time;
uniform int toneMode;
out vec4 result;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 chromatic(vec3 light) {
  float m = max(light.r, max(light.g, light.b));
  if (m <= 1e-5) return vec3(0.0);
  float mapped = m / (m + 0.72);
  vec3 ratio = light / m;
  // Blend softly toward white only at very high intensity to keep cores jewel-toned.
  float bleach = smoothstep(1.2, 6.0, m) * 0.55;
  return mix(ratio * mapped, vec3(mapped), bleach);
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec3 light = texelFetch(image, px, 0).rgb;

  if (bloomAmount > 0.001) {
    vec2 uv = gl_FragCoord.xy * invFullSize;
    vec3 glow = texture(bloomTex, uv).rgb;
    if (veilAmount > 0.001) {
      vec2 np = uv * vec2(7.0, 5.0) + vec2(time * 0.035, -time * 0.02);
      float n = valueNoise(np) * 0.65 + valueNoise(np * 2.13 + vec2(time * 0.05, 1.7)) * 0.35;
      glow *= 1.0 + veilAmount * (n - 0.5) * 1.1;
    }
    light += glow * bloomAmount;
  }

  vec3 color;
  if (toneMode == 1) {
    color = aces(light * 1.15);
  } else if (toneMode == 2) {
    color = chromatic(light);
  } else {
    color = light / (light + 0.8);
  }

  if (grainAmount > 0.001) {
    float g = hash12(gl_FragCoord.xy + fract(time * 13.73) * 251.0) - 0.5;
    float lum = dot(color, vec3(0.299, 0.587, 0.114));
    // Stronger anti-banding dither in dim skirts, crisp clean blacks and highlights.
    color = clamp(color + g * grainAmount * (0.018 + 0.045 * smoothstep(0.0, 0.12, lum) * (1.0 - lum * 0.5)), 0.0, 1.0);
  }

  result = vec4(color, 1.0);
}`;

const points = `#version 300 es
layout(location=0) in vec4 particle;
uniform vec2 scale;
uniform float whiteFloor;
out vec3 energy;
void main() {
  gl_Position = vec4((floor(particle.xy) + 0.5) * scale + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = 1.0;
  float h = floor(mod(particle.z, 360.0));
  vec3 angle = mod(h - vec3(0.0, 120.0, 240.0) + 540.0, 360.0);
  vec3 rgb = whiteFloor + (1.0 - whiteFloor) * clamp(2.0 - abs(angle - 180.0) / 60.0, 0.0, 1.0);
  energy = particle.w * rgb;
}`;

const accumulate = `#version 300 es
precision mediump float;
in vec3 energy;
out vec4 result;
void main() {
  result = vec4(energy, 0.0);
}`;

// Each instance is a screen-space stroke. Local coordinates avoid
// precision loss for subpixel motion on large displays.
const strokes = `#version 300 es
layout(location=0) in vec4 particle;
layout(location=1) in vec2 previous;
uniform vec2 scale;
uniform float whiteFloor;
out vec3 energy;
out vec2 local;
flat out float extent;
void main() {
  vec2 delta = particle.xy - previous;
  extent = length(delta);
  vec2 axis = extent > 0.001 ? delta / extent : vec2(1.0, 0.0);
  local = vec2((gl_VertexID & 1) == 0 ? -2.5 : extent + 2.5,
               gl_VertexID < 2 ? -2.5 : 2.5);
  vec2 p = previous + axis * local.x + vec2(-axis.y, axis.x) * local.y;
  gl_Position = vec4(p * scale + vec2(-1.0, 1.0), 0.0, 1.0);
  vec3 angle = mod(particle.z - vec3(0.0, 120.0, 240.0) + 540.0, 360.0);
  vec3 rgb = whiteFloor + (1.0 - whiteFloor) * clamp(2.0 - abs(angle - 180.0) / 60.0, 0.0, 1.0);
  // Integrate a feathered shutter over the segment. Adjacent endpoints
  // share coverage instead of doubling the brightness at each join.
  energy = rgb * particle.w / (1.77245 * max(extent, 0.2));
}`;

const shadeStroke = `#version 300 es
precision highp float;
in vec3 energy;
in vec2 local;
flat in float extent;
out vec4 result;
void main() {
  float x = local.x + 0.5 * max(0.0, 0.2 - extent);
  float shutter = smoothstep(-1.35, 1.35, x)
                - smoothstep(-1.35, 1.35, x - max(extent, 0.2));
  result = vec4(energy * shutter * exp(-local.y * local.y), 0.0);
}`;

export function createRenderer(canvas, automatic, softGlow = false) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: automatic
  });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const software = info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  if (automatic && software) return null;

  function program(vertex, fragment) {
    const id = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(id, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(id));
    return id;
  }

  const blur = program(fullscreen, diffuse);
  const down = program(fullscreen, downsample);
  const glowBlur = program(fullscreen, bloomBlur(softGlow));
  const present = program(fullscreen, display);
  const inject = softGlow ? program(strokes, shadeStroke) : program(points, accumulate);

  const weightsLoc = gl.getUniformLocation(blur, 'weights');
  const scaleLoc = gl.getUniformLocation(inject, 'scale');
  const floorLoc = gl.getUniformLocation(inject, 'whiteFloor');

  const downInvLoc = gl.getUniformLocation(down, 'invSize');
  const blurInvLoc = gl.getUniformLocation(glowBlur, 'invSize');
  const blurDirLoc = gl.getUniformLocation(glowBlur, 'dir');

  const dispImageLoc = gl.getUniformLocation(present, 'image');
  const dispBloomLoc = gl.getUniformLocation(present, 'bloomTex');
  const dispInvFullLoc = gl.getUniformLocation(present, 'invFullSize');
  const dispBloomAmtLoc = gl.getUniformLocation(present, 'bloomAmount');
  const dispGrainLoc = gl.getUniformLocation(present, 'grainAmount');
  const dispVeilLoc = gl.getUniformLocation(present, 'veilAmount');
  const dispTimeLoc = gl.getUniformLocation(present, 'time');
  const dispToneLoc = gl.getUniformLocation(present, 'toneMode');

  gl.useProgram(present);
  gl.uniform1i(dispImageLoc, 0);
  gl.uniform1i(dispBloomLoc, 1);

  const emptyVao = gl.createVertexArray();
  const pointsVao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(pointsVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, softGlow ? 24 : 16, 0);
  if (softGlow) {
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
    gl.vertexAttribDivisor(0, 1);
    gl.vertexAttribDivisor(1, 1);
  }
  gl.bindVertexArray(null);

  gl.blendFunc(gl.ONE, gl.ONE);
  const targets = [0, 1].map(() => ({ texture: gl.createTexture(), buffer: gl.createFramebuffer() }));
  const bloomTargets = [0, 1].map(() => ({ texture: gl.createTexture(), buffer: gl.createFramebuffer() }));

  let fullW = 2, fullH = 2, bloomW = 1, bloomH = 1;
  let current = 0;
  let bufferBytes = 0;
  let lastCenter = NaN;
  let lastNeighbor = NaN;
  let lastFloor = NaN;
  let lastBloom = NaN, lastGrain = NaN, lastVeil = NaN, lastTone = -1;
  let frameTime = 0;

  function allocTarget(target, w, h, filter) {
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
    gl.clear(gl.COLOR_BUFFER_BIT);
    return true;
  }

  function resize(width, height) {
    fullW = width;
    fullH = height;
    bloomW = Math.max(2, Math.ceil(width / 4));
    bloomH = Math.max(2, Math.ceil(height / 4));
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, fullW, fullH);
    gl.scissor(1, 1, Math.max(0, fullW - 2), Math.max(0, fullH - 2));
    gl.useProgram(inject);
    gl.uniform2f(scaleLoc, 2 / fullW, -2 / fullH);
    for (const target of targets) {
      if (!allocTarget(target, fullW, fullH, softGlow ? gl.LINEAR : gl.NEAREST)) return false;
    }
    // In WebGL 2, RGBA16F is always linearly filterable in core (no extension needed).
    gl.viewport(0, 0, bloomW, bloomH);
    for (const target of bloomTargets) {
      if (!allocTarget(target, bloomW, bloomH, gl.LINEAR)) return false;
    }
    gl.viewport(0, 0, fullW, fullH);
    gl.useProgram(down);
    gl.uniform2f(downInvLoc, 1 / bloomW, 1 / bloomH);
    gl.useProgram(glowBlur);
    gl.uniform2f(blurInvLoc, 1 / bloomW, 1 / bloomH);
    gl.useProgram(present);
    gl.uniform2f(dispInvFullLoc, 1 / fullW, 1 / fullH);
    return true;
  }

  function render(vertices, length, center, neighbor, opts) {
    const bloom = opts ? opts.bloom : 0;
    const grain = opts ? opts.grain : 0;
    const veil = opts ? opts.veil : 0;
    const toneMode = opts ? opts.toneMode : 0;
    const maxBlend = opts ? opts.maxBlend : false;
    const whiteFloor = opts ? opts.whiteFloor : 0.085;
    frameTime += opts && opts.dt ? opts.dt : 0.016;

    const prev = targets[current].texture;
    current = 1 - current;
    const next = targets[current];

    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, next.buffer);
    gl.viewport(0, 0, fullW, fullH);

    if (center === 0 && neighbor === 0) {
      gl.clear(gl.COLOR_BUFFER_BIT);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, prev);
      gl.useProgram(blur);
      if (center !== lastCenter || neighbor !== lastNeighbor) {
        gl.uniform2f(weightsLoc, center, neighbor);
        lastCenter = center;
        lastNeighbor = neighbor;
      }
      gl.enable(gl.SCISSOR_TEST);
      gl.bindVertexArray(emptyVao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
    }

    if (length) {
      gl.enable(gl.BLEND);
      gl.blendEquation(maxBlend ? gl.MAX : gl.FUNC_ADD);
      gl.useProgram(inject);
      if (whiteFloor !== lastFloor) {
        gl.uniform1f(floorLoc, whiteFloor);
        lastFloor = whiteFloor;
      }
      gl.bindVertexArray(pointsVao);
      if (vertices.byteLength > bufferBytes) {
        gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW);
        bufferBytes = vertices.byteLength;
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices, 0, length);
      if (softGlow) {
        // Match the history pass so edge pixels cannot accumulate forever.
        gl.enable(gl.SCISSOR_TEST);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, length / 6);
        gl.disable(gl.SCISSOR_TEST);
      } else {
        gl.drawArrays(gl.POINTS, 0, length >>> 2);
      }
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }

    if (bloom > 0.001) {
      gl.bindVertexArray(emptyVao);
      gl.viewport(0, 0, bloomW, bloomH);
      // Downsample full history into bloomTargets[0].
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomTargets[0].buffer);
      gl.bindTexture(gl.TEXTURE_2D, next.texture);
      gl.useProgram(down);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Horizontal blur -> bloomTargets[1].
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomTargets[1].buffer);
      gl.bindTexture(gl.TEXTURE_2D, bloomTargets[0].texture);
      gl.useProgram(glowBlur);
      gl.uniform2f(blurDirLoc, 1.0, 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Vertical blur -> bloomTargets[0].
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomTargets[0].buffer);
      gl.bindTexture(gl.TEXTURE_2D, bloomTargets[1].texture);
      gl.uniform2f(blurDirLoc, 0.0, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.viewport(0, 0, fullW, fullH);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, next.texture);
    if (bloom > 0.001) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, bloomTargets[0].texture);
      gl.activeTexture(gl.TEXTURE0);
    }
    gl.useProgram(present);
    if (bloom !== lastBloom) { gl.uniform1f(dispBloomAmtLoc, bloom); lastBloom = bloom; }
    if (grain !== lastGrain) { gl.uniform1f(dispGrainLoc, grain); lastGrain = grain; }
    if (veil !== lastVeil) { gl.uniform1f(dispVeilLoc, veil); lastVeil = veil; }
    if (toneMode !== lastTone) { gl.uniform1i(dispToneLoc, toneMode); lastTone = toneMode; }
    gl.uniform1f(dispTimeLoc, frameTime);
    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { resize, render, software };
}

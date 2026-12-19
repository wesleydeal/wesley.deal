// Shared color wheel, optimized 2D canvas trail pipeline, and draggable tabbed configurator shell.
export const wheel = new Float32Array(360 * 3);
export function fillWheel(target, whiteFloor = 0.085) {
  const span = 1 - whiteFloor;
  for (let i = 0; i < target.length; i++) {
    const angle = Math.floor(i / 3) - (i % 3) * 120;
    target[i] = whiteFloor + span * Math.max(0, Math.min(1, 2 - Math.abs(((angle + 540) % 360) - 180) / 60));
  }
}
fillWheel(wheel, 0.085);

export const isLittleEndian = new Uint8Array(new Uint32Array([0x11223344]).buffer)[0] === 0x44;

export function diffuseLight(light, stride, center, neighbor) {
  if (center === 0 && neighbor === 0) {
    light.fill(0);
    return;
  }
  const end = light.length - stride - 3;
  let pr = light[stride];
  let pg = light[stride + 1];
  let pb = light[stride + 2];
  for (let i = stride + 3; i < end; i += 3) {
    const r = light[i];
    const g = light[i + 1];
    const b = light[i + 2];
    const nr = pr + light[i + 3] + light[i - stride] + light[i + stride];
    const ng = pg + light[i + 4] + light[i - stride + 1] + light[i + stride + 1];
    const nb = pb + light[i + 5] + light[i - stride + 2] + light[i + stride + 2];
    if (r + g + b + nr + ng + nb < 1e-4) {
      pr = pg = pb = 0;
      light[i] = 0;
      light[i + 1] = 0;
      light[i + 2] = 0;
    } else {
      pr = center * r + neighbor * nr;
      pg = center * g + neighbor * ng;
      pb = center * b + neighbor * nb;
      light[i] = pr;
      light[i + 1] = pg;
      light[i + 2] = pb;
    }
  }
}

export function tonemapToImageData(light, pixels, pixels32, opts) {
  const len = light.length;
  const toneMode = opts ? opts.toneMode : 0;
  const grain = opts ? opts.grain : 0;
  const seed = opts && opts.seed ? opts.seed : 0;
  if (isLittleEndian && !toneMode && grain <= 0.001) {
    for (let i = 0, j = 0; i < len; i += 3, j++) {
      const r = light[i];
      const g = light[i + 1];
      const b = light[i + 2];
      if (r + g + b < 1.5e-3) {
        pixels32[j] = 0xFF000000;
      } else {
        const ri = (255 * r / (r + 0.8) + 0.5) | 0;
        const gi = (255 * g / (g + 0.8) + 0.5) | 0;
        const bi = (255 * b / (b + 0.8) + 0.5) | 0;
        pixels32[j] = 0xFF000000 | (bi << 16) | (gi << 8) | ri;
      }
    }
    return;
  }
  if (isLittleEndian) {
    const gScale = grain * 10;
    const hasGrain = gScale > 0.01;
    const seedTerm = seed * 668265263;
    const gFactor = gScale / 255;
    const gBias = gScale * 0.5;
    if (toneMode === 1) {
      for (let i = 0, j = 0; i < len; i += 3, j++) {
        const r0 = light[i], g0 = light[i + 1], b0 = light[i + 2];
        if (r0 + g0 + b0 < 1.5e-3) {
          pixels32[j] = 0xFF000000;
          continue;
        }
        const rx = r0 * 1.15, gx = g0 * 1.15, bx = b0 * 1.15;
        let ri = (255 * (rx * (2.51 * rx + 0.03)) / (rx * (2.43 * rx + 0.59) + 0.14) + 0.5) | 0;
        let gi = (255 * (gx * (2.51 * gx + 0.03)) / (gx * (2.43 * gx + 0.59) + 0.14) + 0.5) | 0;
        let bi = (255 * (bx * (2.51 * bx + 0.03)) / (bx * (2.43 * bx + 0.59) + 0.14) + 0.5) | 0;
        if (hasGrain) {
          const d = (((((j * 374761393 + seedTerm) ^ (j >> 5)) * 1274126177) >>> 24) * gFactor - gBias) | 0;
          ri += d; gi += d; bi += d;
          if (ri < 0) ri = 0; else if (ri > 255) ri = 255;
          if (gi < 0) gi = 0; else if (gi > 255) gi = 255;
          if (bi < 0) bi = 0; else if (bi > 255) bi = 255;
        } else {
          if (ri > 255) ri = 255;
          if (gi > 255) gi = 255;
          if (bi > 255) bi = 255;
        }
        pixels32[j] = 0xFF000000 | (bi << 16) | (gi << 8) | ri;
      }
      return;
    }
    if (toneMode === 2) {
      for (let i = 0, j = 0; i < len; i += 3, j++) {
        const r0 = light[i], g0 = light[i + 1], b0 = light[i + 2];
        if (r0 + g0 + b0 < 1.5e-3) {
          pixels32[j] = 0xFF000000;
          continue;
        }
        const m = r0 > g0 ? (r0 > b0 ? r0 : b0) : (g0 > b0 ? g0 : b0);
        const mapped = m / (m + 0.72);
        const inv = mapped / m;
        let t = (m - 1.2) * (1 / 4.8);
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const bleach = t * t * (3 - 2 * t) * 0.55;
        const keep = (1 - bleach) * inv * 255;
        const lift = mapped * bleach * 255 + 0.5;
        let ri = (r0 * keep + lift) | 0;
        let gi = (g0 * keep + lift) | 0;
        let bi = (b0 * keep + lift) | 0;
        if (hasGrain) {
          const d = (((((j * 374761393 + seedTerm) ^ (j >> 5)) * 1274126177) >>> 24) * gFactor - gBias) | 0;
          ri += d; gi += d; bi += d;
          if (ri < 0) ri = 0; else if (ri > 255) ri = 255;
          if (gi < 0) gi = 0; else if (gi > 255) gi = 255;
          if (bi < 0) bi = 0; else if (bi > 255) bi = 255;
        } else {
          if (ri > 255) ri = 255;
          if (gi > 255) gi = 255;
          if (bi > 255) bi = 255;
        }
        pixels32[j] = 0xFF000000 | (bi << 16) | (gi << 8) | ri;
      }
      return;
    }
    for (let i = 0, j = 0; i < len; i += 3, j++) {
      const r0 = light[i], g0 = light[i + 1], b0 = light[i + 2];
      if (r0 + g0 + b0 < 1.5e-3) {
        pixels32[j] = 0xFF000000;
        continue;
      }
      let ri = (255 * r0 / (r0 + 0.8) + 0.5) | 0;
      let gi = (255 * g0 / (g0 + 0.8) + 0.5) | 0;
      let bi = (255 * b0 / (b0 + 0.8) + 0.5) | 0;
      if (hasGrain) {
        const d = (((((j * 374761393 + seedTerm) ^ (j >> 5)) * 1274126177) >>> 24) * gFactor - gBias) | 0;
        ri += d; gi += d; bi += d;
        if (ri < 0) ri = 0; else if (ri > 255) ri = 255;
        if (gi < 0) gi = 0; else if (gi > 255) gi = 255;
        if (bi < 0) bi = 0; else if (bi > 255) bi = 255;
      }
      pixels32[j] = 0xFF000000 | (bi << 16) | (gi << 8) | ri;
    }
    return;
  }
  const data = pixels.data;
  for (let i = 0, j = 0; i < len; i += 3, j += 4) {
    data[j] = 255 * light[i] / (light[i] + 0.8);
    data[j + 1] = 255 * light[i + 1] / (light[i + 1] + 0.8);
    data[j + 2] = 255 * light[i + 2] / (light[i + 2] + 0.8);
    data[j + 3] = 255;
  }
}

export function appendFields(containerId, specs, fields) {
  const container = document.getElementById(containerId);
  for (const [name, caption, min, max, step = 1, wide = false] of specs) {
    const label = document.createElement('label');
    if (wide) label.className = 'wide';
    const select = Array.isArray(min);
    const field = document.createElement(select ? 'select' : 'input');
    field.name = field.id = name;
    if (select) {
      label.append(caption);
      for (const value of min) field.append(new Option(value, value));
    } else {
      Object.assign(field, { type: 'range', min, max, step });
      const row = document.createElement('span');
      row.className = 'value';
      const output = document.createElement('output');
      output.htmlFor.add(name);
      row.append(caption, output);
      label.append(row);
    }
    fields.set(name, field);
    label.append(field);
    container.append(label);
  }
}

export function setupConfigurator({ settingsButton, settingsDialog, titlebar, closeButtons = [] }) {
  const tabs = [...settingsDialog.querySelectorAll('[role="tab"]')];
  function selectTab(nextTab, focusTab = false) {
    for (const tab of tabs) {
      const selected = tab === nextTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    }
    if (focusTab) nextTab.focus();
  }
  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      const index = tabs.indexOf(tab);
      let target = null;
      if (event.key === 'ArrowRight') target = tabs[(index + 1) % tabs.length];
      else if (event.key === 'ArrowLeft') target = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === 'Home') target = tabs[0];
      else if (event.key === 'End') target = tabs[tabs.length - 1];
      if (target) {
        event.preventDefault();
        selectTab(target, true);
      }
    });
  }

  let idleTimer;
  let buttonHovered = false;
  function scheduleSleep(delay = 1400) {
    clearTimeout(idleTimer);
    if (buttonHovered || settingsDialog.open) return;
    idleTimer = setTimeout(() => settingsButton.classList.remove('awake'), delay);
  }
  function wakeButton(delay = 1400) {
    if (settingsDialog.open) return;
    settingsButton.classList.add('awake');
    scheduleSleep(delay);
  }
  settingsButton.addEventListener('pointerenter', () => {
    buttonHovered = true;
    clearTimeout(idleTimer);
    if (!settingsDialog.open) settingsButton.classList.add('awake');
  });
  settingsButton.addEventListener('pointerleave', () => {
    buttonHovered = false;
    scheduleSleep(1400);
  });
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || settingsDialog.open) return;
    wakeButton(1400);
  }, { passive: true });
  wakeButton(3200);

  let dialogPlaced = false;
  let dragState = null;

  function clampDialogPosition(left, top) {
    const rect = settingsDialog.getBoundingClientRect();
    const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
    const fitTop = window.innerHeight - rect.height - 8;
    const maxTop = fitTop >= 8 ? fitTop : Math.max(8, window.innerHeight - titlebar.offsetHeight - 8);
    return [
      Math.max(8, Math.min(left, maxLeft)),
      Math.max(8, Math.min(top, maxTop))
    ];
  }

  function setDialogPosition(left, top) {
    const [x, y] = clampDialogPosition(left, top);
    settingsDialog.style.left = `${x}px`;
    settingsDialog.style.top = `${y}px`;
    settingsDialog.style.right = 'auto';
  }

  function closeSettings() {
    if (!settingsDialog.open) return;
    settingsDialog.close();
    settingsButton.focus({ preventScroll: true });
  }

  settingsButton.addEventListener('click', event => {
    if (settingsDialog.open) {
      closeSettings();
      return;
    }
    settingsDialog.show();
    clearTimeout(idleTimer);
    settingsButton.classList.remove('awake');
    const rect = settingsDialog.getBoundingClientRect();
    if (!dialogPlaced) {
      setDialogPosition(window.innerWidth - rect.width - 16, 16);
      dialogPlaced = true;
    } else {
      setDialogPosition(rect.left, rect.top);
    }
    if (event.detail === 0) {
      const activeTab = tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
      activeTab.focus({ preventScroll: true });
    } else if (settingsDialog.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  });

  for (const btn of closeButtons) btn.addEventListener('click', closeSettings);
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && settingsDialog.open) {
      event.preventDefault();
      closeSettings();
    }
  });

  titlebar.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button')) return;
    const rect = settingsDialog.getBoundingClientRect();
    dragState = { id: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    titlebar.setPointerCapture(event.pointerId);
    titlebar.classList.add('dragging');
    event.preventDefault();
  });
  titlebar.addEventListener('pointermove', event => {
    if (!dragState || event.pointerId !== dragState.id) return;
    setDialogPosition(event.clientX - dragState.offsetX, event.clientY - dragState.offsetY);
  });
  function endDrag(event) {
    if (!dragState || event.pointerId !== dragState.id) return;
    titlebar.classList.remove('dragging');
    if (titlebar.hasPointerCapture(event.pointerId)) titlebar.releasePointerCapture(event.pointerId);
    dragState = null;
  }
  titlebar.addEventListener('pointerup', endDrag);
  titlebar.addEventListener('pointercancel', endDrag);
  window.addEventListener('resize', () => {
    if (settingsDialog.open && dialogPlaced) {
      const rect = settingsDialog.getBoundingClientRect();
      setDialogPosition(rect.left, rect.top);
    }
  });

  return { selectTab, closeSettings };
}

(function () {
  const PALETTES = [
    {
      id: "royal-blue",
      name: "Sapphire",
      group: "light",
      paper: "#faf9f6",
      surface: "#eeece6",
      ink: "#222324",
      muted: "#4b4c4d",
      rule: "#d5d3cd",
      accent: "#1e60b5",
      accent2: "#2b71cc",
      barTop: "#2d74d1",
      barMid: "#1e60b5",
      barBot: "#144485",
      barInk: "#ffffff",
      hoverInk: "#ffffff",
      highlight: "rgba(255,255,255,0.75)",
      backBg: "#1e60b5",
      backInk: "#ffffff",
      backAccent: "#e1e8ff"
    },
    {
      id: "gmk-jamon",
      name: "Jamón",
      group: "light",
      paper: "#f7f3ec",
      surface: "#ede6da",
      ink: "#1d1514",
      muted: "#574340",
      rule: "#d6c8be",
      accent: "#8f222a",
      accent2: "#b84438",
      barTop: "#b83b42",
      barMid: "#8f222a",
      barBot: "#6b171d",
      barInk: "#f7f3ec",
      hoverInk: "#f7f3ec",
      highlight: "rgba(255,255,255,0.72)",
      backBg: "#7a1c24",
      backInk: "#f7f3ec",
      backAccent: "#e6b89c"
    },
    {
      id: "infrared",
      name: "Rose",
      group: "light",
      paper: "#f8f0ee",
      surface: "#efe3e0",
      ink: "#352129",
      muted: "#76515d",
      rule: "#dbc9c6",
      accent: "#a4425e",
      accent2: "#b14a67",
      barTop: "#b9526f",
      barMid: "#a4425e",
      barBot: "#783148",
      barInk: "#ffffff",
      hoverInk: "#ffffff",
      highlight: "rgba(255,255,255,0.74)",
      backBg: "#291822",
      backInk: "#f8f0ee",
      backAccent: "#e9a1a1"
    },
    {
      id: "forest-monograph",
      name: "Pine",
      group: "light",
      paper: "#f7f5ef",
      surface: "#ede9df",
      ink: "#181e1a",
      muted: "#4f5951",
      rule: "#d3ccc0",
      accent: "#1e5940",
      accent2: "#327857",
      barTop: "#2f6e50",
      barMid: "#1e523a",
      barBot: "#133626",
      barInk: "#f7f5ef",
      hoverInk: "#f7f5ef",
      highlight: "rgba(255,255,255,0.75)",
      backBg: "#143526",
      backInk: "#f7f5ef",
      backAccent: "#e2b86b"
    },
    {
      id: "carbon-press",
      name: "Carbon",
      group: "light",
      paper: "#f4f2ec",
      surface: "#e8e5dc",
      ink: "#121210",
      muted: "#4d4c47",
      rule: "#c9c5ba",
      accent: "#262623",
      accent2: "#4d4c46",
      barTop: "#474641",
      barMid: "#292926",
      barBot: "#171715",
      barInk: "#f4f2ec",
      hoverInk: "#f4f2ec",
      highlight: "rgba(255,255,255,0.72)",
      backBg: "#141412",
      backInk: "#f4f2ec",
      backAccent: "#c9c5ba"
    },
    {
      id: "infrared-dark",
      name: "Infrared",
      group: "dark",
      paper: "#291822",
      surface: "#36232e",
      ink: "#f8f0ee",
      muted: "#cdb4bf",
      rule: "#55404d",
      accent: "#e9a1a1",
      accent2: "#f3bdb9",
      barTop: "#a6526d",
      barMid: "#783148",
      barBot: "#512536",
      barInk: "#f8f0ee",
      hoverInk: "#291822",
      highlight: "rgba(255,255,255,0.08)",
      backBg: "#20121b",
      backInk: "#f8f0ee",
      backAccent: "#e9a1a1"
    },
    {
      id: "oxblood",
      name: "Oxblood",
      group: "dark",
      paper: "#1d1314",
      surface: "#2a1b1d",
      ink: "#f5ecea",
      muted: "#c0a3a0",
      rule: "#493134",
      accent: "#e38077",
      accent2: "#e8c4a0",
      barTop: "#8e2830",
      barMid: "#651920",
      barBot: "#430f14",
      barInk: "#fdf3f1",
      hoverInk: "#1d1011",
      highlight: "rgba(255,255,255,0.08)",
      backBg: "#150e0f",
      backInk: "#f5ecea",
      backAccent: "#e8c4a0"
    },
    {
      id: "moss",
      name: "Moss",
      group: "dark",
      paper: "#161a14",
      surface: "#21271e",
      ink: "#edf0e7",
      muted: "#a3ad95",
      rule: "#353e30",
      accent: "#a6c46e",
      accent2: "#dfbe7a",
      barTop: "#526430",
      barMid: "#3a4821",
      barBot: "#263015",
      barInk: "#f4f7ee",
      hoverInk: "#141a0d",
      highlight: "rgba(255,255,255,0.08)",
      backBg: "#10130e",
      backInk: "#edf0e7",
      backAccent: "#dfbe7a"
    },
    {
      id: "slate-tangerine",
      name: "Industrial",
      group: "dark",
      paper: "#232325",
      surface: "#2c2c2f",
      ink: "#f0ede8",
      muted: "#a8a49e",
      rule: "#403f44",
      accent: "#f08a4b",
      accent2: "#ffaa70",
      barTop: "#b24f1c",
      barMid: "#8f3c13",
      barBot: "#69290b",
      barInk: "#fff6ef",
      hoverInk: "#1a1512",
      highlight: "rgba(255,255,255,0.08)",
      backBg: "#1c1c1e",
      backInk: "#f0ede8",
      backAccent: "#ffd0b0"
    },
    {
      id: "glacier",
      name: "Glacier",
      group: "dark",
      paper: "#141b24",
      surface: "#1d2735",
      ink: "#e6eef8",
      muted: "#95aec8",
      rule: "#2e3f54",
      accent: "#63b3ed",
      accent2: "#90cdf4",
      barTop: "#27669f",
      barMid: "#1b4c7a",
      barBot: "#123456",
      barInk: "#eef6ff",
      hoverInk: "#0e151e",
      highlight: "rgba(255,255,255,0.09)",
      backBg: "#0f151d",
      backInk: "#e6eef8",
      backAccent: "#bae6fd"
    }
  ];

  const DEFAULT_PALETTE_ID = "gmk-jamon";
  const DEFAULT_DARK_PALETTE_ID = "slate-tangerine";
  const STORAGE_KEY = "wd-palette";

  function resolvePalette(id) {
    // Preserve links to the two blue studies now combined into Royal Blue.
    const resolvedId = ["xp-royale", "butterick-navy"].includes(id) ? "royal-blue" : id;
    return PALETTES.find(x => x.id === resolvedId)
      || PALETTES.find(x => x.id === DEFAULT_PALETTE_ID)
      || PALETTES[0];
  }

  function resolveInitialPalette(defaultId, darkDefaultId = DEFAULT_DARK_PALETTE_ID) {
    const params = new URLSearchParams(window.location.search);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    let saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (_) {}
    return params.get("palette") || saved || (prefersDark ? darkDefaultId : (defaultId || DEFAULT_PALETTE_ID));
  }

  function applyPalette(id) {
    const p = resolvePalette(id);
    const r = document.documentElement.style;
    r.setProperty("--paper", p.paper);
    r.setProperty("--surface", p.surface);
    r.setProperty("--ink", p.ink);
    r.setProperty("--muted", p.muted);
    r.setProperty("--rule", p.rule);
    r.setProperty("--accent", p.accent);
    r.setProperty("--accent-2", p.accent2);
    r.setProperty("--bar-top", p.barTop);
    r.setProperty("--bar-mid", p.barMid);
    r.setProperty("--bar-bot", p.barBot);
    r.setProperty("--bar-ink", p.barInk);
    r.setProperty("--hover-ink", p.hoverInk);
    r.setProperty("--highlight", p.highlight);
    r.setProperty("--back-bg", p.backBg);
    r.setProperty("--back-ink", p.backInk);
    r.setProperty("--back-accent", p.backAccent);
    const isDark = parseInt(p.paper.slice(1, 3), 16) < 128;
    r.setProperty("--btn-top", isDark ? p.surface : p.paper);
    r.setProperty("--btn-bot", isDark ? p.paper : `color-mix(in srgb, ${p.surface} 62%, ${p.paper})`);
    document.documentElement.dataset.palette = p.id;
    document.documentElement.dataset.paletteGroup = p.group;
    document.querySelectorAll(".wd-pal-btn").forEach(btn => {
      const isActive = btn.dataset.id === p.id;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", String(isActive));
    });
    const activeSw = document.querySelector(".wd-pal-active-sw");
    if (activeSw) {
      activeSw.style.background = `linear-gradient(135deg, ${p.paper} 49%, ${p.accent} 51%)`;
      activeSw.style.borderColor = p.rule;
    }
    const toggleBtn = document.querySelector(".wd-pal-toggle");
    if (toggleBtn) {
      toggleBtn.title = `Theme: ${p.name}`;
      toggleBtn.setAttribute("aria-label", `Change theme (current: ${p.name})`);
    }
    const currentNameEl = document.querySelector(".wd-pal-current");
    if (currentNameEl) {
      currentNameEl.textContent = p.name;
    }
  }

  function initPalette(defaultId, darkDefaultId = DEFAULT_DARK_PALETTE_ID) {
    const initial = resolveInitialPalette(defaultId, darkDefaultId);
    applyPalette(initial);
    return initial;
  }

  function mountSwitcher(defaultId, darkDefaultId = DEFAULT_DARK_PALETTE_ID) {
    const initial = resolveInitialPalette(defaultId, darkDefaultId);
    applyPalette(initial);

    const style = document.createElement("style");
    style.textContent = `
      .wd-pal-wrap {
        position: fixed;
        left: max(14px, env(safe-area-inset-left));
        bottom: max(14px, env(safe-area-inset-bottom));
        z-index: 9999;
        font-family: "Open Sauce Two", "Segoe UI", Tahoma, sans-serif;
        font-size: 12.5px;
        -webkit-tap-highlight-color: transparent;
      }
      .wd-pal-toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        background: linear-gradient(180deg, var(--btn-top) 0%, var(--btn-bot) 100%);
        border: 1px solid var(--rule);
        padding: 7px;
        border-radius: 999px;
        cursor: pointer;
        box-shadow:
          inset 0 1px 0 var(--highlight),
          0 4px 12px rgba(0,0,0,0.22),
          0 1px 3px rgba(0,0,0,0.12);
        touch-action: manipulation;
        transition: border-color 0.14s ease, box-shadow 0.14s ease;
      }
      .wd-pal-toggle:hover,
      .wd-pal-wrap.open .wd-pal-toggle {
        border-color: var(--accent);
        box-shadow:
          inset 0 1px 0 var(--highlight),
          0 0 0 1px color-mix(in srgb, var(--accent) 32%, transparent),
          0 5px 14px rgba(0,0,0,0.26);
      }
      .wd-pal-drawer {
        display: none;
        position: absolute;
        left: 0;
        bottom: 42px;
        width: min(252px, calc(100vw - 24px));
        background: var(--paper);
        color: var(--ink);
        border: 1px solid var(--rule);
        border-radius: 6px;
        overflow: hidden;
        box-shadow:
          inset 0 1px 0 var(--highlight),
          0 12px 28px rgba(0,0,0,0.34),
          0 2px 6px rgba(0,0,0,0.16);
      }
      .wd-pal-wrap.open .wd-pal-drawer {
        display: block;
      }
      .wd-pal-head {
        background: linear-gradient(
          180deg,
          var(--bar-top) 0%,
          var(--bar-mid) 49%,
          var(--bar-bot) 51%,
          var(--bar-mid) 100%
        );
        color: var(--bar-ink);
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 700;
        text-shadow: 0 1px 1px rgba(0,0,0,0.32);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.3);
        border-bottom: 1px solid var(--bar-bot);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .wd-pal-cols {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        background: var(--paper);
      }
      .wd-pal-col {
        padding: 5px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .wd-pal-col + .wd-pal-col {
        border-left: 1px solid var(--rule);
      }
      .wd-pal-group {
        padding: 2px 6px 4px;
        font-size: 9.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--muted);
      }
      .wd-pal-btn {
        display: flex;
        align-items: center;
        gap: 7px;
        width: 100%;
        min-height: 27px;
        background: transparent;
        color: var(--ink);
        border: 1px solid transparent;
        border-radius: 4px;
        padding: 3px 6px;
        cursor: pointer;
        text-align: left;
        font: 500 12px/1.2 "Open Sauce Two", "Segoe UI", Tahoma, sans-serif;
        touch-action: manipulation;
      }
      .wd-pal-btn:hover {
        background: var(--surface);
        border-color: var(--rule);
      }
      .wd-pal-btn:focus-visible,
      .wd-pal-toggle:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: -2px;
      }
      .wd-pal-btn.active {
        background: var(--accent);
        color: var(--hover-ink);
        border-color: var(--bar-bot);
        font-weight: 700;
      }
      .wd-dot {
        width: 13px;
        height: 13px;
        border-radius: 50%;
        border: 1px solid rgba(128,128,128,0.45);
        flex: 0 0 auto;
        box-shadow: inset 0 0 0 1px rgba(255,255,255,0.12);
      }
      .wd-pal-btn.active .wd-dot {
        border-color: var(--hover-ink);
      }
      .wd-pal-toggle .wd-dot {
        width: 15px;
        height: 15px;
      }
      @media print { .wd-pal-wrap { display: none !important; } }
    `;
    document.head.appendChild(style);

    const mountTarget = document.getElementById("themes");
    const isEmbedded = Boolean(mountTarget);

    const renderCol = (label, groupKey) => `
      <div class="wd-pal-col">
        <div class="wd-pal-group">${label}</div>
        ${PALETTES.filter(p => p.group === groupKey).map(p => `
          <button class="wd-pal-btn" type="button" role="menuitemradio" aria-checked="false" data-id="${p.id}">
            <span class="wd-dot" style="background:linear-gradient(135deg,${p.paper} 49%,${p.accent} 51%);border-color:${p.rule}"></span>
            <span>${p.name}</span>
          </button>
        `).join("")}
      </div>
    `;

    const wrap = document.createElement("div");
    wrap.className = isEmbedded ? "wd-pal-wrap wd-pal-embedded" : "wd-pal-wrap";
    wrap.innerHTML = `
      <div class="wd-pal-drawer" role="menu" aria-label="Theme">
        <div class="wd-pal-head"><span>Theme</span></div>
        <div class="wd-pal-cols">
          ${renderCol("Light", "light")}
          ${renderCol("Dark", "dark")}
        </div>
      </div>
      <button class="wd-pal-toggle" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Change theme">
        <span class="wd-dot wd-pal-active-sw"></span>
        ${isEmbedded ? '<span class="wd-pal-label">Theme</span><span class="wd-pal-current"></span>' : ""}
      </button>
    `;
    (mountTarget || document.body).appendChild(wrap);

    const toggle = wrap.querySelector(".wd-pal-toggle");
    const buttons = Array.from(wrap.querySelectorAll(".wd-pal-btn"));
    const cols = Array.from(wrap.querySelectorAll(".wd-pal-col")).map(col =>
      Array.from(col.querySelectorAll(".wd-pal-btn"))
    );

    function openDrawer({ focusActive = true } = {}) {
      wrap.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      if (focusActive) {
        const activeBtn = wrap.querySelector('.wd-pal-btn[aria-checked="true"]') || buttons[0];
        activeBtn?.focus();
      }
    }

    function closeDrawer({ returnFocus = false } = {}) {
      if (!wrap.classList.contains("open")) return;
      wrap.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener("click", e => {
      e.stopPropagation();
      if (wrap.classList.contains("open")) {
        closeDrawer();
      } else {
        openDrawer({ focusActive: true });
      }
    });

    toggle.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        openDrawer({ focusActive: true });
      }
    });

    wrap.addEventListener("keydown", e => {
      if (!wrap.classList.contains("open")) return;

      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeDrawer({ returnFocus: true });
        return;
      }

      const currentIndex = buttons.indexOf(document.activeElement);
      if (e.key === "Home") {
        e.preventDefault();
        buttons[0]?.focus();
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        buttons[buttons.length - 1]?.focus();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = currentIndex < 0 ? 0 : (currentIndex + 1) % buttons.length;
        buttons[next]?.focus();
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = currentIndex < 0 ? buttons.length - 1 : (currentIndex - 1 + buttons.length) % buttons.length;
        buttons[prev]?.focus();
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        if (currentIndex < 0) {
          buttons[0]?.focus();
          return;
        }
        const colIdx = cols.findIndex(col => col.includes(document.activeElement));
        if (colIdx === -1) return;
        const rowIdx = cols[colIdx].indexOf(document.activeElement);
        const step = e.key === "ArrowRight" ? 1 : -1;
        const nextCol = cols[(colIdx + step + cols.length) % cols.length];
        nextCol[Math.min(rowIdx, nextCol.length - 1)]?.focus();
      }
    });

    wrap.addEventListener("focusout", e => {
      if (wrap.classList.contains("open") && e.relatedTarget && !wrap.contains(e.relatedTarget)) {
        closeDrawer();
      }
    });

    buttons.forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        applyPalette(btn.dataset.id);
        try { localStorage.setItem(STORAGE_KEY, btn.dataset.id); } catch (_) {}
        closeDrawer({ returnFocus: true });
      });
    });

    document.addEventListener("click", e => {
      if (!wrap.contains(e.target)) {
        closeDrawer();
      }
    });
    applyPalette(initial);
  }

  window.WD_PALETTES = { list: PALETTES, apply: applyPalette, init: initPalette, mount: mountSwitcher };
})();

(function () {
  const PALETTES = [
    {
      id: "royal-blue",
      name: "Royal / Porcelain",
      paper: "#faf9f6",
      surface: "#eeece6",
      ink: "#222324",
      muted: "#4b4c4d",
      rule: "#d5d3cd",
      accent: "#4169e1",
      accent2: "#6384eb",
      barTop: "#6384eb",
      barMid: "#4169e1",
      barBot: "#2d4fad",
      barInk: "#ffffff",
      hoverInk: "#ffffff",
      highlight: "rgba(255,255,255,0.75)",
      backBg: "#4169e1",
      backInk: "#ffffff",
      backAccent: "#e1e8ff"
    },
    {
      id: "gmk-jamon",
      name: "GMK Jamon",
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
      name: "Infrared",
      paper: "#f8f0ee",
      surface: "#efe3e0",
      ink: "#352129",
      muted: "#76515d",
      rule: "#dbc9c6",
      accent: "#a4425e",
      accent2: "#c25c78",
      barTop: "#be5874",
      barMid: "#a4425e",
      barBot: "#783148",
      barInk: "#f8f0ee",
      hoverInk: "#f8f0ee",
      highlight: "rgba(255,255,255,0.74)",
      backBg: "#291822",
      backInk: "#f8f0ee",
      backAccent: "#e9a1a1"
    },
    {
      id: "infrared-dark",
      name: "Infrared / Dark",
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
      id: "forest-monograph",
      name: "Forest Monograph",
      paper: "#f6f4ee",
      surface: "#ece8df",
      ink: "#161a17",
      muted: "#465249",
      rule: "#cfc9bc",
      accent: "#1d4f38",
      accent2: "#337556",
      barTop: "#367859",
      barMid: "#1f543b",
      barBot: "#143827",
      barInk: "#f6f4ee",
      hoverInk: "#f6f4ee",
      highlight: "rgba(255,255,255,0.74)",
      backBg: "#163828",
      backInk: "#f6f4ee",
      backAccent: "#8bc9a8"
    },
    {
      id: "carbon-press",
      name: "Carbon Press",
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
      id: "phosphor-amber",
      name: "Phosphor Amber",
      paper: "#191715",
      surface: "#26221f",
      ink: "#efe8d8",
      muted: "#b5ab96",
      rule: "#3b342e",
      accent: "#e59a28",
      accent2: "#f0b44c",
      barTop: "#38312b",
      barMid: "#29231f",
      barBot: "#1d1916",
      barInk: "#f0b44c",
      hoverInk: "#181512",
      highlight: "rgba(255,255,255,0.08)",
      backBg: "#151210",
      backInk: "#efe8d8",
      backAccent: "#e59a28"
    },
    {
      id: "signal-obsidian",
      name: "Signal Obsidian",
      paper: "#16171a",
      surface: "#202227",
      ink: "#f2f0eb",
      muted: "#b4b1a9",
      rule: "#353840",
      accent: "#f47868",
      accent2: "#ff998a",
      barTop: "#30333b",
      barMid: "#22252b",
      barBot: "#181a1f",
      barInk: "#f47868",
      hoverInk: "#16171a",
      highlight: "rgba(255,255,255,0.08)",
      backBg: "#101114",
      backInk: "#f2f0eb",
      backAccent: "#f47868"
    },
    {
      id: "slate-tangerine",
      name: "Slate / Tangerine",
      paper: "#232325",
      surface: "#2c2c2f",
      ink: "#f0ede8",
      muted: "#a8a49e",
      rule: "#403f44",
      accent: "#f08a4b",
      accent2: "#ffaa70",
      barTop: "#c86028",
      barMid: "#9c4418",
      barBot: "#732f0e",
      barInk: "#fff6ef",
      hoverInk: "#1a1512",
      highlight: "rgba(255,255,255,0.08)",
      backBg: "#1c1c1e",
      backInk: "#f0ede8",
      backAccent: "#ffd0b0"
    }
  ];

  function applyPalette(id) {
    // Preserve links to the two blue studies now combined into Royal Blue.
    const resolvedId = ["xp-royale", "butterick-navy"].includes(id) ? "royal-blue" : id;
    const p = PALETTES.find(x => x.id === resolvedId) || PALETTES[0];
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
    document.documentElement.dataset.palette = p.id;
    document.querySelectorAll(".wd-pal-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.id === p.id);
    });
    const activeSw = document.querySelector(".wd-pal-active-sw");
    if (activeSw) {
      activeSw.innerHTML = `<i style="background:${p.paper}"></i><i style="background:${p.ink}"></i><i style="background:${p.accent}"></i>`;
    }
    const toggleBtn = document.querySelector(".wd-pal-toggle");
    if (toggleBtn) {
      toggleBtn.title = `Theme: ${p.name}`;
      toggleBtn.setAttribute("aria-label", `Change theme (current: ${p.name})`);
    }
  }

  function mountSwitcher(defaultId, darkDefaultId = "slate-tangerine") {
    const params = new URLSearchParams(window.location.search);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = params.get("palette") || (prefersDark ? darkDefaultId : (defaultId || "royal-blue"));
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
        background: linear-gradient(180deg, var(--paper) 0%, var(--surface) 100%);
        border: 1px solid var(--rule);
        padding: 7px;
        border-radius: 5px;
        cursor: pointer;
        box-shadow:
          inset 0 1px 0 var(--highlight),
          0 4px 12px rgba(0,0,0,0.22),
          0 1px 3px rgba(0,0,0,0.12);
        touch-action: manipulation;
        transition: border-color 0.14s ease, box-shadow 0.14s ease;
      }
      .wd-pal-toggle .wd-sw i {
        width: 7px;
        height: 16px;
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
        bottom: 44px;
        width: min(238px, calc(100vw - 28px));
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
        padding: 6px 10px;
        font-size: 11.5px;
        font-weight: 700;
        text-shadow: 0 1px 1px rgba(0,0,0,0.32);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.3);
        border-bottom: 1px solid var(--bar-bot);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .wd-pal-list {
        max-height: min(58vh, 340px);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        padding: 5px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 2px;
        background: linear-gradient(180deg, var(--surface) 0%, var(--paper) 100%);
      }
      .wd-pal-btn {
        display: flex;
        align-items: center;
        gap: 9px;
        width: 100%;
        min-height: 33px;
        background: transparent;
        color: var(--ink);
        border: 1px solid transparent;
        border-radius: 4px;
        padding: 5px 8px;
        cursor: pointer;
        text-align: left;
        font: 500 12.5px/1.2 "Open Sauce Two", "Segoe UI", Tahoma, sans-serif;
        touch-action: manipulation;
      }
      .wd-pal-btn:hover {
        background: var(--paper);
        border-color: var(--rule);
        box-shadow: inset 0 1px 0 var(--highlight);
      }
      .wd-pal-btn.active {
        background: linear-gradient(180deg, var(--accent-2) 0%, var(--accent) 100%);
        color: var(--hover-ink);
        border-color: var(--bar-bot);
        font-weight: 700;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.28);
      }
      .wd-sw {
        display: inline-flex;
        border-radius: 2px;
        overflow: hidden;
        border: 1px solid rgba(0,0,0,0.28);
        box-shadow: 0 1px 0 rgba(255,255,255,0.24);
        flex-shrink: 0;
      }
      .wd-sw i { display: block; width: 9px; height: 12px; }
      @media print { .wd-pal-wrap { display: none !important; } }
    `;
    document.head.appendChild(style);

    const mountTarget = document.getElementById("themes");
    const isEmbedded = Boolean(mountTarget);

    const wrap = document.createElement("div");
    wrap.className = isEmbedded ? "wd-pal-wrap wd-pal-embedded" : "wd-pal-wrap";
    wrap.innerHTML = `
      <div class="wd-pal-drawer" role="menu">
        <div class="wd-pal-head"><span>Appearance</span><span>${PALETTES.length} themes</span></div>
        <div class="wd-pal-list">
          ${PALETTES.map(p => `
            <button class="wd-pal-btn" type="button" data-id="${p.id}">
              <span class="wd-sw">
                <i style="background:${p.paper}"></i>
                <i style="background:${p.ink}"></i>
                <i style="background:${p.accent}"></i>
              </span>
              <span>${p.name}</span>
            </button>
          `).join("")}
        </div>
      </div>
      <button class="wd-pal-toggle" type="button" aria-expanded="false" aria-label="Change theme">
        <span class="wd-sw wd-pal-active-sw"></span>
        ${isEmbedded ? '<span class="wd-pal-label">Theme</span><span class="wd-pal-current"></span>' : ""}
      </button>
    `;
    (mountTarget || document.body).appendChild(wrap);

    const currentNameEl = wrap.querySelector(".wd-pal-current");
    function syncEmbeddedLabel(id) {
      if (!currentNameEl) return;
      const p = PALETTES.find(x => x.id === id) || PALETTES[0];
      if (p) currentNameEl.textContent = p.name;
    }

    const toggle = wrap.querySelector(".wd-pal-toggle");
    toggle.addEventListener("click", e => {
      e.stopPropagation();
      const open = wrap.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    wrap.querySelectorAll(".wd-pal-btn").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        applyPalette(btn.dataset.id);
        syncEmbeddedLabel(btn.dataset.id);
        wrap.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("click", e => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    applyPalette(initial);
    syncEmbeddedLabel(initial);
  }

  window.WD_PALETTES = { list: PALETTES, apply: applyPalette, mount: mountSwitcher };
})();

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
      id: "rose-press",
      name: "Rose Press",
      paper: "#fbf4f6",
      surface: "#f3e5ea",
      ink: "#1e1318",
      muted: "#5c424d",
      rule: "#dec6cf",
      accent: "#a82d60",
      accent2: "#cf4e82",
      barTop: "#d45588",
      barMid: "#a82d60",
      barBot: "#7d1d45",
      barInk: "#fbf4f6",
      hoverInk: "#fbf4f6",
      highlight: "rgba(255,255,255,0.76)",
      backBg: "#801f47",
      backInk: "#fbf4f6",
      backAccent: "#f5b8cf"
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
  }

  function mountSwitcher(defaultId) {
    const params = new URLSearchParams(window.location.search);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = params.get("palette") || (prefersDark ? "slate-tangerine" : (defaultId || "royal-blue"));
    applyPalette(initial);

    const style = document.createElement("style");
    style.textContent = `
      .wd-pal-wrap {
        position: fixed;
        left: max(12px, env(safe-area-inset-left));
        bottom: max(12px, env(safe-area-inset-bottom));
        z-index: 9999;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 13px;
        -webkit-tap-highlight-color: transparent;
      }
      .wd-pal-toggle {
        background: #18191b;
        color: #f4f2ec;
        border: 1px solid rgba(255,255,255,0.22);
        padding: 9px 14px;
        min-height: 40px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
        font-size: 13px;
        box-shadow: 0 4px 14px rgba(0,0,0,0.3);
        touch-action: manipulation;
      }
      .wd-pal-drawer {
        display: none;
        position: absolute;
        left: 0;
        bottom: 48px;
        width: min(250px, calc(100vw - 24px));
        max-height: min(65vh, 420px);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        background: #18191b;
        color: #f4f2ec;
        border: 1px solid rgba(255,255,255,0.18);
        border-radius: 8px;
        padding: 8px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.42);
      }
      .wd-pal-wrap.open .wd-pal-drawer {
        display: grid;
        grid-template-columns: 1fr;
        gap: 4px;
      }
      .wd-pal-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        min-height: 38px;
        background: transparent;
        color: #e6e4de;
        border: 1px solid transparent;
        border-radius: 5px;
        padding: 7px 9px;
        cursor: pointer;
        text-align: left;
        font-size: 13px;
        touch-action: manipulation;
      }
      .wd-pal-btn:hover { background: rgba(255,255,255,0.08); }
      .wd-pal-btn.active {
        background: rgba(255,255,255,0.15);
        border-color: rgba(255,255,255,0.3);
        font-weight: 600;
      }
      .wd-sw {
        display: inline-flex;
        border-radius: 2px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,0.22);
        flex-shrink: 0;
      }
      .wd-sw i { display: block; width: 11px; height: 14px; }
      @media print { .wd-pal-wrap { display: none !important; } }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement("div");
    wrap.className = "wd-pal-wrap";
    wrap.innerHTML = `
      <div class="wd-pal-drawer" role="menu">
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
      <button class="wd-pal-toggle" type="button" aria-expanded="false">Palettes (${PALETTES.length})</button>
    `;
    document.body.appendChild(wrap);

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
        if (window.matchMedia("(max-width: 680px)").matches) {
          wrap.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    });
    document.addEventListener("click", e => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    applyPalette(initial);
  }

  window.WD_PALETTES = { list: PALETTES, apply: applyPalette, mount: mountSwitcher };
})();

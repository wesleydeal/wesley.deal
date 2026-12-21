# AGENTS.md

Personal Hugo site (`hugo server` / `hugo`, no npm build step).

## Non-Obvious Architecture & Gotchas

- **CSS bundle:** `layouts/_default/baseof.html` concatenates `assets/css/open-sauce-two.css` and `assets/css/site.css` into a single fingerprinted stylesheet. `/resume/` loads its own `assets/css/resume.css` via `layouts/partials/resume-head.html`.
- **PJAX navigation (`assets/js/pjax.js`):** Clicks swap only `#stage` and `#explorer-toc` and re-execute `<script>` tags inside `#stage` (`<head>` and `<body>` classes are *not* updated). `/resume/`, `.xml`, `.pdf`, and `.html` are excluded automatically; use `data-no-pjax` for any other route needing a full reload.
- **Palettes live in four places:**
  - `assets/js/palettes.js` — palette definitions, switcher UI, and JS fallback (`DEFAULT_PALETTE_ID = "gmk-jamon"`, dark default `"slate-tangerine"`).
  - `hugo.toml` — `params.defaultPalette`.
  - `assets/css/site.css` — `:root` and `@media (prefers-color-scheme: dark)` first-paint / no-JS fallbacks.
  - `assets/css/resume.css` — `@media print` `--accent` overrides for every dark palette.
- **Sidebar header art** is swappable via `params.explorerHeader` in `hugo.toml`, backed by `layouts/partials/headers/<name>.html`.
- **Icons (`layouts/partials/icons.html`):** Single inline `<symbol>` sprite (`#ico-*`). Nav/social icons are `16×16`, `stroke-width="1.4"`, with a `fill-opacity="0.14"` duotone tint, displayed at `17px` in the sidebar (`.t-ico`).
- **Lab pages (`layouts/lab/single.html`):** Embed standalone canvases from `static/lab/<slug>/full.html` in an iframe; they do *not* render full-width `page-art` banners.

## Making Art for a New Page

1. Save an SVG to `static/prints/<slug>.svg` where `<slug>` matches `path.Base .RelPermalink` (or section name). `layouts/partials/illustration.html` picks it up automatically; override with `illustration = "prints/..."` or disable with `illustration = false` in frontmatter.
2. **Use `viewBox="0 0 220 200"`** (`11:10` ratio):
   - Homepage/index `<img>` thumbnails (`55×50`) clip strictly to `0..220 × 0..200`, so keep the focal subject cleanly framed there.
   - Article/list pages inline the SVG via `layouts/partials/page-art.html` with `preserveAspectRatio="xMidYMid meet"` inside a `100cqw` full-bleed banner (`container-type: inline-size` on `.stage`) with a bottom zigzag overlay (`#pa-zigzag`).
3. **Bleed backgrounds to `x = -1400..1620`** (`y = 0..200`) so wide desktop viewports never show side gaps. Put subtle atmospheric/thematic detail in the left/right wings (`-500..-40` and `260..700`) and a gentle radial vignette centered on `(110, 100)` so the focal subject pops.
4. **Prefix `<defs>` IDs** per file (e.g. `kde-*`, `tp-*`) to avoid colliding with `#ico-*` or `#pa-zigzag` when inlined.
5. For `/lab/` screensavers, only the `0..220 × 0..200` thumbnail crop is ever shown—no wide bleed needed.

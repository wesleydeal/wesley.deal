(function () {
  const root = document.documentElement;
  const sheet = document.getElementById("resume-sheet");
  const resumeView = document.querySelector(".resume-view");
  const guides = document.getElementById("page-guides");
  const pageCountEl = document.getElementById("td-page-count");

  const SHEET_PX = 8.5 * 96;
  function computeFitZoom() {
    const target = (resumeView.clientWidth - 32) / SHEET_PX;
    return Math.min(1.3, Math.floor(target * 20) / 20);
  }

  let zoom;
  let fitZoom = true;

  const zoomVal = document.getElementById("rb-zoom-reset");
  const zoomIn = document.getElementById("rb-zoom-in");
  const zoomOut = document.getElementById("rb-zoom-out");
  const printBtn = document.getElementById("rb-print");

  function setZoom(val) {
    zoom = Math.max(0.75, Math.min(1.6, Math.round(val * 20) / 20));
    root.style.setProperty("--zoom", String(zoom));
    if (zoomVal) zoomVal.textContent = Math.round(zoom * 100) + "%";
  }

  function adjustZoom(amount) {
    fitZoom = false;
    setZoom(zoom + amount);
  }

  function resetZoom() {
    fitZoom = true;
    setZoom(computeFitZoom());
  }

  resetZoom();
  zoomIn.addEventListener("click", () => adjustZoom(0.05));
  zoomOut.addEventListener("click", () => adjustZoom(-0.05));
  zoomVal.addEventListener("click", resetZoom);
  window.addEventListener("resize", () => {
    if (fitZoom) resetZoom();
  });
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  // Multi-page break guides on desktop (11in = 1056 CSS px at 96dpi)
  const PAGE_PX = 11 * 96;
  function updatePageGuides() {
    if (!sheet || !guides) return;
    const h = sheet.scrollHeight;
    const pages = Math.max(1, Math.ceil((h - 4) / PAGE_PX));
    if (pageCountEl) {
      pageCountEl.textContent = pages === 1 ? "1 page" : `${pages} pages`;
    }
    guides.innerHTML = "";
    for (let i = 1; i < pages; i++) {
      const line = document.createElement("div");
      line.className = "page-guide-line";
      line.style.top = `${i * PAGE_PX}px`;
      const tag = document.createElement("span");
      tag.className = "page-guide-tag";
      tag.textContent = `Page ${i + 1}`;
      line.appendChild(tag);
      guides.appendChild(line);
    }
  }

  if (sheet && typeof ResizeObserver !== "undefined") {
    new ResizeObserver(updatePageGuides).observe(sheet);
  }
  window.addEventListener("load", updatePageGuides);
  updatePageGuides();

  // Tune drawer
  const tuneWrap = document.querySelector(".td-tune-wrap");
  const tuneToggle = document.getElementById("rb-tune-toggle");
  const tuneReset = document.getElementById("rb-tune-reset");
  const editToggle = document.getElementById("tune-editable");

  if (tuneWrap && tuneToggle) {
    tuneToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = tuneWrap.classList.toggle("open");
      tuneToggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (!tuneWrap.contains(e.target)) {
        tuneWrap.classList.remove("open");
        tuneToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Direct contentEditable toggle
  if (editToggle && sheet) {
    editToggle.addEventListener("change", () => {
      const on = editToggle.checked;
      sheet.contentEditable = on ? "true" : "false";
      sheet.spellcheck = on;
      sheet.classList.toggle("is-editing", on);
      if (tuneWrap) tuneWrap.classList.toggle("is-active", on);
      if (guides) guides.contentEditable = "false";
    });
  }

  const controls = [
    { id: "tune-size", out: "tune-size-out", prop: "--res-size", unit: "pt", def: "9" },
    { id: "tune-lh", out: "tune-lh-out", prop: "--res-lh", unit: "", def: "1.46" },
    { id: "tune-gap", out: "tune-gap-out", prop: "--res-bullet-gap", unit: "px", def: "4" },
    { id: "tune-sec", out: "tune-sec-out", prop: "--res-sec-gap", unit: "px", def: "15" },
    { id: "tune-margin", out: "tune-margin-out", prop: "--res-margin", unit: "in", def: "0.5", printMargin: true }
  ];

  let printMarginStyle = null;
  function updatePrintMargin(val) {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return;
    if (!printMarginStyle) {
      printMarginStyle = document.createElement("style");
      printMarginStyle.id = "tune-print-margin";
      document.head.appendChild(printMarginStyle);
    }
    const vert = (num * 2).toFixed(2);
    printMarginStyle.textContent = `@media print { @page { margin: ${num}in; } .sheet { min-height: calc(11in - ${vert}in); } }`;
  }

  function applyControl(c, val) {
    const input = document.getElementById(c.id);
    const out = document.getElementById(c.out);
    if (!input) return;
    input.value = val;
    root.style.setProperty(c.prop, val + c.unit);
    if (out) out.textContent = val + c.unit;
    if (c.printMargin) updatePrintMargin(val);
    updatePageGuides();
  }

  controls.forEach((c) => {
    const input = document.getElementById(c.id);
    if (input) {
      input.addEventListener("input", () => applyControl(c, input.value));
    }
  });

  if (tuneReset) {
    tuneReset.addEventListener("click", () => {
      controls.forEach((c) => applyControl(c, c.def));
    });
  }
})();

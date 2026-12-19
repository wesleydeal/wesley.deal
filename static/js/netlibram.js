(() => {
  "use strict";

  const root = document.getElementById("netlibram");
  if (!root || root.dataset.bound === "1") return;
  root.dataset.bound = "1";

  const card = document.getElementById("nl-card");
  const idEl = document.getElementById("nl-id");
  const effectEl = document.getElementById("nl-effect");
  const rollBtn = document.getElementById("nl-roll");
  const copyBtn = document.getElementById("nl-copy");
  const lookupForm = document.getElementById("nl-lookup-form");
  const lookupInput = document.getElementById("nl-lookup-input");
  const statusEl = document.getElementById("nl-status");
  const historyBox = document.getElementById("nl-history");
  const historyList = document.getElementById("nl-history-list");

  const MAX_HISTORY = 12;
  let current = null;
  let loadingPromise = null;

  function loadData() {
    if (Array.isArray(window.__netlibramData)) {
      return Promise.resolve(window.__netlibramData);
    }
    if (!loadingPromise) {
      loadingPromise = fetch("/data/netlibram.json")
        .then(res => {
          if (!res.ok) throw new Error("Failed to load table");
          return res.json();
        })
        .then(data => {
          window.__netlibramData = data;
          return data;
        });
    }
    return loadingPromise;
  }

  function randomIndex(max) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let n;
    do {
      crypto.getRandomValues(buf);
      n = buf[0];
    } while (n >= limit);
    return n % max;
  }

  function formatId(index) {
    return String(index).padStart(4, "0");
  }

  function pushHistory(id, text) {
    if (!historyList || !historyBox) return;
    const li = document.createElement("li");
    const code = document.createElement("span");
    code.className = "nl-h-id";
    code.textContent = id;
    const span = document.createElement("span");
    span.textContent = text;
    li.append(code, span);
    historyList.prepend(li);
    while (historyList.children.length > MAX_HISTORY) {
      historyList.lastElementChild.remove();
    }
    historyBox.hidden = false;
  }

  function showEffect(data, index) {
    const id = formatId(index);
    const text = data[index];
    current = { id, text };
    idEl.textContent = `#${id}`;
    effectEl.textContent = text;
    if (copyBtn) copyBtn.disabled = false;
    if (statusEl) statusEl.textContent = "";
    pushHistory(id, text);
  }

  async function roll() {
    if (statusEl && !window.__netlibramData) {
      statusEl.textContent = "Loading 10,000 effects…";
    }
    try {
      const data = await loadData();
      showEffect(data, randomIndex(data.length));
    } catch {
      if (statusEl) statusEl.textContent = "Could not load effects table.";
    }
  }

  async function lookup(raw) {
    const n = Number.parseInt(raw, 10);
    if (Number.isNaN(n) || n < 0 || n > 9999) {
      if (statusEl) statusEl.textContent = "Enter a number from 0000 to 9999.";
      return;
    }
    try {
      const data = await loadData();
      showEffect(data, n);
    } catch {
      if (statusEl) statusEl.textContent = "Could not load effects table.";
    }
  }

  card.addEventListener("click", roll);
  rollBtn.addEventListener("click", roll);

  copyBtn.addEventListener("click", async () => {
    if (!current) return;
    const line = `${current.id}: ${current.text}`;
    try {
      await navigator.clipboard.writeText(line);
      statusEl.textContent = "Copied.";
    } catch {
      statusEl.textContent = "Copy failed.";
    }
  });

  lookupForm.addEventListener("submit", e => {
    e.preventDefault();
    lookup(lookupInput.value.trim());
  });
})();

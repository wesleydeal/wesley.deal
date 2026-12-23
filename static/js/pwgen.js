(() => {
  window.__pwgenAbort?.abort();
  const ac = new AbortController();
  window.__pwgenAbort = ac;

  const batchSize = 30;
  const guessesPerSecond = 340.1e9;
  const uint32Range = 2 ** 32;
  const alphanumeric = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const symbols = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
  const byId = (name) => document.getElementById(`pw-${name}`);
  const length = byId("length");
  const number = byId("length-number");
  const generate = byId("generate");
  const results = byId("results");
  const status = byId("status");
  const manualCopy = byId("manual-copy");
  const passwords = new WeakMap();
  const mix = byId("mix");
  const pad = byId("entropy-pad");
  const samples = byId("samples");
  const hideMouseEntropy = window.matchMedia("(max-width: 600px), (hover: none), (pointer: coarse)");
  const pool = new Uint32Array(64);
  const draws = new Uint32Array(batchSize * Number(length.max));
  const retry = new Uint32Array(1);
  const formatEstimate = new Intl.NumberFormat("en", { maximumSignificantDigits: 3 });
  const formatScientific = new Intl.NumberFormat("en", {
    notation: "scientific", maximumSignificantDigits: 3,
  });

  if (!globalThis.crypto?.getRandomValues) {
    status.textContent = "This browser does not provide cryptographic randomness.";
    generate.disabled = true;
    return;
  }

  const rows = Array.from({ length: batchSize }, () => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    item.append(button);
    return button;
  });
  results.replaceChildren(...rows.map((button) => button.parentElement));

  let alphabet;
  let size;
  let sampleCount = 0;
  let frame = null;
  let heldBy = null;
  let copyAttempt = 0;

  function addSample(event, motion = 0) {
    if (hideMouseEntropy.matches || !mix.checked || !event.isTrusted) return;
    const slot = sampleCount % pool.length;
    const timing = Math.floor(event.timeStamp * 1000);
    pool[slot] = Math.imul(pool[slot] ^ timing, 0x9e3779b1) ^ motion;
    sampleCount++;
    samples.textContent = `${sampleCount} ${sampleCount === 1 ? "sample" : "samples"}`;
  }

  pad.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    addSample(event, Math.imul(event.clientX, 65537) ^ event.clientY);
  });

  function renderBatch() {
    const alphabetSize = alphabet.length;
    const limit = uint32Range - (uint32Range % alphabetSize);
    const buffer = draws.subarray(0, batchSize * size);
    crypto.getRandomValues(buffer);
    const mixInput = !hideMouseEntropy.matches && mix.checked;
    let index = 0;

    for (const button of rows) {
      let password = "";
      for (let position = 0; position < size; position++) {
        // XOR with local samples preserves uniformity of each fresh random draw.
        const mask = mixInput ? pool[index % pool.length] : 0;
        let value = (buffer[index++] ^ mask) >>> 0;
        while (value >= limit) {
          value = (crypto.getRandomValues(retry)[0] ^ mask) >>> 0;
        }
        password += alphabet[value % alphabetSize];
      }
      passwords.set(button, password);
      button.textContent = password.replaceAll(" ", "·");
    }
  }

  function generateBatch() {
    copyAttempt++;
    status.textContent = "";
    manualCopy.hidden = true;
    manualCopy.value = "";
    renderBatch();
  }

  function updateSettings() {
    size = Number(length.value);
    alphabet = byId("ambiguous").checked ? alphanumeric : alphanumeric.replace(/[IOilLo01]/g, "");
    if (byId("symbols").checked) alphabet += symbols;
    if (byId("spaces").checked) alphabet += " ";
    byId("space-help").hidden = !byId("spaces").checked;

    const bits = size * Math.log2(alphabet.length);
    const hours = 2 ** (bits - 1) / guessesPerSecond / 3600;
    const formatter = hours < 0.001 || hours >= 1e6 ? formatScientific : formatEstimate;
    byId("bits").textContent = `${bits.toFixed(1)} bits`;
    byId("hours").textContent = formatter.format(hours);
    byId("alphabet-size").textContent = alphabet.length;
    byId("alphabet").textContent = alphabet;
    results.style.setProperty("--pw-result-width", `calc(${size}ch + 1.5rem)`);
    generateBatch();
  }

  length.addEventListener("input", () => {
    number.value = length.value;
    updateSettings();
  });
  number.addEventListener("input", () => {
    if (number.value === "" || !number.validity.valid) return;
    length.value = number.value;
    updateSettings();
  });
  number.addEventListener("change", () => {
    length.value = number.value === "" ? length.value : number.value;
    number.value = length.value;
    updateSettings();
  });
  for (const option of ["symbols", "ambiguous", "spaces"]) {
    byId(option).addEventListener("change", updateSettings);
  }
  mix.addEventListener("change", () => {
    pad.setAttribute("aria-disabled", String(!mix.checked));
    pool.fill(0);
    sampleCount = 0;
    samples.textContent = "0 samples";
    generateBatch();
  });

  function animate() {
    renderBatch();
    frame = requestAnimationFrame(animate);
  }

  function start(source) {
    if (heldBy !== null) return;
    heldBy = source;
    generateBatch();
    frame = requestAnimationFrame(animate);
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    heldBy = null;
  }

  generate.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary || heldBy !== null) return;
    generate.setPointerCapture(event.pointerId);
    start(event.pointerId);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    generate.addEventListener(type, (event) => {
      if (heldBy === event.pointerId) stop();
    });
  }
  const isGenerateKey = (event) => event.key === " " || event.key === "Enter";
  generate.addEventListener("keydown", (event) => {
    if (!isGenerateKey(event)) return;
    event.preventDefault();
    if (!event.repeat) start(event.key);
  });
  generate.addEventListener("keyup", (event) => {
    if (!isGenerateKey(event)) return;
    event.preventDefault();
    if (heldBy === event.key) stop();
  });
  generate.addEventListener("click", (event) => {
    if (event.detail === 0) generateBatch();
  });
  generate.addEventListener("blur", stop);
  ac.signal.addEventListener("abort", stop, { once: true });
  window.addEventListener("blur", stop, { signal: ac.signal });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  }, { signal: ac.signal });

  const stage = document.getElementById("stage");
  if (stage) {
    stage.addEventListener("wd:pjax:before-swap", () => {
      stop();
      ac.abort();
      if (window.__pwgenAbort === ac) delete window.__pwgenAbort;
    }, { once: true, signal: ac.signal });
  }

  results.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const attempt = ++copyAttempt;
    const password = passwords.get(button);
    manualCopy.hidden = true;
    manualCopy.value = "";

    try {
      await navigator.clipboard.writeText(password);
      if (attempt === copyAttempt) status.textContent = "Copied to clipboard.";
    } catch {
      if (attempt !== copyAttempt) return;
      manualCopy.value = password;
      manualCopy.hidden = false;
      manualCopy.focus();
      manualCopy.select();
      status.textContent = "Clipboard unavailable. Copy the selected password manually.";
    }
  });

  updateSettings();
})();

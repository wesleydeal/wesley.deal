(() => {
  "use strict";

  const explorer = document.getElementById("explorer");
  const stage = document.getElementById("stage");
  const backdrop = document.getElementById("exp-backdrop");
  const closeBtn = document.getElementById("exp-close-btn");
  const tocWrap = document.getElementById("explorer-toc");
  const bar = document.getElementById("pjax-bar");
  if (!explorer || !stage) return;

  const MAX_CACHE = 24;
  const pageCache = new Map();
  const inflightPrefetch = new Set();
  let activeController = null;
  let barTimer = null;
  let detachNotes;

  function isSlowOrSaveData() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) return false;
    return Boolean(conn.saveData) || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
  }

  function cacheSet(key, html) {
    if (pageCache.has(key)) pageCache.delete(key);
    pageCache.set(key, html);
    if (pageCache.size > MAX_CACHE) {
      const oldest = pageCache.keys().next().value;
      pageCache.delete(oldest);
    }
  }

  function startBar() {
    if (!bar) return;
    clearTimeout(barTimer);
    barTimer = setTimeout(() => {
      bar.classList.add("is-active");
    }, 120);
  }

  function stopBar() {
    if (!bar) return;
    clearTimeout(barTimer);
    bar.classList.remove("is-active");
  }

  function setDrawerOpen(open) {
    explorer.classList.toggle("is-open", open);
    if (backdrop) backdrop.hidden = !open;
    document.querySelectorAll("[data-menu-toggle]").forEach(btn => {
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  function closeMobileDrawer() {
    if (explorer.classList.contains("is-open")) {
      setDrawerOpen(false);
    }
  }

  document.addEventListener("click", e => {
    if (e.target.closest("[data-menu-toggle]")) {
      setDrawerOpen(!explorer.classList.contains("is-open"));
    }
  });

  if (closeBtn) closeBtn.addEventListener("click", closeMobileDrawer);
  if (backdrop) backdrop.addEventListener("click", closeMobileDrawer);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMobileDrawer();
  });

  const announcer = document.createElement("div");
  announcer.className = "sr-only";
  announcer.setAttribute("role", "status");
  announcer.setAttribute("aria-live", "polite");
  announcer.setAttribute("aria-atomic", "true");

  function announce(text) {
    if (!text) return;
    if (!announcer.isConnected) document.body.appendChild(announcer);
    announcer.textContent = "";
    requestAnimationFrame(() => {
      announcer.textContent = text;
    });
  }

  // Clicking a section folder link navigates via normal PJAX and expands its sibling folder
  explorer.addEventListener("click", e => {
    const link = e.target.closest(".tree-folder-link");
    if (!link || !shouldIntercept(link, e)) return;
    const folder = link.closest(".tree-folder-item")?.querySelector("details.tree-folder");
    if (folder) folder.open = true;
  });

  function normalizeTarget(urlStr) {
    const u = new URL(urlStr, location.href);
    return u.pathname + u.search;
  }

  function syncTree(urlStr) {
    const target = normalizeTarget(urlStr);
    const links = explorer.querySelectorAll("[data-tree-url]");
    let matched = null;

    explorer.querySelectorAll(".tree-folder-item.is-active").forEach(item => item.classList.remove("is-active"));

    for (const el of links) {
      const linkTarget = el.getAttribute("data-tree-url");
      if (linkTarget === target) {
        el.setAttribute("aria-current", "page");
        matched = el;
        if (el.classList.contains("tree-folder-link")) {
          const folderItem = el.closest(".tree-folder-item");
          if (folderItem) folderItem.classList.add("is-active");
        }
      } else {
        el.removeAttribute("aria-current");
      }
    }

    if (matched && !matched.classList.contains("tree-folder-link")) {
      const folder = matched.closest(".tree-folder-item")?.querySelector("details.tree-folder");
      if (folder && !folder.open) {
        folder.open = true;
      }
    }
  }

  function syncToc(doc) {
    if (!tocWrap) return;
    const nextToc = doc.getElementById("explorer-toc");
    if (nextToc && !nextToc.hidden && nextToc.innerHTML.trim()) {
      tocWrap.innerHTML = nextToc.innerHTML;
      tocWrap.hidden = false;
    } else {
      tocWrap.innerHTML = "";
      tocWrap.hidden = true;
    }
  }

  function runScripts(container) {
    const scripts = container.querySelectorAll("script");
    for (const old of scripts) {
      if (old.type && old.type !== "text/javascript" && old.type !== "module") continue;
      const fresh = document.createElement("script");
      for (const attr of old.attributes) {
        fresh.setAttribute(attr.name, attr.value);
      }
      fresh.textContent = old.textContent;
      old.replaceWith(fresh);
    }
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let currentPage = location.pathname + location.search;

  function animatePage(previousArt) {
    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
    const art = stage.querySelector(".page-art");
    if (art && previousArt) {
      // Fade the old print over the new one without exposing the background.
      previousArt.querySelector(".outgoing-art")?.remove();
      previousArt.classList.add("outgoing-art");
      previousArt.setAttribute("aria-hidden", "true");
      art.append(previousArt);
      const fade = previousArt.animate({ opacity: [1, 0] }, { duration: 180, easing, fill: "forwards" });
      fade.onfinish = fade.oncancel = () => previousArt.remove();
    }

    for (const part of stage.querySelectorAll(".page > :not(.page-head, script, style), .page-head-copy")) {
      part.animate({
        opacity: [0.85, 1],
        transform: ["translateY(2px)", "translateY(0)"]
      }, { duration: 160, easing });
    }
    if (tocWrap && !tocWrap.hidden) {
      tocWrap.animate({ opacity: [0.75, 1] }, { duration: 130, easing });
    }
  }

  function applyHtml(html, targetUrl, push) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const nextStage = doc.getElementById("stage");
    if (!nextStage) {
      location.assign(targetUrl.href);
      return;
    }

    const key = targetUrl.pathname + targetUrl.search;
    const animate = key !== currentPage && !targetUrl.hash && !reducedMotion.matches && stage.animate;
    const previousArt = animate && window.scrollY === 0 && stage.querySelector(".page-art");
    currentPage = key;
    stage.className = nextStage.className;
    stage.dataset.url = nextStage.dataset.url || targetUrl.pathname;
    stage.dataset.paletteDefault = nextStage.dataset.paletteDefault || "";
    detachNotes?.();
    stage.dispatchEvent(new CustomEvent("wd:pjax:before-swap"));
    stage.innerHTML = nextStage.innerHTML;
    document.title = doc.title || document.title;

    if (push) {
      history.pushState({ pjax: true, url: targetUrl.href }, "", targetUrl.href);
    }

    window.WD_PALETTES?.init(stage.dataset.paletteDefault);
    syncToc(doc);
    runScripts(stage);
    detachNotes = mountSidenotes(stage);
    syncTree(targetUrl.href);
    closeMobileDrawer();
    announce(document.title);

    if (targetUrl.hash) {
      const anchor = document.getElementById(targetUrl.hash.slice(1));
      if (anchor) anchor.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
      const main = stage.querySelector("main") || stage;
      if (!main.hasAttribute("tabindex")) {
        main.setAttribute("tabindex", "-1");
      }
      main.focus({ preventScroll: true });
      if (animate) animatePage(previousArt);
    }
  }

  async function navigate(urlStr, { push = true } = {}) {
    const targetUrl = new URL(urlStr, location.href);
    const cacheKey = targetUrl.pathname + targetUrl.search;

    activeController?.abort();
    activeController = null;
    stopBar();
    if (pageCache.has(cacheKey)) {
      applyHtml(pageCache.get(cacheKey), targetUrl, push);
      return;
    }

    const controller = new AbortController();
    activeController = controller;
    startBar();

    try {
      const res = await fetch(targetUrl.href, {
        signal: controller.signal,
        headers: { "X-Requested-With": "WD-PJAX" }
      });
      if (!res.ok) {
        location.assign(targetUrl.href);
        return;
      }

      const html = await res.text();
      cacheSet(cacheKey, html);
      applyHtml(html, targetUrl, push);
    } catch (err) {
      if (err && err.name === "AbortError") return;
      location.assign(targetUrl.href);
    } finally {
      if (activeController === controller) {
        activeController = null;
        stopBar();
      }
    }
  }

  function isPjaxEligible(link) {
    if (!link || document.body.classList.contains("resume-page")) return false;
    if (link.hasAttribute("data-no-pjax") || link.hasAttribute("download")) return false;
    const target = link.getAttribute("target");
    if (target && target !== "_self") return false;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;

    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return false;
    if (/^\/resume(?:\/|$)/.test(url.pathname)) return false;
    if (url.pathname.endsWith(".xml") || url.pathname.endsWith(".pdf") || url.pathname.endsWith(".html")) return false;
    return true;
  }

  function shouldIntercept(link, event) {
    if (!isPjaxEligible(link)) return false;
    if (event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;

    const url = new URL(link.getAttribute("href"), location.href);
    if (url.pathname === location.pathname && url.search === location.search && url.hash) {
      return false;
    }
    return true;
  }

  function prefetch(link) {
    if (isSlowOrSaveData() || !isPjaxEligible(link)) return;
    const url = new URL(link.getAttribute("href"), location.href);
    const key = url.pathname + url.search;
    if (key === location.pathname + location.search || pageCache.has(key) || inflightPrefetch.has(key)) return;
    inflightPrefetch.add(key);
    fetch(url.href, { priority: "low", headers: { "X-Requested-With": "WD-PJAX" } })
      .then(res => (res.ok ? res.text() : null))
      .then(html => { if (html) cacheSet(key, html); })
      .catch(() => {})
      .finally(() => inflightPrefetch.delete(key));
  }

  document.addEventListener("pointerenter", e => {
    const link = e.target.closest && e.target.closest("a[href]");
    if (link) prefetch(link);
  }, true);

  document.addEventListener("click", e => {
    const link = e.target.closest("a[href]");
    if (!shouldIntercept(link, e)) return;
    e.preventDefault();
    navigate(link.href, { push: true });
  });

  window.addEventListener("popstate", () => {
    if (location.pathname + location.search === currentPage) return;
    navigate(location.href, { push: false });
  });

  // Seed cache with initial page so Back/Return is instant
  cacheSet(location.pathname + location.search, document.documentElement.outerHTML);
  history.replaceState({ pjax: true, url: location.href }, "", location.href);
  syncTree(location.href);
  detachNotes = mountSidenotes(stage);

  window.WD_PJAX = { navigate, syncTree };
})();

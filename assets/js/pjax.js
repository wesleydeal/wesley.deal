(() => {
  "use strict";

  const explorer = document.getElementById("explorer");
  const stage = document.getElementById("stage");
  const backdrop = document.getElementById("exp-backdrop");
  const closeBtn = document.getElementById("exp-close-btn");
  const tocWrap = document.getElementById("explorer-toc");
  const tocNav = document.getElementById("explorer-toc-nav");
  if (!explorer || !stage) return;

  let activeController = null;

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

  // Clicking a folder name navigates without toggling <details>
  explorer.addEventListener("click", e => {
    const folderLink = e.target.closest(".tree-folder-link");
    if (folderLink) {
      e.stopPropagation();
    }
  });

  function normalizeTarget(urlStr) {
    const u = new URL(urlStr, location.href);
    return u.pathname + u.search;
  }

  function syncTree(urlStr) {
    const target = normalizeTarget(urlStr);
    const links = explorer.querySelectorAll("[data-tree-url]");
    let matched = null;

    explorer.querySelectorAll(".tree-folder-row.is-active").forEach(r => r.classList.remove("is-active"));

    for (const el of links) {
      const linkTarget = el.getAttribute("data-tree-url");
      if (linkTarget === target) {
        el.setAttribute("aria-current", "page");
        matched = el;
        const folderRow = el.closest(".tree-folder-row");
        if (folderRow) folderRow.classList.add("is-active");
      } else {
        el.removeAttribute("aria-current");
      }
    }

    if (matched) {
      const folder = matched.closest("details.tree-folder");
      if (folder && !matched.classList.contains("tree-folder-link") && !folder.open) {
        folder.open = true;
      }
    }
  }

  function syncToc(doc) {
    if (!tocWrap || !tocNav) return;
    const nextToc = doc.getElementById("explorer-toc");
    const nextNav = doc.getElementById("explorer-toc-nav");
    if (nextToc && nextNav && !nextToc.hidden) {
      tocNav.innerHTML = nextNav.innerHTML;
      tocWrap.hidden = false;
    } else {
      tocNav.innerHTML = "";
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

  async function navigate(urlStr, { push = true } = {}) {
    const targetUrl = new URL(urlStr, location.href);

    // Fast path: switching lab experiment while already on /lab/
    if (
      targetUrl.pathname === "/lab/" &&
      targetUrl.searchParams.has("view") &&
      location.pathname === "/lab/" &&
      document.getElementById("lab-stage") &&
      window.WD_LAB &&
      window.WD_LAB.selectSlug(targetUrl.searchParams.get("view"))
    ) {
      closeMobileDrawer();
      return;
    }

    if (activeController) activeController.abort();
    activeController = new AbortController();
    stage.classList.add("is-loading");

    try {
      const res = await fetch(targetUrl.href, {
        signal: activeController.signal,
        headers: { "X-Requested-With": "WD-PJAX" }
      });
      if (!res.ok) {
        location.assign(targetUrl.href);
        return;
      }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const nextStage = doc.getElementById("stage");
      if (!nextStage) {
        location.assign(targetUrl.href);
        return;
      }

      stage.className = nextStage.className;
      stage.dataset.url = nextStage.dataset.url || targetUrl.pathname;
      stage.innerHTML = nextStage.innerHTML;
      document.title = doc.title || document.title;

      if (push) {
        history.pushState({ pjax: true, url: targetUrl.href }, "", targetUrl.href);
      }

      syncToc(doc);
      runScripts(stage);
      syncTree(targetUrl.href);
      closeMobileDrawer();

      if (targetUrl.hash) {
        const anchor = document.getElementById(targetUrl.hash.slice(1));
        if (anchor) anchor.scrollIntoView();
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
      location.assign(targetUrl.href);
    } finally {
      stage.classList.remove("is-loading");
    }
  }

  function shouldIntercept(link, event) {
    if (!link) return false;
    if (event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (link.hasAttribute("data-no-pjax") || link.hasAttribute("download")) return false;
    const target = link.getAttribute("target");
    if (target && target !== "_self") return false;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;

    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return false;
    if (url.pathname.startsWith("/resume")) return false;
    if (url.pathname.endsWith(".xml") || url.pathname.endsWith(".pdf")) return false;

    if (url.pathname === location.pathname && url.search === location.search && url.hash) {
      return false;
    }

    return true;
  }

  document.addEventListener("click", e => {
    const link = e.target.closest("a[href]");
    if (!shouldIntercept(link, e)) return;
    e.preventDefault();
    navigate(link.href, { push: true });
  });

  window.addEventListener("popstate", () => {
    navigate(location.href, { push: false });
  });

  history.replaceState({ pjax: true, url: location.href }, "", location.href);
  syncTree(location.href);

  window.WD_PJAX = { navigate, syncTree };
})();

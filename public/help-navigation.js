(() => {
  "use strict";

  const sidebar = document.querySelector(".side");
  if (!sidebar) return;

  const links = [...sidebar.querySelectorAll('a[href^="#"]')];
  const decodeId = value => {
    try { return decodeURIComponent(String(value || "").replace(/^#/, "")); }
    catch { return String(value || "").replace(/^#/, ""); }
  };

  function setActiveLink(id) {
    for (const link of links) {
      const active = decodeId(link.getAttribute("href")) === id;
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function navigateToSection(id, { historyMode = "push" } = {}) {
    const target = document.getElementById(id);
    if (!target || !document.body.contains(target) || target.closest("[hidden], .hidden")) return false;

    if (historyMode !== "none") {
      const url = new URL(window.location.href);
      url.hash = id;
      window.history.pushState({ helpSection: id }, "", url.pathname + url.search + url.hash);
    }

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
      inline: "nearest"
    });
    setActiveLink(id);
    return true;
  }

  for (const link of links) {
    const id = decodeId(link.getAttribute("href"));
    link.setAttribute("aria-controls", id);
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (navigateToSection(id)) event.preventDefault();
    }, true);
  }

  const restoreHash = () => {
    const id = decodeId(window.location.hash);
    if (id) navigateToSection(id, { historyMode: "none" });
  };
  window.addEventListener("popstate", restoreHash);
  window.addEventListener("hashchange", restoreHash);

  if (window.location.hash) {
    const restoreAfterLayout = () => window.requestAnimationFrame(restoreHash);
    if (document.readyState === "complete") restoreAfterLayout();
    else window.addEventListener("load", restoreAfterLayout, { once: true });
  }
})();

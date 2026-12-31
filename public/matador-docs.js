(() => {
  "use strict";

  const documents = {
    guide: { title: "Development guide", type: "markdown", url: "/matador-docs/source/guide" },
    sdk: { title: "Python SDK", type: "markdown", url: "/matador-docs/source/sdk" },
    setup: { title: "Getting started", type: "markdown", url: "/matador-docs/source/setup" },
    bixie: { title: "Bixie Matator", type: "markdown", url: "/matador-docs/source/bixie" },
    reference: { title: "External references", type: "markdown", url: "/matador-docs/source/reference" },
    examples: { title: "Command examples", type: "markdown", url: "/matador-docs/source/examples" },
    bridge: { title: "Bixie Bridge", type: "markdown", url: "/matador-docs/source/bridge" },
    node: { title: "JavaScript example", type: "code", language: "JavaScript · Node.js", url: "/matador-docs/source/node" },
    python: { title: "Python example", type: "code", language: "Python · Matador SDK", url: "/matador-docs/source/python" }
  };
  const contentRoot = document.getElementById("matador-doc-content");
  const toc = document.getElementById("matador-doc-toc");
  const search = document.getElementById("matador-doc-search");
  const tabs = [...document.querySelectorAll("[data-doc]")];
  let activeDocumentId = "guide";

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  function slugify(value) {
    return String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
  }

  function resolveLink(target) {
    const knownDocs = {
      "MATADOR_DEVELOPERS.md": "guide",
      "MATADOR_SDK_REFERENCE.md": "sdk",
      "MATADOR_SETUP.md": "setup",
      "MATADOR_EXTERNAL_REFERENCE.md": "reference",
      "MATADOR_EXAMPLES.md": "examples",
      "MATADOR_BIXIE_BRIDGE.md": "bridge",
      "BIXIE_BRIDGE.md": "bridge",
      "BIXIE_MATATOR.md": "bixie"
    };
    if (knownDocs[target]) {
      const doc = knownDocs[target];
      return { href: "/matador?doc=" + encodeURIComponent(doc), doc };
    }

    if (target.startsWith("/matador")) {
      const url = new URL(target, window.location.origin);
      const doc = url.searchParams.get("doc");
      return documents[doc]
        ? { href: url.pathname + url.search + url.hash, doc, anchor: url.hash.slice(1) }
        : { href: "/matador?doc=guide", doc: "guide" };
    }

    if (/^https?:\/\/github\.com\//i.test(target)) {
      const url = new URL(target);
      const path = url.pathname.toLowerCase();
      let doc = "reference";
      let anchor = "";

      if (path.includes("/bixie-bridge")) {
        doc = "bridge";
        if (/integration/i.test(path)) anchor = "requirements-and-installation";
        else if (/migration/i.test(path)) anchor = "inspect-a-bot-before-changing-it";
        else if (/compatibility|framework/i.test(path)) anchor = "current-capabilities-and-limits";
        else if (/operations/i.test(path)) anchor = "security-and-operations";
        else if (/license|credits/i.test(path)) anchor = "attribution-and-licence";
        else if (/discordpy-app-commands/i.test(path)) anchor = "python-run-a-discord-py-shaped-bot-on-matador";
        else anchor = "current-capabilities-and-limits";
      } else if (path.includes("/bixie-matator")) {
        doc = "bixie";
      } else if (path.includes("/bixie-web")) {
        doc = "reference";
      } else if (path.includes("/matador-chat")) {
        doc = "sdk";
      }

      const hash = anchor ? "#" + anchor : "";
      return {
        href: "/matador?doc=" + encodeURIComponent(doc) + hash,
        doc,
        anchor
      };
    }

    if (target.startsWith("#")) return {
      href: "/matador?doc=" + encodeURIComponent(activeDocumentId) + target,
      doc: activeDocumentId,
      anchor: target.slice(1)
    };
    if (/^(https?:\/\/|mailto:)/i.test(target)) return { href: target, external: true };

    const file = target.split(/[?#]/, 1)[0].split("/").pop();
    if (knownDocs[file]) {
      const doc = knownDocs[file];
      return { href: "/matador?doc=" + encodeURIComponent(doc), doc };
    }
    if (/python.*\.py$/i.test(file)) return { href: "/matador?doc=python", doc: "python" };
    if (/node.*\.(mjs|js)$/i.test(file)) return { href: "/matador?doc=node", doc: "node" };
    if (/^[a-z0-9_./-]+$/i.test(target)) return { href: "/matador?doc=reference", doc: "reference" };
    return { href: "/matador?doc=guide", doc: "guide" };
  }

  function inlineMarkdown(source) {
    let value = escapeHtml(source);
    const stored = [];
    const hold = html => {
      const key = "%%MATADOR_DOC_" + stored.length + "%%";
      stored.push(html);
      return key;
    };
    const tick = String.fromCharCode(96);
    const codePattern = new RegExp(tick + "([^" + tick + "]+)" + tick, "g");
    value = value.replace(codePattern, (_match, code) => hold("<code>" + code + "</code>"));
    value = value.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, rawTarget) => {
      const target = rawTarget.replaceAll("&amp;", "&");
      const link = resolveLink(target);
      const docAttr = link.doc ? ' data-doc-target="' + link.doc + '"' : "";
      const anchorAttr = link.anchor ? ' data-doc-anchor="' + escapeHtml(link.anchor) + '"' : "";
      const external = link.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return hold('<a href="' + escapeHtml(link.href) + '"' + docAttr + anchorAttr + external + ">" + label + "</a>");
    });
    value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    value = value.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    value = value.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    for (let index = 0; index < stored.length; index += 1) {
      value = value.replaceAll("%%MATADOR_DOC_" + index + "%%", stored[index]);
    }
    return value;
  }

  function tableCells(line) {
    return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(cell => cell.trim());
  }

  function renderMarkdown(markdown) {
    const lines = String(markdown || "").replace(/\r/g, "").split("\n");
    const output = [];
    const usedIds = new Set();
    let sectionOpen = false;
    let introOpen = false;
    let index = 0;
    const fenceChar = String.fromCharCode(96);
    const fenceStart = line => line.trim().startsWith(fenceChar.repeat(3)) || line.trim().startsWith("~~~");
    const closeSection = () => {
      if (sectionOpen) output.push("</section>");
      sectionOpen = false;
    };
    const closeIntro = () => {
      if (introOpen) output.push("</div>");
      introOpen = false;
    };
    const ensureIntro = () => {
      if (!sectionOpen && !introOpen) {
        output.push('<div class="doc-intro">');
        introOpen = true;
      }
    };
    const uniqueId = label => {
      const base = slugify(label);
      let id = base, suffix = 2;
      while (usedIds.has(id)) id = base + "-" + suffix++;
      usedIds.add(id);
      return id;
    };
    const isBlockStart = line => /^#{1,4}\s/.test(line) || fenceStart(line) ||
      /^\s*>/.test(line) || /^\s*([-*+]\s+|\d+\.\s+)/.test(line) ||
      /^\s*\|/.test(line) || /^\s*(---+|___+|\*\*\*+)\s*$/.test(line);

    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) { index += 1; continue; }

      if (fenceStart(line)) {
        closeIntro();
        const marker = line.trim().startsWith("~~~") ? "~~~" : fenceChar.repeat(3);
        const language = line.trim().slice(3).trim() || "code";
        const codeLines = [];
        index += 1;
        while (index < lines.length && !lines[index].trim().startsWith(marker)) {
          codeLines.push(lines[index]);
          index += 1;
        }
        if (index < lines.length) index += 1;
        output.push('<div class="doc-code"><div class="doc-code-head"><span>' +
          escapeHtml(language.toUpperCase()) +
          '</span><button type="button" data-copy-code>Copy</button></div><pre><code>' +
          escapeHtml(codeLines.join("\n")) + '</code></pre></div>');
        continue;
      }

      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      if (heading) {
        closeIntro();
        const level = heading[1].length;
        const label = heading[2].replace(/\s+#+\s*$/, "");
        const id = uniqueId(label);
        if (level === 1) {
          closeSection();
          output.push('<div class="doc-intro"><h1 id="' + id + '">' + inlineMarkdown(label) + "</h1>");
          introOpen = true;
        } else if (level === 2) {
          closeSection();
          output.push('<section class="doc-section" id="' + id + '"><h2>' + inlineMarkdown(label) + "</h2>");
          sectionOpen = true;
        } else {
          ensureIntro();
          output.push("<h" + level + ' id="' + id + '">' + inlineMarkdown(label) + "</h" + level + ">");
        }
        index += 1;
        continue;
      }

      if (/^\s*(---+|___+|\*\*\*+)\s*$/.test(line)) {
        ensureIntro();
        output.push("<hr>");
        index += 1;
        continue;
      }

      if (/^\s*>/.test(line)) {
        ensureIntro();
        const quote = [];
        while (index < lines.length && /^\s*>/.test(lines[index])) {
          quote.push(lines[index].replace(/^\s*>\s?/, ""));
          index += 1;
        }
        output.push("<blockquote><p>" + inlineMarkdown(quote.join(" ")) + "</p></blockquote>");
        continue;
      }

      const listMatch = line.match(/^\s*[-*+]\s+(.+)$/) || line.match(/^\s*\d+\.\s+(.+)$/);
      if (listMatch) {
        ensureIntro();
        const ordered = /^\s*\d+\./.test(line);
        const tag = ordered ? "ol" : "ul";
        const items = [];
        while (index < lines.length) {
          const match = lines[index].match(/^\s*[-*+]\s+(.+)$/) || lines[index].match(/^\s*\d+\.\s+(.+)$/);
          if (!match || /^\s*\d+\./.test(lines[index]) !== ordered) break;
          items.push("<li>" + inlineMarkdown(match[1]) + "</li>");
          index += 1;
        }
        output.push("<" + tag + ">" + items.join("") + "</" + tag + ">");
        continue;
      }

      if (line.includes("|") && index + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1])) {
        ensureIntro();
        const headers = tableCells(line);
        index += 2;
        const rows = [];
        while (index < lines.length && lines[index].includes("|") && lines[index].trim()) {
          rows.push(tableCells(lines[index]));
          index += 1;
        }
        output.push("<table><thead><tr>" + headers.map(cell => "<th>" + inlineMarkdown(cell) + "</th>").join("") +
          "</tr></thead><tbody>" + rows.map(row => "<tr>" + headers.map((_cell, cellIndex) =>
            "<td>" + inlineMarkdown(row[cellIndex] || "") + "</td>"
          ).join("") + "</tr>").join("") + "</tbody></table>");
        continue;
      }

      ensureIntro();
      const paragraph = [line.trim()];
      index += 1;
      while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
        paragraph.push(lines[index].trim());
        index += 1;
      }
      output.push("<p>" + inlineMarkdown(paragraph.join(" ")) + "</p>");
    }

    closeIntro();
    closeSection();
    return output.join("\n");
  }

  function buildToc() {
    toc.replaceChildren();
    const headings = [...contentRoot.querySelectorAll(".doc-section > h2, .doc-section h3, .doc-intro h2, .doc-intro h3")];
    if (!headings.length) {
      const note = document.createElement("p");
      note.className = "matador-doc-muted";
      note.textContent = "This example does not need a contents list.";
      toc.append(note);
      return;
    }
    for (const heading of headings) {
      // H2 IDs belong to the section wrapper; H3 IDs belong to the heading.
      const target = heading.id ? heading : heading.closest(".doc-section");
      const targetId = target?.id || "";
      if (!targetId) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.tocTarget = targetId;
      button.dataset.level = heading.tagName === "H3" ? "3" : "2";
      button.textContent = heading.textContent;
      button.setAttribute("aria-controls", targetId);
      button.setAttribute("aria-current", "false");
      button.addEventListener("click", event => {
        event.preventDefault();
        scrollToHeading(targetId, { historyMode: "push" });
      });
      toc.append(button);
    }
  }

  function applySearch() {
    const query = String(search.value || "").trim().toLocaleLowerCase("en-GB");
    const sections = [...contentRoot.querySelectorAll(".doc-section")];
    let visible = 0;
    for (const section of sections) {
      const matches = !query || section.textContent.toLocaleLowerCase("en-GB").includes(query);
      section.hidden = !matches;
      if (matches) visible += 1;
    }
    const intro = contentRoot.querySelector(".doc-intro");
    if (intro) intro.hidden = Boolean(query) && !intro.textContent.toLocaleLowerCase("en-GB").includes(query);
    for (const item of toc.querySelectorAll("[data-toc-target]")) {
      const target = document.getElementById(item.dataset.tocTarget);
      item.hidden = Boolean(query) && !(target && !target.closest("[hidden]"));
    }
    let empty = contentRoot.querySelector(".doc-search-empty");
    if (query && visible === 0 && !(intro && !intro.hidden)) {
      if (!empty) {
        empty = document.createElement("p");
        empty.className = "doc-empty doc-search-empty";
        empty.textContent = "No results were found in this section.";
        contentRoot.append(empty);
      }
    } else if (empty) empty.remove();
  }

  function setActiveTab(id) {
    activeDocumentId = id;
    document.title = documents[id].title + " · Matador developer references";
    for (const tab of tabs) {
      const active = tab.dataset.doc === id;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    search.value = "";
  }

  function syncDocumentUrl(id, mode = "push", anchor = "") {
    const url = new URL("/matador", window.location.origin);
    url.searchParams.set("doc", id);
    if (anchor) url.hash = anchor;
    const nextUrl = url.pathname + url.search + url.hash;
    if (mode === "push") history.pushState({ matadorDoc: id }, "", nextUrl);
    else if (mode === "replace") history.replaceState({ matadorDoc: id }, "", nextUrl);
  }

  function setActiveToc(id) {
    for (const item of toc.querySelectorAll("[data-toc-target]")) {
      const active = item.dataset.tocTarget === id;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-current", active ? "location" : "false");
    }
  }

  function scrollToHeading(id, { historyMode = "push" } = {}) {
    const heading = document.getElementById(id);
    if (!heading || !contentRoot.contains(heading)) return false;
    if (historyMode !== "none") {
      const url = new URL("/matador", window.location.origin);
      url.searchParams.set("doc", activeDocumentId);
      url.hash = id;
      const nextUrl = url.pathname + url.search + url.hash;
      if (historyMode === "replace") history.replaceState({ matadorDoc: activeDocumentId, anchor: id }, "", nextUrl);
      else history.pushState({ matadorDoc: activeDocumentId, anchor: id }, "", nextUrl);
    }
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
      inline: "nearest"
    });
    setActiveToc(id);
    return true;
  }

  let activeLoadSequence = 0;

  async function loadDocument(id, options = {}) {
    if (!documents[id]) id = "guide";
    const historyMode = options.historyMode || "push";
    if (historyMode !== "none") syncDocumentUrl(id, historyMode, options.anchor || "");
    setActiveTab(id);
    const item = documents[id];
    const loadSequence = ++activeLoadSequence;
    contentRoot.innerHTML = '<div class="matador-doc-loading"><span class="matador-doc-spinner" aria-hidden="true"></span><strong>Loading ' +
      escapeHtml(item.title) + '…</strong><span>Loading the documentation content.</span></div>';
    toc.innerHTML = '<p class="matador-doc-muted">Building contents…</p>';
    try {
      const expectedUrl = new URL(item.url, window.location.origin);
      const response = await fetch(expectedUrl.href, { cache: "no-store", credentials: "same-origin", redirect: "error" });
      if (!response.ok) throw new Error("Could not load the document (HTTP " + response.status + ").");
      if (new URL(response.url).pathname !== expectedUrl.pathname) {
        throw new Error("The documentation request left the Matador document endpoint. Please reload this page.");
      }
      const contentType = response.headers.get("content-type") || "";
      if (/text\/html/i.test(contentType)) {
        throw new Error("The documentation endpoint returned a website page instead of a document.");
      }
      const source = await response.text();
      if (loadSequence !== activeLoadSequence) return;
      if (item.type === "code") {
        contentRoot.innerHTML = '<section class="doc-section doc-source" id="example"><h2>' +
          escapeHtml(item.title) + '</h2><p>Reference example. Set up a test server before registering commands.</p>' +
          '<div class="doc-code"><div class="doc-code-head"><span>' + escapeHtml(item.language) +
          '</span><button type="button" data-copy-code>Copy</button></div><pre><code>' +
          escapeHtml(source) + '</code></pre></div></section>';
      } else {
        contentRoot.innerHTML = renderMarkdown(source);
      }
      buildToc();
      applySearch();
      if (options.anchor) {
        const anchorId = decodeURIComponent(String(options.anchor).replace(/^#/, ""));
        scrollToHeading(anchorId, { historyMode: "none" });
      } else if (options.scrollToContent) {
        contentRoot.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start"
        });
      }
    } catch (error) {
      if (loadSequence !== activeLoadSequence) return;
      contentRoot.innerHTML = '<div class="doc-empty"><strong>Could not load the documentation.</strong><p>' +
        escapeHtml(error.message) + '</p><button type="button" data-retry-doc="' + escapeHtml(id) + '">Retry this section</button></div>';
      toc.replaceChildren();
    }
  }

  tabs.forEach(tab => tab.addEventListener("click", event => {
    if (tab.matches("a[href]")) event.preventDefault();
    loadDocument(tab.dataset.doc, { historyMode: "push", scrollToContent: true });
  }));
  window.addEventListener("popstate", () => {
    const requested = new URLSearchParams(window.location.search).get("doc") || "guide";
    loadDocument(requested, { historyMode: "none", anchor: window.location.hash.slice(1) });
  });
  search.addEventListener("input", applySearch);

  document.addEventListener("click", async event => {
    const retry = event.target.closest("[data-retry-doc]");
    if (retry) {
      loadDocument(retry.dataset.retryDoc, { historyMode: "none" });
      return;
    }
    const copy = event.target.closest("[data-copy-code]");
    if (copy) {
      const code = copy.closest(".doc-code")?.querySelector("code")?.textContent || "";
      try {
        await navigator.clipboard.writeText(code);
        copy.textContent = "Copied";
        setTimeout(() => { copy.textContent = "Copy"; }, 1500);
      } catch {
        copy.textContent = "Unavailable";
      }
      return;
    }
  });

  contentRoot.addEventListener("click", event => {
    const docLink = event.target.closest("[data-doc-target]");
    if (!docLink) return;
    event.preventDefault();
    loadDocument(docLink.dataset.docTarget, {
      historyMode: "push",
      anchor: docLink.dataset.docAnchor || new URL(docLink.href).hash.slice(1),
      scrollToContent: !docLink.dataset.docAnchor
    });
  });

  const requested = new URLSearchParams(window.location.search).get("doc") || "guide";
  syncDocumentUrl(documents[requested] ? requested : "guide", "replace", window.location.hash.slice(1));
  loadDocument(requested, { historyMode: "none", anchor: window.location.hash.slice(1) });
})();

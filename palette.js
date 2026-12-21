/* ToolPick — palette.js
   Ctrl+K (or Cmd+K on a Mac) opens a search over every tool, and it works from
   the keyboard alone: type, ArrowUp / ArrowDown to move, Enter to open, Escape
   to close. The list comes from window.TOOLPICK_TOOLS, which tools.js has already
   loaded on the page, so opening the palette makes no network request at all.

   The palette is built here rather than written into 100 pages: every page only
   needs the one script tag, which scripts/sync_catalogue.py adds. */
(function () {
  "use strict";

  var TOOLS = window.TOOLPICK_TOOLS;
  if (!TOOLS || !TOOLS.length) return;

  var CATS = {
    images: "Images",
    text: "Text",
    generators: "Generators",
    calculators: "Calculators",
    documents: "Documents",
    time: "Time"
  };
  var MAX_ROWS = 8;
  var IS_MAC = /Mac|iPod|iPhone|iPad/.test(navigator.platform || "");

  var root = null, input = null, list = null, count = null;
  var rows = [], active = -1, isOpen = false, lastFocus = null, built = false;

  var INDEX = TOOLS.map(function (tool) {
    var name = norm(tool.n);
    return {
      tool: tool,
      name: name,
      nameWords: name.split(" ").filter(Boolean),
      descWords: norm(tool.d).split(/[^a-z0-9]+/).filter(Boolean)
    };
  });

  function norm(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[\u2019']/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* Words, not raw substrings: "word" must not match "password", the same rule
     the site's own search box follows. Every word the visitor types has to match,
     so "word pdf" finds Word to PDF instead of everything with "word" in it, and
     a hit in the name always beats a hit in the description. */
  function rank(item, tokens, phrase) {
    var score = 0;
    for (var i = 0; i < tokens.length; i++) {
      var token = tokens[i];
      var best = 0;
      if (item.nameWords.some(function (w) { return w.indexOf(token) === 0; })) best = 6;
      else if (item.descWords.some(function (w) { return w.indexOf(token) === 0; })) best = 1;
      if (!best) return 0;
      score += best;
    }
    if (item.name.indexOf(phrase) === 0) score += 10;
    else if ((" " + item.name).indexOf(" " + phrase) > -1) score += 4;
    return score;
  }

  function search(value) {
    var phrase = norm(value);
    if (!phrase) {
      return INDEX.slice(0, MAX_ROWS).map(function (item) { return item.tool; });
    }
    var tokens = phrase.split(" ");
    var hits = [];
    for (var i = 0; i < INDEX.length; i++) {
      var score = rank(INDEX[i], tokens, phrase);
      if (score) hits.push({ score: score, tool: INDEX[i].tool });
    }
    hits.sort(function (a, b) {
      return b.score - a.score || a.tool.n.localeCompare(b.tool.n);
    });
    return hits.slice(0, MAX_ROWS).map(function (hit) { return hit.tool; });
  }

  function build() {
    root = document.createElement("div");
    root.className = "cmdk";
    root.hidden = true;
    root.innerHTML =
      '<div class="cmdk__backdrop" data-cmdk-close="1"></div>' +
      '<div class="cmdk__panel" role="dialog" aria-modal="true" aria-label="Search all tools">' +
        '<div class="cmdk__field">' +
          '<svg class="cmdk__icon" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false">' +
            '<circle cx="8" cy="8" r="5.2"/><path d="M11.9 11.9 15.6 15.6"/></svg>' +
          '<input class="cmdk__input" id="cmdk-input" type="text" role="combobox" aria-expanded="true" ' +
            'aria-controls="cmdk-list" aria-autocomplete="list" aria-describedby="cmdk-count" ' +
            'placeholder="Search every tool" autocomplete="off" spellcheck="false">' +
          '<kbd class="cmdk__esc" aria-hidden="true">Esc</kbd>' +
        '</div>' +
        '<ul class="cmdk__list" id="cmdk-list" role="listbox" aria-label="Matching tools"></ul>' +
        '<p class="cmdk__count" id="cmdk-count" role="status"></p>' +
      '</div>';
    document.body.appendChild(root);

    input = root.querySelector(".cmdk__input");
    list = root.querySelector(".cmdk__list");
    count = root.querySelector(".cmdk__count");

    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", onInputKey);
    root.addEventListener("click", function (event) {
      if (event.target.closest("[data-cmdk-close]")) { close(); return; }
      var option = event.target.closest("[data-cmdk-index]");
      if (option) go(Number(option.getAttribute("data-cmdk-index")));
    });
    built = true;
  }

  function render(value) {
    var found = search(value);
    rows = found;
    active = found.length ? 0 : -1;
    list.innerHTML = "";
    found.forEach(function (tool, i) {
      var li = document.createElement("li");
      li.className = "cmdk__row";
      li.id = "cmdk-option-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("data-cmdk-index", String(i));
      li.setAttribute("aria-selected", i === active ? "true" : "false");
      li.innerHTML = '<span class="cmdk__name"></span><span class="cmdk__cat"></span>';
      li.querySelector(".cmdk__name").textContent = tool.n;
      li.querySelector(".cmdk__cat").textContent = CATS[tool.c] || "";
      list.appendChild(li);
    });
    if (active > -1) {
      input.setAttribute("aria-activedescendant", "cmdk-option-0");
      li0().classList.add("is-active");
    } else {
      input.removeAttribute("aria-activedescendant");
    }
    count.textContent = !norm(value)
      ? TOOLS.length + " tools. Type to narrow them down."
      : found.length
        ? found.length + (found.length === 1 ? " tool matches." : " tools match.")
        : "No tool matches that.";
  }

  function li0() {
    return list.children[0];
  }

  function move(step) {
    if (!rows.length) return;
    active = (active + step + rows.length) % rows.length;
    for (var i = 0; i < list.children.length; i++) {
      var li = list.children[i];
      var on = i === active;
      li.classList.toggle("is-active", on);
      li.setAttribute("aria-selected", on ? "true" : "false");
    }
    input.setAttribute("aria-activedescendant", "cmdk-option-" + active);
    var li = list.children[active];
    if (li && li.scrollIntoView) li.scrollIntoView({ block: "nearest" });
  }

  function go(index) {
    var tool = rows[index];
    if (!tool) return;
    window.location.href = tool.u;
  }

  function open() {
    if (!built) build();
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add("cmdk-open");
    input.value = "";
    render("");
    input.focus();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    root.hidden = true;
    document.documentElement.classList.remove("cmdk-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onInputKey(event) {
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    else if (event.key === "Home") { event.preventDefault(); active = -1; move(1); }
    else if (event.key === "End") { event.preventDefault(); active = -1; move(-1); }
    else if (event.key === "Enter") { event.preventDefault(); go(active); }
    else if (event.key === "Tab") { event.preventDefault(); }
  }

  function onKey(event) {
    var key = (event.key || "").toLowerCase();
    if ((event.ctrlKey || event.metaKey) && !event.altKey && key === "k") {
      event.preventDefault();
      if (isOpen) close(); else open();
      return;
    }
    if (isOpen && event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }

  /* a quiet hint next to the search box, so the shortcut can be found */
  function addHint() {
    var slash = document.querySelector(".search-kbd");
    if (!slash || !slash.parentNode) return;
    if (slash.parentNode.querySelector(".search-kbd--mod")) return;
    var hint = document.createElement("kbd");
    hint.className = "search-kbd search-kbd--mod";
    hint.setAttribute("aria-hidden", "true");
    hint.textContent = IS_MAC ? "\u2318K" : "Ctrl K";
    slash.parentNode.insertBefore(hint, slash.nextSibling);
  }

  document.addEventListener("keydown", onKey, true);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addHint);
  } else {
    addHint();
  }
})();

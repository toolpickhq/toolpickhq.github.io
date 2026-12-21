/* ToolPick — link-state.js
   Lets a tool put its inputs in the URL, so a finished calculation can be sent to
   someone else as a link that opens the tool already filled in.

   Nothing leaves the page: the state lives in the fragment (after the #), which a
   browser never sends to a server, so there is no shortener, no ID and no backend
   behind a shared link. A tool opts in with one call:

     ToolPickLink.mount({
       fields: {
         amount: { id: 'tp-vat-amount', kind: 'number', min: 0, max: 1000000000 },
         mode:   { id: 'tp-vat-mode',   kind: 'select', values: ['add', 'remove'] }
       },
       order: ['mode', 'amount'],
       anchor: '#tp-vat-result'
     });

   Anything it cannot read — a truncated link, a hand-edited value, a field that
   no longer exists — is dropped and the tool keeps its normal state. The whole
   thing is wrapped so a bad link can never throw in the console. */
(function () {
  "use strict";

  var MAX_HASH = 600;          // longer than this and the link stops being safe to paste
  var DEBOUNCE = 250;

  function safe(fn) {
    try { return fn(); } catch (error) { return undefined; }
  }

  function clean(value) {
    return String(value == null ? "" : value).trim();
  }

  function parseHash() {
    var raw = location.hash.replace(/^#/, "");
    if (!raw || raw.length > MAX_HASH) return null;
    var params;
    try { params = new URLSearchParams(raw); } catch (error) { return null; }
    var out = {};
    params.forEach(function (value, key) { out[key] = value; });
    return out;
  }

  function readField(el, spec) {
    if (!el) return null;
    if (spec.kind === "text") {
      var raw = clean(el.value);
      if (!raw || raw.length > (spec.maxLength || 40)) return null;
      if (spec.pattern && !new RegExp(spec.pattern).test(raw)) return null;
      return raw;
    }
    if (spec.kind === "select") {
      var current = clean(el.value);
      if (spec.pairs) {
        for (var i = 0; i < spec.pairs.length; i++) {
          if (spec.pairs[i][1] === current) return spec.pairs[i][0];
        }
        return null;
      }
      return spec.values && spec.values.indexOf(current) === -1 ? null : current;
    }
    var text = clean(el.value);
    if (!text) return null;
    var num = Number(text.replace(",", "."));
    if (!isFinite(num)) return null;
    if (spec.min != null && num < spec.min) return null;
    if (spec.max != null && num > spec.max) return null;
    return String(Number(num.toFixed(spec.decimals == null ? 6 : spec.decimals)));
  }

  function writeField(el, spec, value) {
    if (!el) return false;
    if (spec.kind === "text") {
      var text = clean(value);
      if (!text || text.length > (spec.maxLength || 40)) return false;
      if (spec.pattern && !new RegExp(spec.pattern).test(text)) return false;
      el.value = text;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    if (spec.kind === "select") {
      var target = null;
      if (spec.pairs) {
        for (var i = 0; i < spec.pairs.length; i++) {
          if (spec.pairs[i][0] === value) { target = spec.pairs[i][1]; break; }
        }
      } else if (spec.values && spec.values.indexOf(value) > -1) {
        target = value;
      }
      if (target === null) return false;
      el.value = target;
    } else {
      var num = Number(value);
      if (!isFinite(num)) return false;
      if (spec.min != null && num < spec.min) return false;
      if (spec.max != null && num > spec.max) return false;
      el.value = String(num);
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function mount(config) {
    if (!config || !config.fields) return;
    var keys = (config.order || Object.keys(config.fields)).filter(function (key) {
      return config.fields[key];
    });
    var els = {};
    var touched = false;
    var applying = false;
    var timer = null;

    keys.forEach(function (key) {
      var spec = config.fields[key];
      els[key] = document.getElementById(spec.id);
    });

    function build() {
      var params = new URLSearchParams();
      keys.forEach(function (key) {
        var spec = config.fields[key];
        var value = readField(els[key], spec);
        if (value !== null && value !== "") params.set(key, value);
      });
      var query = params.toString();
      return location.origin + location.pathname + location.search + (query ? "#" + query : "");
    }

    function syncUrl() {
      var next = build();
      var target = next.indexOf("#") === -1 ? next : next;
      safe(function () { history.replaceState(null, "", target); });
    }

    function applyFromHash() {
      var params = safe(parseHash);
      if (!params) return false;
      var applied = false;
      applying = true;
      keys.forEach(function (key) {
        var spec = config.fields[key];
        if (!Object.prototype.hasOwnProperty.call(params, key)) return;
        if (safe(function () { return writeField(els[key], spec, clean(params[key])); })) applied = true;
      });
      applying = false;
      return applied;
    }

    function onChange() {
      if (applying) return;
      touched = true;
      clearTimeout(timer);
      timer = setTimeout(syncUrl, DEBOUNCE);
    }

    keys.forEach(function (key) {
      var el = els[key];
      if (!el) return;
      el.addEventListener("input", onChange);
      el.addEventListener("change", onChange);
    });

    // a pasted link, or back / forward, re-fills the tool
    window.addEventListener("hashchange", function () {
      applyFromHash();
    });

    // the copy button
    function commonAncestor(nodes) {
      var el = nodes[0];
      while (el && el.parentNode && el !== document.body) {
        var holds = nodes.every(function (node) { return el.contains(node); });
        if (holds) return el;
        el = el.parentNode;
      }
      return null;
    }

    var present = keys.map(function (key) { return els[key]; }).filter(Boolean);
    var anchor = config.anchor ? document.querySelector(config.anchor) : null;
    if (!anchor) anchor = document.querySelector('.tp') || document.querySelector('.tp-panel');
    if (!anchor && present.length) anchor = commonAncestor(present);
    if (anchor && anchor.parentNode) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "tp-share";
      button.textContent = "Copy link to this result";
      var note = document.createElement("span");
      note.className = "tp-share__note";
      note.setAttribute("role", "status");
      var wrap = document.createElement("p");
      wrap.className = "tp-share__row";
      wrap.appendChild(button);
      wrap.appendChild(note);
      anchor.parentNode.insertBefore(wrap, anchor.nextSibling);

      button.addEventListener("click", function () {
        var url = build();
        var done = function (ok) {
          note.textContent = ok ? "Link copied. It opens this tool with these values." : url;
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
        } else {
          done(false);
        }
      });
    }

    applyFromHash();
  }

  window.ToolPickLink = { mount: mount };
})();

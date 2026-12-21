/* ToolPick — service worker registration.
   Loaded by every page. Small, and safe to run anywhere: if service workers are
   unavailable or the page is served over plain HTTP, it does nothing. */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;

  // A controller change means a new service worker took over. Reload once so the
  // page in front of the visitor is the new build, then clear the guard so the
  // next update can reload again.
  var RELOAD_KEY = 'tp-sw-reloading';
  // On the very first visit there is no controller yet. The first worker taking
  // over must not reload the page: nothing is stale, and a surprise reload on a
  // first visit reads as a bug. Only a page that was already controlled reloads.
  var hadController = !!navigator.serviceWorker.controller;
  window.setTimeout(function () {
    try { window.sessionStorage.removeItem(RELOAD_KEY); } catch (e) {}
  }, 10000);

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController) return;
    var already;
    try { already = window.sessionStorage.getItem(RELOAD_KEY); } catch (e) { already = null; }
    if (already) return;
    try { window.sessionStorage.setItem(RELOAD_KEY, '1'); } catch (e) {}
    window.location.reload();
  });


  /* A tool that needs a vendored library (the PDF and Word converters) cannot run
     until that library has been fetched once. Offline, its script tag fails; say
     so in plain words instead of leaving a dead button on the page. */
  var VENDOR_GLOBALS = {
    'vendor/jspdf.umd.min.js': 'jspdf',
    'vendor/html2canvas.min.js': 'html2canvas',
    'vendor/pdf-lib.min.js': 'PDFLib',
    'vendor/jszip.min.js': 'JSZip',
    'vendor/mammoth.browser.min.js': 'mammoth'
  };

  function offlineNote() {
    if (document.getElementById('tp-offline-note')) return;
    var main = document.getElementById('main') || document.body;
    var note = document.createElement('p');
    note.id = 'tp-offline-note';
    note.setAttribute('role', 'status');
    note.textContent = 'This tool needs one visit with a connection before it works offline. Everything else on the site works without one.';
    note.style.cssText = 'margin:1rem 0;padding:.7rem .9rem;border:1px solid #fde68a;background:#fffbeb;color:#7a4b00;border-radius:8px;font-size:.92rem;line-height:1.5';
    var host = main.querySelector('.container') || main;
    host.insertBefore(note, host.firstChild);
  }

  function checkVendor() {
    var tags = document.querySelectorAll('script[src^="vendor/"]');
    for (var i = 0; i < tags.length; i++) {
      var name = VENDOR_GLOBALS[tags[i].getAttribute('src')];
      if (name && typeof window[name] === 'undefined') { offlineNote(); return; }
    }
  }

  window.addEventListener('load', function () {
    checkVendor();
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(function (reg) {
      // Look for a new build when the visitor comes back to the tab, at most once
      // a minute, so a long-lived installed app does not sit on an old version.
      var last = 0;
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState !== 'visible') return;
        var now = Date.now();
        if (now - last < 60000) return;
        last = now;
        reg.update().catch(function () {});
      });
    }).catch(function () {
      /* No service worker is not an error: the site works without one. */
    });
  });
})();

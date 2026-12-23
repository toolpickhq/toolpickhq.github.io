/* ToolPick service worker.

   BUILD and PAGES are stamped by scripts/sync_catalogue.py on every push, so the
   cache name changes whenever the site changes. Editing this file by hand is
   fine; the two stamped lines are rewritten automatically.

   Caching rules:
   - the shell (home, about, site.css, tools.js, manifest, icons) is precached on
     install, so the app opens offline after the first visit;
   - every tool page is fetched in the background after install, so the whole
     catalogue works offline without a 2.5 MB wait during install;
   - pages are network-first, so an online visitor always gets the current build
     and a stale cache cannot win;
   - vendor/ libraries are cached the first time a tool loads them. A tool that
     needs one has to be opened once online before it works offline. */

const BUILD = 'b0bf2ee8c523';
const PAGES = ["/acronym-generator.html", "/age-calculator.html", "/anagram-finder.html", "/arabic-ocr.html", "/arabic-pdf-to-text.html", "/barcode-generator.html", "/base64-encoder.html", "/base64-to-image.html", "/bmi-calculator.html", "/body-fat-calculator.html", "/calorie-calculator.html", "/case-converter.html", "/celsius-to-fahrenheit.html", "/cm-to-inches.html", "/coin-flip.html", "/compound-interest-calculator.html", "/compress-pdf.html", "/countdown-timer.html", "/countdown-to-date.html", "/currency-converter.html", "/cursive-text-generator.html", "/cv-builder.html", "/data-storage-converter.html", "/date-calculator.html", "/dice-roller.html", "/discount-calculator.html", "/download-time-calculator.html", "/due-date-calculator.html", "/electricity-cost-calculator.html", "/energy-converter.html", "/favicon-generator.html", "/final-grade-calculator.html", "/find-and-replace.html", "/fuel-consumption-converter.html", "/fuel-cost-calculator.html", "/gpa-calculator.html", "/heart-rate-zones-calculator.html", "/hours-calculator.html", "/image-color-picker.html", "/image-compressor.html", "/image-cropper.html", "/image-format-converter.html", "/image-resizer.html", "/image-rotator.html", "/image-splitter.html", "/image-to-base64.html", "/image-watermark.html", "/invoice-generator.html", "/jpg-to-pdf.html", "/kg-to-lbs.html", "/liters-to-gallons.html", "/loan-calculator.html", "/lorem-ipsum-generator.html", "/meme-generator.html", "/merge-pdf.html", "/miles-to-km.html", "/morse-code-translator.html", "/mortgage-calculator.html", "/numbers-to-words.html", "/pace-calculator.html", "/paint-calculator.html", "/palindrome-checker.html", "/passphrase-generator.html", "/password-generator.html", "/password-strength-checker.html", "/pdf-to-jpg.html", "/percentage-calculator.html", "/pet-age-calculator.html", "/pressure-converter.html", "/price-per-unit-calculator.html", "/qr-code-generator.html", "/random-number-generator.html", "/random-team-picker.html", "/readability-checker.html", "/recipe-scaler.html", "/remove-duplicate-lines.html", "/remove-line-breaks.html", "/reverse-text.html", "/roman-numerals-converter.html", "/salary-converter.html", "/scientific-calculator.html", "/slug-generator.html", "/social-media-character-counter.html", "/sort-lines.html", "/speed-converter.html", "/spin-the-wheel.html", "/split-the-bill.html", "/square-feet-to-square-meters.html", "/stopwatch.html", "/text-compare.html", "/text-to-list.html", "/tile-calculator.html", "/time-zone-converter.html", "/tip-calculator.html", "/typing-test.html", "/unit-converter.html", "/vat-calculator.html", "/webp-to-png.html", "/whitespace-cleaner.html", "/word-counter.html", "/word-frequency-counter.html", "/word-to-pdf.html", "/words-to-number.html", "/world-clock.html"];

const SHELL_CACHE = 'toolpick-shell-' + BUILD;
const CONTENT_CACHE = 'toolpick-content-v1';
const KEEP = [SHELL_CACHE, CONTENT_CACHE];

const SHELL = [
  '/',
  '/index.html',
  '/about.html',
  '/site.css',
  '/tools.js',
  '/pwa.js',
  '/palette.js',
  '/search.js',
  '/vendor/fuse.min.mjs',
  '/link-state.js',
  '/rates.js',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png'
];

const OFFLINE_HTML = '<!doctype html><html lang="en"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>Offline — ToolPick</title><style>'
  + 'body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;'
  + 'color:#11151c;background:#fff;padding:2rem;text-align:center}'
  + 'h1{font-size:1.5rem;margin:0 0 .6rem}p{margin:0;color:#465062;max-width:32rem}'
  + 'a{color:#1a4ed8}'
  + '</style></head><body><main><h1>You are offline</h1>'
  + '<p>This page was not saved for offline use yet. Open it once while you are online and it will work without a connection.</p>'
  + '<p><a href="/">Go to the home page</a></p></main></body></html>';

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const names = await caches.keys();
    await Promise.all(names.map(function (name) {
      if (KEEP.indexOf(name) === -1) return caches.delete(name);
      return null;
    }));
    await self.clients.claim();
    warmPages();
  })());
});

/* Fill the content cache with the tool pages, one at a time, so install stays
   quick and the catalogue is still offline-ready a moment later. */
async function warmPages() {
  // Do not spend someone's mobile data on a background download: on Save-Data or a
  // very slow connection the pages are cached as they are visited instead.
  const conn = self.navigator && self.navigator.connection;
  if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
  const cache = await caches.open(CONTENT_CACHE);
  for (const page of PAGES) {
    try {
      const hit = await cache.match(page);
      if (hit) continue;
      const res = await fetch(page, { cache: 'no-cache' });
      if (res && res.ok) await cache.put(page, res.clone());
    } catch (e) {
      /* Offline right now, or one page failed: leave it for the next visit. */
    }
  }
}

function isPage(url) {
  return url.pathname === '/' || url.pathname.endsWith('.html');
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;   // never touch another origin

  if (request.mode === 'navigate' || isPage(url)) {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});

async function networkFirst(request) {
  const cache = await caches.open(CONTENT_CACHE);
  try {
    // no-cache: revalidate with the server, so an online visitor never gets a page
    // out of the browser's own HTTP cache after a deploy.
    const res = await fetch(request, { cache: 'no-cache' });
    if (res && res.ok) {
      cache.put(request, res.clone());
      return res;
    }
    const hit = await cache.match(request) || await caches.match(request, { ignoreSearch: true });
    return hit || res;
  } catch (e) {
    const hit = await cache.match(request)
      || await caches.match(request, { ignoreSearch: true })
      || await caches.match('/index.html');
    if (hit) return hit;
    return new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function cacheFirst(request) {
  const hit = await caches.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res && res.ok) {
    const cache = await caches.open(CONTENT_CACHE);
    cache.put(request, res.clone());
  }
  return res;
}

/* A page can ask the worker which build it is running, which the tests use. */
self.addEventListener('message', function (event) {
  if (event.data === 'tp-build' && event.source) {
    event.source.postMessage({ type: 'tp-build', build: BUILD });
  }
});

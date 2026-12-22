# Adding a tool to ToolPick

You are a coding agent that has been asked to add a tool to this site. This file
tells you what to write, what not to touch, and how to check your work. Read it
before you open an editor.

## What this repo is

A plain static site served by GitHub Pages from `main`, root folder. One `.html`
file per tool, sitting next to `index.html` and `about.html`.

- One shared stylesheet, `site.css`. Every page links it and adds its own rules in
  an inline `<style>`.
- No framework, no build step, no bundler. What you commit is what the browser runs.
- No CDN and no external runtime request of any kind: no web fonts, no analytics,
  no images from another host. Fonts, icons and libraries are either inline or in
  `vendor/` with their licence file next to them.
- Everything runs in the browser. Files a visitor picks never leave the page, so
  there is no file-size cap and no upload endpoint.
- `vendor/` holds pinned copies of the few libraries we use (jsPDF, pdf-lib,
  pdf.js, JSZip, mammoth, html2canvas, an Arabic Noto subset). Each has its
  licence beside it. Load them from `vendor/`, never from a CDN.
- PDF pages do their heavy work in a worker (`merge-pdf.worker.js`,
  `compress-pdf.worker.js`). Follow that pattern if your tool is slow.

Current shape: about 100 tool pages, one `site.css`, one `tools.js` search index,
one `sitemap.xml`.

## Add a page

Start from a real page rather than a blank file:

```bash
cp recipe-scaler.html my-tool.html     # a form tool with a text output
# or
cp cm-to-inches.html my-tool.html      # the smallest converter page
```

Then replace every piece of text, and keep the structure in this order:

1. `<head>`: charset, viewport, title, meta description, two `theme-color` tags,
   the inline SVG favicon (copy it verbatim), `<link rel="stylesheet" href="site.css">`,
   `<link rel="canonical">` pointing at the page's own URL, and the four `og:` tags.
2. `<body class="page-tool" id="top">`, then the skip link.
3. `<header class="site-header">` with the brand, the search form and the nav.
   Copy it exactly. Do not touch the `placeholder` number.
4. `<main id="main">`: `.page-head` with the breadcrumb, the `<h1>` and the lede.
5. The privacy badge, then your tool block with `id="tp-<slug>"`.
6. The sections: How to use (`id="how-to-use"`), When to use it if it helps
   (`id="when-to-use"`), Key features and privacy (`id="features"`), FAQ
   (`id="faq"`), Related tools (`id="related"`).
7. The footer, then `<script src="tools.js" defer></script>`.

### Head tags, in the order the pages use

```html
<title>Recipe Scaler — resize any recipe for more or fewer people | ToolPick</title>
<meta name="description" content="Scale a recipe up or down to the number of servings you need. Handles whole numbers, decimals and fractions like 1/2 and 1 1/2, and keeps the amounts readable.">
<link rel="canonical" href="https://toolpickhq.github.io/recipe-scaler.html">
<meta property="og:title" content="...same as the title...">
<meta property="og:description" content="...same as the description...">
<meta property="og:type" content="website">
<meta property="og:url" content="https://toolpickhq.github.io/recipe-scaler.html">
<meta property="og:site_name" content="ToolPick">
```

The title above is 69 characters and the description is 159, which is where two of
the older pages sit. Aim shorter: title 50 to 60 characters including the
` | ToolPick` suffix, description 140 to 155. Both name the tool and what it does,
with no keyword stuffing.

### Structured data

Two JSON-LD blocks at the end of the page, before `tools.js`:

- `WebApplication` with `name`, `url`, `description`, `applicationCategory`,
  `operatingSystem`, `browserRequirements`, `isAccessibleForFree: true`, and the
  free `Offer`. Copy the shape from `recipe-scaler.html` and change the values.
- `FAQPage` whose questions and answers are exactly the ones visible in the FAQ
  section. If you edit one, edit the other.

### The tool block

Keep the tool's own CSS scoped to `#tp-<slug>` inside `<style>`, and its
JavaScript in a plain `<script>` at the end of the body. Wrap the script in the
same guard the other pages use, so a re-run does not attach twice:

```js
(function () {
  var root = document.getElementById('tp-my-tool');
  if (!root || root.getAttribute('data-tp-ready')) return;
  root.setAttribute('data-tp-ready', '1');
  // ...
})();
```

Every tool needs a sample or reset control inside it (`Load sample`, `Reset`,
or prefilled values that make sense) and a one-click way to take the result away
(`Copy`, or a download for files).

### Related tools

Three or four links to pages that genuinely help the same person, in the same
markup as the other pages:

```html
<nav class="related" aria-label="Related tools">
  <a href="price-per-unit-calculator.html">Price Per Unit Calculator</a>
  ...
</nav>
```

## Do not touch the registry

Do not edit `tools.js`, the card grid in `index.html`, `sitemap.xml`, the
`section-meta` count, any page's search `placeholder`, or the "Today the site
holds N tools" sentence.

`.github/workflows/catalogue-sync.yml` runs `scripts/sync_catalogue.py` on every
push to `main` and rebuilds all of those from the `.html` files at the repo root.
It adds a card, a search entry and a sitemap URL for any page that has none, fixes
every stated count, and drops entries for pages that no longer exist. Hand edits
are overwritten by the next push, and a hand edit that disagrees with the tree is
how this site ended up with five different counts in one night.

If the Action fails, run the script yourself and commit the result:

```bash
python3 scripts/sync_catalogue.py     # writes the registry, prints what it changed
git add -A && git commit -m "Sync catalogue" && git push
```

The script is idempotent: a second run with nothing new prints zeros.

## The app shell

The site installs as an app and works offline. Six files do that:

- `manifest.webmanifest` plus `icon-192.png`, `icon-512.png` and
  `icon-maskable-512.png`, all generated from the logo mark in the header;
- `pwa.js`, the registration script;
- `sw.js`, the service worker.

Every page carries three lines the sync script adds for you: the manifest link, the
apple touch icon, and `<script src="pwa.js" defer></script>`. Do not add them by
hand; a page added tomorrow gets them from the first push. A page without them
still works, it just does not install or run offline.

`sw.js` is generated. `const BUILD` and `const PAGES` are stamped from the tree on
every push, so never edit those two lines. The rest of the file is normal code. The
build id changes whenever any page, `site.css`, `tools.js`, `pwa.js`, the manifest
or an icon changes, which is what stops a visitor sitting on an old cache.

What is cached, and what it costs: the shell (home, about, stylesheet, search
index, icons, about 340 KB) is precached on install; the tool pages (about 2.5 MB)
are fetched in the background straight after, skipped on Save-Data or a 2G
connection; `vendor/` libraries (up to 3.6 MB) are cached the first time a tool
loads one. That last point is the one to remember: a PDF or Word tool needs one
visit with a connection before it works offline, and `pwa.js` says so on the page
when the library is missing. If you add a library to `vendor/`, add its global to
`VENDOR_GLOBALS` in `pwa.js` so that notice keeps working.

## Naming

- Slug: lowercase words joined with hyphens, e.g. `price-per-unit-calculator.html`,
  `recipe-scaler.html`. One `.html` file at the repo root, nothing in a subfolder.
- No spaces, no capitals, no dates, no version numbers.
- Never a name containing `(2)`, `(3)` and so on. Those are browser download
  duplicates, they are not pages, and the site had 40 of them removed once.
- The `<h1>`, the `<title>` and the tool name in the search index should match
  each other closely, so search and the card read the same.

## Test before you publish

A page that returns 200 is not a working tool. Do all of this:

1. Open the page in a real browser, on the deployed URL, with a cache-busting
   query string (`?cb=123`). GitHub Pages takes one to two minutes to publish and
   the CDN caches for ten minutes.
2. Type real input and press the tool's main button. Read the result off the page,
   not from the code.
3. Work the answer out independently and compare. If your tool says 26.2 miles is
   42.164813 km, check that yourself before you believe it.
4. Try a wrong input: text in a number field, a negative amount, an empty field,
   a huge file. The page must refuse it clearly, not print nonsense.
5. Money and number fields parse the whole value. `12,50` is ambiguous and must be
   an error, never a silent conversion to 1250 or 12.5. A field with an error
   blocks the output, the copy and the download.
6. Check 390px and 1440px wide. No horizontal scrollbar at either.
7. DevTools console: zero errors. Network panel: every request is same-origin,
   apart from `data:` and `blob:` URLs the page makes itself.
8. Load under two seconds on the live URL.

If any of that fails, fix it or leave the page out. Never publish a tool that
does not do its job.

## Accessibility the site already follows

- One `<h1>` per page, `<h2>` for sections, no skipped levels.
- Every input has a `<label for="...">`. Placeholders are not labels.
- Buttons are `<button type="button">` with text inside. No clickable divs.
- Decorative SVG carries `aria-hidden="true" focusable="false"`. Real images need
  a real `alt`.
- Live results go in `role="status"` with `aria-live="polite"`.
- Tap targets are at least 44px. `site.css` provides the focus outline; do not
  remove it.
- Tables have `<th scope="col">`, and the page reads in a sensible order with CSS
  off.

## House style

- Sentence case for headings, plain words, no marketing. "Shrink a JPG in your
  browser", not "Optimise your assets with our powerful engine".
- No exclamation marks, no "revolutionary", no "seamless".
- The privacy badge above the tool is fixed text:
  `100% Client-Side & Private — Your files/data never leave your browser.`
- Under the tool, 350 to 500 words: How to use (three numbered steps), Key
  features and privacy (bullets), FAQ (three or more real questions, in
  `<details><summary>`).
- Facts that carry weight need a source with a date: medical ranges, financial
  rules, tax rates, legal limits. Name the body and the year, in the page text.
- Say what the tool does not do. Honest limits read better than promises.

## Shareable results

- A tool can put its inputs in the URL fragment, so a finished result can be sent
  to someone as a link that opens the tool already filled in. `link-state.js`
  does the work; a tool opts in with one `ToolPickLink.mount({...})` call at the
  end of its page.
- The state lives only in the fragment (`#amount=250&rate=14`). A browser never
  sends a fragment to a server, so there is no shortener, no id, no backend and
  nothing stored: the link is the whole state.
- Share values a person deliberately chose: amounts, rates, dates, unit and
  currency codes. Never file contents, uploaded bytes, pasted text, names or
  anything else personal. If a tool cannot describe its state in a few short
  keys, it does not get a share link.
- Keys are short and readable (`amount`, `rate`, `mode`), values are plain
  (`add`, `14`, `USD`), and a link stays well under 100 characters so it survives
  being pasted into WhatsApp.
- Every value is checked against the tool's own limits on the way in. A
  truncated, hand-edited or hostile link drops the bad fields, leaves the tool in
  its normal state and never throws. Try a garbage hash on the page before
  shipping it.
- Typing keeps the address bar in step through `history.replaceState`, so there
  are no stray history entries, and the copy button hands over the same URL.
- `scripts/sync_catalogue.py` adds the script to any page that calls
  `ToolPickLink.mount(`, so new tools need nothing else.

### Tools that do not get a share link

Recorded here so nobody adds one later thinking it was forgotten. The reason is
the same every time: the link would carry something that is not ours to move.

- `invoice-generator` — a client name and an amount in a URL that gets pasted
  into WhatsApp is a leak, and it is the client's data, not ours.
- Health tools: `bmi-calculator`, `body-fat-calculator`, `calorie-calculator`,
  `heart-rate-zones-calculator`, `due-date-calculator`. A personal health figure
  in a link someone forwards is not a share, it is a disclosure.
- `age-calculator` and anything else that would put a date of birth in a URL.
- `password-generator`, `passphrase-generator`, `password-strength-checker` — a
  generated password must never be written anywhere, least of all a URL.
- `qr-code-generator`, `barcode-generator`, `meme-generator`, `image-*`,
  `*-to-pdf`, `merge-pdf`, `compress-pdf` — file contents and uploads stay out.
- Text tools (`word-counter`, `case-converter`, `find-and-replace`, …) — the text
  someone pastes is theirs, and it does not go in a link.
- `hours-calculator` — its rows are built at runtime and have no stable ids;
  giving it a link would mean rewriting the tool, not adding a mount call.
- `unit-converter` and `time-zone-converter` — their unit and city lists are
  built at runtime, so a link would have to encode a category and two dynamic
  lists. Revisit only with a deliberate rewrite.

## Reference rates

- `rates.js` holds the dated table the currency converter reads. It is written by
  `scripts/fetch_rates.py` from the European Central Bank's daily feed, and the
  workflow refreshes it on every push and once a day at 05:20 UTC.
- Never edit `rates.js` by hand: the next run overwrites it.
- The page must always print the date of the table it is using, and must say the
  numbers are reference rates rather than the rate a bank gives you.
- Never fetch a rate from the visitor's browser. The table ships with the site,
  which is also what keeps the tool working offline.
- The Central Bank of Egypt is deliberately not a source: its site permits
  personal use and links, not republication, and it blocks automated requests.
  Currencies it or the ECB do not publish are covered by the visitor's own rate.

## Keyboard

- `/` focuses the header search box, which filters the grid on the home page and
  offers a dropdown everywhere else. `tools.js` owns it.
- `Ctrl+K` (`Cmd+K` on a Mac) opens the command palette: a search over every tool
  by name and description that runs from the keyboard alone. Type, `ArrowUp` /
  `ArrowDown` to move, `Enter` to open, `Escape` to close. `palette.js` owns it.
- The palette reads `window.TOOLPICK_TOOLS`, which `tools.js` publishes, so it
  never fetches anything: no request, no search service, no index download.
- Matching is by whole words, never raw substrings: "word" must not match
  "password", and "word pdf" must find Word to PDF. A hit in the tool name always
  ranks above a hit in its description.
- The palette is one script tag on every page, added by
  `scripts/sync_catalogue.py`. Never hand-add it to a page.
- A new keyboard shortcut has to be listed here and must not take a key the
  browser or the header search already uses.

## Search

The header box is the whole site's search: it filters the grid on the home page
and offers a dropdown of five links everywhere else. It is answered in two
stages.

- `tools.js` does the word search. Every word typed has to match the start of a
  word in a tool's name, its keywords or its description, and a name hit ranks
  above a description hit. "word" never matches "password".
- `search.js` answers what the word search cannot: a misspelt word (`resiz`,
  `convrt`) and a word in Arabic (`ضغط`, `حاسبة`). It builds two Fuse.js indexes
  over the catalogue, one for each tool's name and one for its description, from
  `window.TOOLPICK_TOOLS`, and tops the word matches up to five. A tool has to be
  close to every word typed, so `convrt csv` finds the one tool that is about
  both. The tool names are English, so Arabic words are mapped to the English
  words the catalogue uses; that list is `ARABIC_WORDS` in `search.js`, and a new
  tool that someone would search for in Arabic needs its word added there.
- Nothing is fetched for the index: it comes from `tools.js`, so it cannot drift,
  and `vendor/fuse.min.mjs` is served from this site like every other library.
- `tools.js` imports `search.js` itself (a dynamic `import()`), so no page
  carries a second script tag and a page added tomorrow gets fuzzy search for
  free. Until the module lands, the word search answers.
- No matches says so: one line in the dropdown (`.search-empty`), and the home
  page's own no-results block.

## Link previews

Every page carries a 1200x630 Open Graph card at `og/<slug>.png`, with the
`og:image` and `twitter:*` tags pointing at it, so a link shared on WhatsApp,
Telegram or Facebook shows the tool name instead of a blank box.

- `scripts/gen_og.py` draws them (Pillow, system fonts) and writes the tags. It
  skips cards whose page title or description has not changed.
- The Action runs it on every push, so a new page gets a card without anyone
  doing anything. Never hand-draw a card, and never hand-edit `og/cards.json`.
- Nothing external is involved: the images are committed here and served from
  this site.

## After you push

1. Open the Actions tab and look at the "Sync tool catalogue" run for your commit.
   Green means the registry was rebuilt. A bot commit named
   "Sync tool catalogue counts and registry [skip ci]" is expected when the tree
   and the registry disagreed.
2. Check the live site: the new card on the home page, the tool in the search
   dropdown, its URL in `sitemap.xml`, and the count on the home page and on
   `about.html` including your page.
3. Check your page again at 390px on the live URL. Deployment can finish after the
   registry commit.

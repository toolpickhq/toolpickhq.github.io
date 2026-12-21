# ToolPick

A set of small browser tools: compress and convert images, read text out of a
photo or a PDF, make QR codes, count words, convert units, split a bill. Every
tool is one page, and every tool runs entirely in the browser.

Nothing is uploaded. There is no account, no analytics, no cookie, no ad and no
third-party request: the site is static HTML, CSS and JavaScript served from
GitHub Pages. Files a visitor opens are read on their own device.

## Run it locally

```sh
git clone https://github.com/toolpickhq/toolpickhq.github.io.git
cd toolpickhq.github.io
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. A plain static server is enough; there is no
build step and no dependency to install.

## How the repository is laid out

- `*.html` at the root, one file per tool. Each page carries its own styles for
  the tool itself; the shared look comes from `site.css`.
- `tools.js` is the catalogue the search box and the `Ctrl+K` palette read.
- `scripts/sync_catalogue.py` keeps `tools.js`, the home grid, `sitemap.xml`, the
  counts in the prose and the service-worker build stamp in step with the pages
  that exist. It runs on every push; do not edit those files by hand.
- `scripts/gen_og.py` draws the 1200x630 link-preview card for each page.
- `scripts/fetch_rates.py` writes `rates.js`, the dated reference table the
  currency converter reads.
- `vendor/` holds the third-party libraries the tools need (pdf.js, Tesseract,
  jsPDF, JSZip, PDF-lib), with their licences next to them.
- `AGENTS.md` documents the house rules: how a tool page is written, what may go
  in a share link, and what must never be claimed.

## Licence

MIT. See [LICENSE](LICENSE). The libraries in `vendor/` keep their own licences.

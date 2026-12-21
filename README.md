# ToolPick

A set of small browser tools: compress and convert images, read text out of a
photo or a PDF, make QR codes, count words, convert units, split a bill. Every
tool is one page, and every tool runs entirely in the browser.

Nothing is uploaded. There is no account, no analytics, no cookie, no ad and no
third-party request: the site is static HTML, CSS and JavaScript served from
GitHub Pages. Files a visitor opens are read on their own device.

## Arabic OCR

Arabic OCR is the one tool here that does what most free OCR sites do not:

- Arabic is the default language, not an extra you have to find in a list.
- The text comes out in logical order, so it pastes into an Arabic document or
  a chat the right way round, with the letters still joined.
- It takes a screenshot, a photo, or a PDF of up to 30 pages, and reads the
  pages one after another in the same box.
- Nothing is uploaded. The recogniser and the Arabic language data are served
  from this site and run in the page, so it also works with the connection off
  after the first read.

The engine is Tesseract, which is trained on printed text: handwriting and
Arabic-Indic digits are not reliable, and the page says so rather than promising
otherwise. A PDF that already carries a real text layer is better handled by
`arabic-pdf-to-text.html`, which copies that text instead of reading a picture
of it.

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

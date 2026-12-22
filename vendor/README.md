# Vendored libraries

These files are copies of published releases, served from this site. Nothing is
loaded from a CDN or any other host at runtime, so the pages still make no
external requests.

| File | Version | Licence | Source |
| --- | --- | --- | --- |
| `pdf-lib.min.js` | pdf-lib 1.17.1 | MIT (`pdf-lib.LICENSE.md`) | https://www.npmjs.com/package/pdf-lib/v/1.17.1 |
| `pdfjs/pdf.min.js`, `pdfjs/pdf.worker.min.js`, `pdfjs/standard_fonts/` | pdf.js (pdfjs-dist) 3.11.174 | Apache-2.0 (`pdfjs/LICENSE`) | https://www.npmjs.com/package/pdfjs-dist/v/3.11.174 |
| `mammoth.browser.min.js` | mammoth 1.8.0 | BSD-2-Clause (`mammoth.LICENSE`) | https://www.npmjs.com/package/mammoth/v/1.8.0 |
| `html2canvas.min.js` | html2canvas 1.4.1 | MIT (`html2canvas.LICENSE`) | https://www.npmjs.com/package/html2canvas/v/1.4.1 |
| `jspdf.umd.min.js` | jsPDF 2.5.2 | MIT (`jspdf.LICENSE`) | https://www.npmjs.com/package/jspdf/v/2.5.2 |
| `jszip.min.js` | JSZip 3.10.1 | MIT or GPLv3, used here under MIT (`jszip.LICENSE.md`) | https://www.npmjs.com/package/jszip/v/3.10.1 |
| `fuse.min.mjs` | Fuse.js 7.5.0 | Apache-2.0 (`fuse.LICENSE`) | https://www.npmjs.com/package/fuse.js/v/7.5.0 |
| `noto-naskh-arabic-subset.ttf`, `cv-arabic-font.js` | Noto Naskh Arabic 2.021, subset | SIL OFL 1.1 (`noto-naskh-arabic-OFL.txt`) | https://github.com/notofonts/notofonts.github.io/tree/main/fonts/NotoNaskhArabic |

Notes

- The minified files were taken from the release packages as published, with the
  `sourceMappingURL` comment removed so a browser never asks for a `.map` file
  that is not shipped. No other edits.
- `pdfjs/standard_fonts/` holds the fourteen Foxit font files pdf.js needs for
  PDFs that use the standard fonts without embedding them. The CJK `cmaps`
  folder is not shipped; PDFs that depend on it may show missing glyphs.
- `fuse.min.mjs` is the published ES module: 7.5.0 ships no UMD build. `search.js`
  imports it, so it sets no global and is deliberately not in `VENDOR_GLOBALS` in
  `pwa.js`; if it cannot load, the search falls back to the word search in
  `tools.js` rather than showing the offline note.
- Each tool page loads only what it uses. `pdf-lib` and `pdf.js` are loaded
  inside the tool's worker, not on the page.
- `noto-naskh-arabic-subset.ttf` is the same font cut down to the Arabic block and the
  presentation forms the CV builder draws, so a page carries about 45 KB of font
  instead of 247 KB. `cv-arabic-font.js` holds those bytes as base64 together with the
  glyph widths and the presentation-form table the PDF writer needs.
- Licences are kept next to the files and are linked from the About page.

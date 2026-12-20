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

Notes

- The minified files were taken from the release packages as published, with the
  `sourceMappingURL` comment removed so a browser never asks for a `.map` file
  that is not shipped. No other edits.
- `pdfjs/standard_fonts/` holds the fourteen Foxit font files pdf.js needs for
  PDFs that use the standard fonts without embedding them. The CJK `cmaps`
  folder is not shipped; PDFs that depend on it may show missing glyphs.
- Each tool page loads only what it uses. `pdf-lib` and `pdf.js` are loaded
  inside the tool's worker, not on the page.
- Licences are kept next to the files and are linked from the About page.

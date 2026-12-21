# Tesseract.js, vendored

Arabic OCR on `arabic-ocr.html` runs on Tesseract compiled to WebAssembly, served
from this folder. Nothing is fetched from a CDN at runtime.

| File | Upstream | Version | Size |
| --- | --- | --- | --- |
| `tesseract.min.js` | npm `tesseract.js` `dist/tesseract.min.js` | 5.1.1 | 66,695 B |
| `worker.min.js` | npm `tesseract.js` `dist/worker.min.js` | 5.1.1 | 123,724 B |
| `tesseract-core-simd-lstm.wasm.js` | npm `tesseract.js-core` | 5.1.0 | 3,938,656 B |
| `ara.traineddata` | `tesseract-ocr/tessdata_fast` | 4.x LSTM, fetched 2026-12-21 | 1,432,056 B |
| `eng.traineddata` | `tesseract-ocr/tessdata_fast` | 4.x LSTM, fetched 2026-12-21 | 4,113,088 B |

Licences: `LICENSE-tesseract.js` (Apache-2.0) covers the two scripts,
`LICENSE-tesseract.js-core` (Apache-2.0) covers the wasm build. The trained data
files come from the `tessdata_fast` repository, published under Apache-2.0.

The single-file `*.wasm.js` core is used rather than the `core.js` plus `core.wasm`
pair on purpose: Tesseract runs in a blob worker, where a relative `.wasm` URL
cannot be resolved, and the split build fails to load there.

Nothing here loads until a visitor presses the read button on `arabic-ocr.html`.
The page injects `tesseract.min.js`, which starts the worker, the wasm core and
then only the language picked: `ara.traineddata` by default, `eng.traineddata` when
English is chosen. Both languages together load both files.

Updating: download the same four files at the new version, keep the names, and
update the table above. Nothing else in the site refers to a version number.

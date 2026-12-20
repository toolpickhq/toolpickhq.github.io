/* Compress PDF: two routes, both off the main thread.
   - strong:  draw each page at the chosen dpi and rebuild the PDF from JPEGs
   - lossless: rebuild the document structure with compressed object streams */
importScripts('vendor/pdf-lib.min.js', 'vendor/pdfjs/pdf.min.js', 'vendor/pdfjs/pdf.worker.min.js');

// pdf.js draws some images (greyscale JPEGs, masks) through a canvas factory.
// The default one calls document.createElement, and there is no document in a
// worker, so hand it one that makes OffscreenCanvases instead.
var CanvasFactory = {
  create: function (width, height) {
    var canvas = new OffscreenCanvas(width, height);
    return { canvas: canvas, context: canvas.getContext('2d') };
  },
  reset: function (entry, width, height) {
    entry.canvas.width = width;
    entry.canvas.height = height;
  },
  destroy: function (entry) {
    if (!entry) return;
    entry.canvas.width = 0;
    entry.canvas.height = 0;
    entry.canvas = null;
    entry.context = null;
  }
};

function describe(err) {
  var name = (err && err.name) ? String(err.name) : '';
  var msg = (err && err.message) ? String(err.message) : '';
  if (name === 'PasswordException' || /password/i.test(msg)) {
    return 'This PDF is password-protected. Open it in a PDF reader, save an unprotected copy, and compress that.';
  }
  if (name === 'InvalidPDFException' || /invalid pdf|not a pdf/i.test(msg)) {
    return 'This file could not be read as a PDF. It may be damaged.';
  }
  if (/memory|allocat|too large|out of/i.test(msg)) {
    return 'This PDF is too large for this device to process in one go. Try a lower resolution.';
  }
  return 'Compression stopped: ' + (msg || 'the file could not be processed.');
}

function tick() { return new Promise(function (r) { setTimeout(r, 0); }); }

function toArrayBuffer(bytes) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

self.onmessage = async function (e) {
  var m = e.data || {};
  if (m.type !== 'start') return;
  try {
    if (m.mode === 'lossless') await lossless(m);
    else await strong(m);
  } catch (err) {
    self.postMessage({ type: 'error', message: describe(err) });
  }
};

async function strong(m) {
  var data = new Uint8Array(await m.file.arrayBuffer());
  var pdf = await pdfjsLib.getDocument({
    data: data,
    standardFontDataUrl: 'vendor/pdfjs/standard_fonts/',
    isEvalSupported: false,
    canvasFactory: CanvasFactory
  }).promise;

  var numPages = pdf.numPages;
  self.postMessage({ type: 'info', pages: numPages, mode: 'strong' });
  var out = await PDFLib.PDFDocument.create();
  var scale = m.dpi / 72;

  for (var n = 1; n <= numPages; n++) {
    self.postMessage({ type: 'progress', page: n, total: numPages });
    await tick();
    var page = await pdf.getPage(n);
    var pt = page.getViewport({ scale: 1 });
    var viewport = page.getViewport({ scale: scale });
    var w = Math.max(1, Math.round(viewport.width));
    var h = Math.max(1, Math.round(viewport.height));
    var canvas = new OffscreenCanvas(w, h);
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    await page.render({ canvasContext: ctx, viewport: viewport, background: '#ffffff' }).promise;
    var blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: m.quality });
    var bytes = new Uint8Array(await blob.arrayBuffer());
    var img = await out.embedJpg(bytes);
    var outPage = out.addPage([pt.width, pt.height]);
    outPage.drawImage(img, { x: 0, y: 0, width: pt.width, height: pt.height });
    page.cleanup();
    canvas.width = canvas.height = 0;
    await tick();
  }

  self.postMessage({ type: 'progress', page: numPages, total: numPages, label: 'Writing the new PDF\u2026' });
  await tick();
  var saved = await out.save({ useObjectStreams: true });
  pdf.destroy();
  var buf = toArrayBuffer(saved);
  self.postMessage({ type: 'done', buffer: buf, pages: numPages, size: saved.length }, [buf]);
}

async function lossless(m) {
  var data = new Uint8Array(await m.file.arrayBuffer());
  self.postMessage({ type: 'info', pages: 0, mode: 'lossless' });
  self.postMessage({ type: 'progress', page: 1, total: 2, label: 'Reading the PDF\u2026' });
  await tick();
  var src = await PDFLib.PDFDocument.load(data, { ignoreEncryption: true, updateMetadata: false });
  var pages = src.getPageCount();
  var out = await PDFLib.PDFDocument.create();
  var copied = await out.copyPages(src, src.getPageIndices());
  for (var i = 0; i < copied.length; i++) {
    out.addPage(copied[i]);
    if (i % 20 === 0) {
      self.postMessage({ type: 'progress', page: 1 + i, total: pages + 1, label: 'Copying pages\u2026' });
      await tick();
    }
  }
  self.postMessage({ type: 'progress', page: pages, total: pages + 1, label: 'Rewriting the file\u2026' });
  await tick();
  var saved = await out.save({ useObjectStreams: true });
  var buf2 = toArrayBuffer(saved);
  self.postMessage({ type: 'done', buffer: buf2, pages: pages, size: saved.length }, [buf2]);
}

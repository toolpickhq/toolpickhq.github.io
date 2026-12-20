/* PDF to JPG: render every page to a JPG in a background worker.
   pdf.js runs inside this worker (the worker build is imported here), so the
   page itself never parses or renders the PDF. */
importScripts('vendor/pdfjs/pdf.min.js', 'vendor/pdfjs/pdf.worker.min.js');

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
    return 'This PDF is password-protected. Open it in a PDF reader, save an unprotected copy, and use that.';
  }
  if (name === 'InvalidPDFException' || /invalid pdf|not a pdf/i.test(msg)) {
    return 'This file could not be read as a PDF. It may be damaged.';
  }
  if (/memory|allocat|too large|out of/i.test(msg)) {
    return 'This PDF is too large for this device to render in one go. Try a lower resolution, or split the file first.';
  }
  return 'The conversion stopped: ' + (msg || 'the file could not be rendered.');
}

self.onmessage = async function (e) {
  var m = e.data || {};
  if (m.type !== 'start') return;
  var pdf = null;
  try {
    var data = new Uint8Array(await m.file.arrayBuffer());
    var task = pdfjsLib.getDocument({
      data: data,
      standardFontDataUrl: 'vendor/pdfjs/standard_fonts/',
      isEvalSupported: false,
      canvasFactory: CanvasFactory
    });
    pdf = await task.promise;
    self.postMessage({ type: 'info', pages: pdf.numPages });

    var scale = m.dpi / 72;
    for (var n = 1; n <= pdf.numPages; n++) {
      self.postMessage({ type: 'progress', page: n, total: pdf.numPages });
      await new Promise(function (r) { setTimeout(r, 0); });
      var page = await pdf.getPage(n);
      var viewport = page.getViewport({ scale: scale });
      var w = Math.max(1, Math.round(viewport.width));
      var h = Math.max(1, Math.round(viewport.height));
      var canvas = new OffscreenCanvas(w, h);
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      await page.render({ canvasContext: ctx, viewport: viewport, background: '#ffffff' }).promise;
      var blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: m.quality });
      var buf = await blob.arrayBuffer();
      self.postMessage({ type: 'page', page: n, width: w, height: h, buffer: buf, bytes: blob.size }, [buf]);
      page.cleanup();
      canvas.width = canvas.height = 0;
      await new Promise(function (r) { setTimeout(r, 0); });
    }
    self.postMessage({ type: 'done', pages: pdf.numPages });
    pdf.destroy();
  } catch (err) {
    if (pdf) { try { pdf.destroy(); } catch (e2) {} }
    self.postMessage({ type: 'error', message: describe(err) });
  }
};

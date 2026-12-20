/* Merge PDF: parse and join the files in a background worker so a large PDF
   does not freeze the page. pdf-lib is loaded from the site itself. */
importScripts('vendor/pdf-lib.min.js');

var docs = {};

function describe(err) {
  var msg = (err && err.message) ? String(err.message) : '';
  if (/encrypt|password/i.test(msg)) return 'This PDF is password-protected. Save an unprotected copy and add that instead.';
  if (/memory|allocat|too large|out of/i.test(msg)) return 'This file is too large for this device to process in one go.';
  if (/invalid|not a pdf|header|parse/i.test(msg)) return 'This file could not be read as a PDF. It may be damaged.';
  return 'This file could not be read as a PDF.';
}

function tick() { return new Promise(function (r) { setTimeout(r, 0); }); }

self.onmessage = function (e) {
  var m = e.data || {};
  if (m.type === 'add') add(m);
  else if (m.type === 'merge') merge(m);
  else if (m.type === 'drop') delete docs[m.id];
  else if (m.type === 'reset') docs = {};
};

async function add(m) {
  try {
    var buf = await m.file.arrayBuffer();
    var doc = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
    docs[m.id] = doc;
    self.postMessage({ type: 'added', id: m.id, pages: doc.getPageCount() });
  } catch (err) {
    self.postMessage({ type: 'failed', id: m.id, message: describe(err) });
  }
}

async function merge(m) {
  var ids = m.ids || [];
  try {
    var out = await PDFLib.PDFDocument.create();
    var total = ids.length;
    var pages = 0;
    for (var i = 0; i < total; i++) {
      var doc = docs[ids[i]];
      if (!doc) throw new Error('missing');
      self.postMessage({ type: 'progress', done: i, total: total, label: 'Copying file ' + (i + 1) + ' of ' + total + '\u2026' });
      await tick();
      var copied = await out.copyPages(doc, doc.getPageIndices());
      for (var j = 0; j < copied.length; j++) out.addPage(copied[j]);
      pages += copied.length;
      self.postMessage({ type: 'progress', done: i + 1, total: total, label: 'Copying file ' + (i + 1) + ' of ' + total + '\u2026' });
      await tick();
    }
    self.postMessage({ type: 'progress', done: total, total: total, label: 'Writing the merged file\u2026' });
    await tick();
    var bytes = await out.save({ useObjectStreams: true });
    var buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    self.postMessage({ type: 'done', buffer: buf, pages: pages, size: bytes.length }, [buf]);
  } catch (err) {
    self.postMessage({ type: 'error', message: describe(err) });
  }
}

/* Word to PDF: mammoth reads the .docx in a worker so a large document does not
   block the page. Image sizes come from the document itself, because mammoth
   drops them and a picture would otherwise be drawn at its natural pixel size. */
importScripts('vendor/mammoth.browser.min.js', 'vendor/jszip.min.js');

function describe(err) {
  var msg = (err && err.message) ? String(err.message) : '';
  if (/zip|corrupt|central directory|end of data|signature/i.test(msg)) {
    return 'This file could not be read as a .docx. If it is an old .doc file, save it as .docx first.';
  }
  if (/memory|allocat|too large|out of/i.test(msg)) {
    return 'This document is too large for this device to read in one go.';
  }
  return 'This file could not be read as a .docx. If it is an old .doc file, save it as .docx first.';
}

var EMU_PER_INCH = 914400;

// Width and height of every inline drawing, in the order they appear.
async function imageSizes(buf) {
  try {
    var zip = await JSZip.loadAsync(buf);
    var xmlFile = zip.file('word/document.xml');
    if (!xmlFile) return null;
    var xml = await xmlFile.async('string');
    var re = /<wp:extent[^>]*?cx="(\d+)"[^>]*?cy="(\d+)"/g;
    var sizes = [];
    var m;
    while ((m = re.exec(xml)) !== null) {
      sizes.push([Number(m[1]) / EMU_PER_INCH, Number(m[2]) / EMU_PER_INCH]);
    }
    return sizes.length ? sizes : null;
  } catch (err) {
    return null;
  }
}

self.onmessage = async function (e) {
  var m = e.data || {};
  if (m.type !== 'parse') return;
  try {
    var buf = await m.file.arrayBuffer();
    var result = await mammoth.convertToHtml({ arrayBuffer: buf }, {
      styleMap: [
        "p[style-name='Title'] => h1.doc-title:fresh",
        "p[style-name='Subtitle'] => p.doc-subtitle:fresh",
        "p[style-name='Quote'] => blockquote:fresh"
      ]
    });
    var html = result.value || '';
    var sizes = /<img/i.test(html) ? await imageSizes(buf) : null;
    self.postMessage({
      type: 'html',
      html: html,
      imageSizes: sizes,
      warnings: (result.messages || []).map(function (x) { return x.message; }).slice(0, 5)
    });
  } catch (err) {
    self.postMessage({ type: 'error', message: describe(err) });
  }
};

/* Photo pre-processing shared by the OCR and PDF pages.
   Works on a canvas: flattens uneven light, stretches contrast, measures the
   tilt of the text and turns the page back by it. No library, no upload. */
(function (global) {
  var SKEW_SIGN = -1;
  /* ---- Pre-processing for phone photos -------------------------------
     Two things go wrong with a picture taken by hand: the page is tilted,
     and the light falls unevenly across it. Both are fixable with arithmetic
     on the pixels, no library, no upload.
     1. The light is flattened by dividing every pixel by the average of the
        page around it, so a shadow on one side stops looking like ink.
     2. The result is stretched between its 2% and 98% brightness, so a dark
        photo and a washed-out one end up in the same range.
     3. The tilt is measured from the text itself, and the page is turned back
        by that angle before the reader sees it.                          */

  function loadCanvas(blob) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var max = 2000, nw = img.naturalWidth, nh = img.naturalHeight;
        var scale = Math.min(1, max / Math.max(nw, nh));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(nw * scale));
        c.height = Math.max(1, Math.round(nh * scale));
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c);
      };
      img.onerror = function () { reject(new Error('That file could not be opened as a picture.')); };
      img.src = URL.createObjectURL(blob);
    });
  }

  function greyOf(canvas) {
    var w = canvas.width, h = canvas.height;
    var d = canvas.getContext('2d').getImageData(0, 0, w, h);
    var px = d.data, grey = new Uint8ClampedArray(w * h);
    for (var i = 0, j = 0; i < px.length; i += 4, j++) {
      grey[j] = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
    }
    return { data: d, px: px, grey: grey, w: w, h: h };
  }

  /* Divide by the local background, then stretch. Returns the grey plane the
     deskew step reads. */
  function evenLight(g, canvas) {
    var w = g.w, h = g.h, grey = g.grey;
    /* The background is the page as it looks with the writing taken out: the
       picture shrunk to a sixteenth of its size and stretched back up, which
       keeps a shadow and throws away the letters. Dividing by it flattens the
       light; a small radius instead leaves haloes and banding behind. */
    var sw = Math.max(8, Math.round(w / 16)), sh = Math.max(8, Math.round(h / 16));
    var small = document.createElement('canvas');
    small.width = sw; small.height = sh;
    small.getContext('2d').drawImage(canvas, 0, 0, sw, sh);
    var big = document.createElement('canvas');
    big.width = w; big.height = h;
    var bctx = big.getContext('2d');
    bctx.imageSmoothingEnabled = true;
    bctx.drawImage(small, 0, 0, w, h);
    var bgd = bctx.getImageData(0, 0, w, h).data;
    var out = new Uint8ClampedArray(w * h);
    for (var i = 0, k = 0; i < grey.length; i++, k += 4) {
      var bg = (bgd[k] * 299 + bgd[k + 1] * 587 + bgd[k + 2] * 114) / 1000;
      if (bg < 1) bg = 1;
      var v = grey[i] * 235 / bg;
      out[i] = v > 255 ? 255 : v;
    }
    var hist = new Uint32Array(256), total = out.length;
    for (var q = 0; q < total; q++) hist[out[q]]++;
    var lo = 0, hi = 255, acc = 0, a, b;
    for (a = 0; a < 256; a++) { acc += hist[a]; if (acc > total * 0.02) { lo = a; break; } }
    acc = 0;
    for (b = 255; b >= 0; b--) { acc += hist[b]; if (acc > total * 0.02) { hi = b; break; } }
    if (hi - lo < 32) { lo = 0; hi = 255; }
    var scale = 255 / (hi - lo);
    for (var m = 0; m < total; m++) {
      var t = Math.round((out[m] - lo) * scale);
      out[m] = t < 0 ? 0 : t > 255 ? 255 : t;
    }
    for (var q2 = 0, p2 = 0; q2 < total; q2++, p2 += 4) {
      g.px[p2] = g.px[p2 + 1] = g.px[p2 + 2] = out[q2];
      g.px[p2 + 3] = 255;
    }
    return out;
  }

  /* The angle at which the lines of text sit most horizontally. A page whose
     text is level puts its ink into a few sharp rows; a tilted page smears the
     same ink across many, so the angle whose row sums vary most is the angle
     the text is off by. */
  function estimateSkew(grey, w, h) {
    var hist = new Uint32Array(256), n = w * h, i;
    for (i = 0; i < n; i++) hist[grey[i]]++;
    var sum = 0;
    for (i = 0; i < 256; i++) sum += i * hist[i];
    var sumB = 0, wB = 0, best = -1, thr = 128;
    for (i = 0; i < 256; i++) {
      wB += hist[i];
      if (!wB) continue;
      var wF = n - wB;
      if (!wF) break;
      sumB += i * hist[i];
      var mB = sumB / wB, mF = (sum - sumB) / wF;
      var between = wB * wF * (mB - mF) * (mB - mF);
      if (between > best) { best = between; thr = i; }
    }
    var step = Math.max(1, Math.round(w / 500));
    var sw = Math.floor(w / step), sh = Math.floor(h / step);
    var mask = new Uint8Array(sw * sh), count = 0;
    for (var y = 0; y < sh; y++) {
      for (var x = 0; x < sw; x++) {
        if (grey[(y * step) * w + (x * step)] < thr) { mask[y * sw + x] = 1; count++; }
      }
    }
    if (count < 200) return 0;
    var bestAngle = 0, bestScore = -1, angles = [];
    for (var a = -70; a <= 70; a += 5) angles.push(a / 10);
    for (var ai = 0; ai < angles.length; ai++) {
      var rad = angles[ai] * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
      var rows = new Float64Array(sh + sw + 2);
      var cx = sw / 2, cy = sh / 2;
      for (var yy = 0; yy < sh; yy++) {
        for (var xx = 0; xx < sw; xx++) {
          if (!mask[yy * sw + xx]) continue;
          var dy = yy - cy, dx = xx - cx;
          var ry = Math.round(dy * cos - dx * sin + cy);
          if (ry >= 0 && ry < rows.length) rows[ry]++;
        }
      }
      var mean = 0, used = 0, k;
      for (k = 0; k < rows.length; k++) { mean += rows[k]; if (rows[k]) used++; }
      if (!used) continue;
      mean /= rows.length;
      var score = 0;
      for (k = 0; k < rows.length; k++) { var dv = rows[k] - mean; score += dv * dv; }
      if (score > bestScore) { bestScore = score; bestAngle = angles[ai]; }
    }
    return bestAngle;
  }

  /* Turn the page back by the measured angle, keeping the whole page in view.
     The corners are white so nothing is cropped. */
  function turn(canvas, angle) {
    var rad = angle * Math.PI / 180, w = canvas.width, h = canvas.height;
    var cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
    var out = document.createElement('canvas');
    out.width = Math.round(w * cos + h * sin);
    out.height = Math.round(w * sin + h * cos);
    var ctx = out.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.translate(out.width / 2, out.height / 2);
    ctx.rotate(rad);
    ctx.drawImage(canvas, -w / 2, -h / 2);
    return out;
  }

  function improvePhoto(canvas) {
    var g = greyOf(canvas);
    var grey = evenLight(g, canvas);
    canvas.getContext('2d').putImageData(g.data, 0, 0);
    var angle = estimateSkew(grey, g.w, g.h);
    if (Math.abs(angle) < 0.4) return { canvas: canvas, angle: 0 };
    var turned = turn(canvas, SKEW_SIGN * angle);
    return { canvas: turned, angle: angle };
  }


  global.greyOf = greyOf;
  global.evenLight = evenLight;
  global.estimateSkew = estimateSkew;
  global.turn = turn;
  global.improvePhoto = improvePhoto;
  global.loadCanvas = loadCanvas;
})(window);

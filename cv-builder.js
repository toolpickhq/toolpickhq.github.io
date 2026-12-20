/* ToolPick - Professional CV Builder
   Builds a finished CV in the page and writes a real PDF: text, not a picture
   of the page, so it stays selectable and searchable. No library, no upload,
   nothing fetched at runtime. The PDF writer and the Arabic shaper live here
   because the browser has no way to shape or embed Arabic on its own. */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- units */

  var PT = 25.4 / 72;          /* one PDF point in mm */
  var PAGE_W = 210;            /* A4 */
  var PAGE_H = 297;

  /* ------------------------------------------------------------ type data */

  /* Standard PDF font widths, in 1/1000 em, for U+0020..U+00FF. These are the
     metrics the PDF will actually use, so the page and the PDF measure text
     the same way. */
  var W_RUN = {
    helv: "278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,0,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,500,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500",
    helvB: "278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,0,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,556,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556",
    helvI: "278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,0,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,500,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500",
    helvBI: "278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,0,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,556,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556",
    times: "250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,0,500,0,333,500,444,1000,500,500,333,1000,556,333,889,0,611,0,0,333,333,444,444,350,500,1000,333,980,389,333,722,0,444,500,250,333,500,500,500,500,200,500,333,760,276,500,564,333,760,333,400,564,300,300,333,500,453,250,333,300,310,500,750,750,750,444,722,722,722,722,722,722,889,667,611,611,611,611,333,333,333,333,722,722,722,722,722,722,722,564,722,722,722,722,722,722,556,500,444,444,444,444,444,444,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,564,500,500,500,500,500,500,500,500",
    timesB: "250,333,555,500,500,1000,833,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520,0,500,0,333,500,500,1000,500,500,333,1000,556,333,1000,0,667,0,0,333,333,500,500,350,500,1000,333,1000,389,333,722,0,444,500,250,333,500,500,500,500,220,500,333,747,300,500,570,333,747,333,400,570,300,300,333,556,540,250,333,300,330,500,750,750,750,500,722,722,722,722,722,722,1000,722,667,667,667,667,389,389,389,389,722,722,778,778,778,778,778,570,778,722,722,722,722,722,611,556,500,500,500,500,500,500,722,444,444,444,444,444,278,278,278,278,500,556,500,500,500,500,500,570,500,556,556,556,556,500,556,500",
    timesI: "250,333,420,500,500,833,778,214,333,333,500,675,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,675,675,675,500,920,611,611,667,722,611,611,722,722,333,444,667,556,833,667,722,611,722,611,500,556,722,611,833,611,556,556,389,278,389,422,500,333,500,500,444,500,444,278,500,500,278,278,444,278,722,500,500,500,500,389,389,278,500,444,667,444,444,389,400,275,400,541,0,500,0,333,500,556,889,500,500,333,1000,500,333,944,0,556,0,0,333,333,556,556,350,500,889,333,980,389,333,667,0,389,444,250,389,500,500,500,500,275,500,333,760,276,500,675,333,760,333,400,675,300,300,333,500,523,250,333,300,310,500,750,750,750,500,611,611,611,611,611,611,889,667,611,611,611,611,333,333,333,333,722,667,722,722,722,722,722,675,722,722,722,722,722,556,611,500,500,500,500,500,500,500,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,675,500,500,500,500,500,444,500,444",
    timesBI: "250,389,555,500,500,833,778,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,832,667,667,667,722,667,667,722,778,389,500,667,611,889,722,722,611,722,667,556,611,722,667,889,667,611,611,333,278,333,570,500,333,500,500,444,500,444,333,500,556,278,278,500,278,778,556,500,500,500,389,389,278,556,444,667,500,444,389,348,220,348,570,0,500,0,333,500,500,1000,500,500,333,1000,556,333,944,0,611,0,0,333,333,500,500,350,500,1000,333,1000,389,333,722,0,389,444,250,389,500,500,500,500,220,500,333,747,266,500,606,333,747,333,400,570,300,300,333,576,500,250,333,300,300,500,750,750,750,500,667,667,667,667,667,667,944,667,667,667,667,667,389,389,389,389,722,722,722,722,722,722,722,570,722,722,722,722,722,611,611,500,500,500,500,500,500,500,722,444,444,444,444,444,278,278,278,278,500,556,500,500,500,500,500,570,500,556,556,556,556,444,500,444",
  };
  var W_EXTRA = {
    helv: {"338":1000,"339":944,"352":667,"353":500,"376":667,"381":611,"382":500,"710":333,"732":333,"8211":556,"8212":1000,"8216":222,"8217":222,"8218":222,"8220":333,"8221":333,"8222":333,"8224":556,"8225":556,"8226":350,"8230":1000,"8240":1000,"8249":333,"8250":333,"8364":556,"8482":1000},
    helvB: {"338":1000,"339":944,"352":667,"353":556,"376":667,"381":611,"382":500,"710":333,"732":333,"8211":556,"8212":1000,"8216":278,"8217":278,"8218":278,"8220":500,"8221":500,"8222":500,"8224":556,"8225":556,"8226":350,"8230":1000,"8240":1000,"8249":333,"8250":333,"8364":556,"8482":1000},
    helvI: {"338":1000,"339":944,"352":667,"353":500,"376":667,"381":611,"382":500,"710":333,"732":333,"8211":556,"8212":1000,"8216":222,"8217":222,"8218":222,"8220":333,"8221":333,"8222":333,"8224":556,"8225":556,"8226":350,"8230":1000,"8240":1000,"8249":333,"8250":333,"8364":556,"8482":1000},
    helvBI: {"338":1000,"339":944,"352":667,"353":556,"376":667,"381":611,"382":500,"710":333,"732":333,"8211":556,"8212":1000,"8216":278,"8217":278,"8218":278,"8220":500,"8221":500,"8222":500,"8224":556,"8225":556,"8226":350,"8230":1000,"8240":1000,"8249":333,"8250":333,"8364":556,"8482":1000},
    times: {"338":889,"339":722,"352":556,"353":389,"376":722,"381":611,"382":444,"710":333,"732":333,"8211":500,"8212":1000,"8216":333,"8217":333,"8218":333,"8220":444,"8221":444,"8222":444,"8224":500,"8225":500,"8226":350,"8230":1000,"8240":1000,"8249":333,"8250":333,"8364":500,"8482":980},
    timesB: {"338":1000,"339":722,"352":556,"353":389,"376":722,"381":667,"382":444,"710":333,"732":333,"8211":500,"8212":1000,"8216":333,"8217":333,"8218":333,"8220":500,"8221":500,"8222":500,"8224":500,"8225":500,"8226":350,"8230":1000,"8240":1000,"8249":333,"8250":333,"8364":500,"8482":1000},
    timesI: {"338":944,"339":667,"352":500,"353":389,"376":556,"381":556,"382":389,"710":333,"732":333,"8211":500,"8212":889,"8216":333,"8217":333,"8218":333,"8220":556,"8221":556,"8222":556,"8224":500,"8225":500,"8226":350,"8230":889,"8240":1000,"8249":333,"8250":333,"8364":500,"8482":980},
    timesBI: {"338":944,"339":722,"352":556,"353":389,"376":611,"381":611,"382":389,"710":333,"732":333,"8211":500,"8212":1000,"8216":333,"8217":333,"8218":333,"8220":500,"8221":500,"8222":500,"8224":500,"8225":500,"8226":350,"8230":1000,"8240":1000,"8249":333,"8250":333,"8364":500,"8482":1000}
  };

  var LATIN = {};
  (function () {
    Object.keys(W_RUN).forEach(function (key) {
      var widths = W_RUN[key].split(",");
      var extra = W_EXTRA[key] || {};
      var table = {};
      for (var cp = 32; cp <= 255; cp++) table[cp] = Number(widths[cp - 32]) || 0;
      Object.keys(extra).forEach(function (cp) { table[cp] = extra[cp]; });
      LATIN[key] = table;
    });
  })();

  var PDF_FONT_NAME = {
    helv: "Helvetica", helvB: "Helvetica-Bold", helvI: "Helvetica-Oblique",
    helvBI: "Helvetica-BoldOblique", times: "Times-Roman", timesB: "Times-Bold",
    timesI: "Times-Italic", timesBI: "Times-BoldItalic"
  };

  /* WinAnsi code for the few characters above U+00FF that the standard fonts
     can show. Anything else outside Latin-1 cannot be drawn without a second
     embedded font, and Arabic is the only script this tool embeds. */
  var WIN_ANSI = {
    0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
    0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
    0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
    0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
    0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
    0x017E: 0x9E, 0x0178: 0x9F
  };

  function latinKey(style) {
    var serif = style.font === "serif";
    if (serif) return style.bold ? (style.italic ? "timesBI" : "timesB") : (style.italic ? "timesI" : "times");
    return style.bold ? (style.italic ? "helvBI" : "helvB") : (style.italic ? "helvI" : "helv");
  }

  /* ------------------------------------------------------------- arabic */

  var AR = typeof window !== "undefined" ? window.TP_CV_FONT : null;
  var AR_CP = {};      /* code point -> glyph id */
  var AR_W = {};       /* code point -> advance width, 1/1000 em */
  var AR_TOU = {};     /* glyph id -> unicode string, for the PDF ToUnicode map */
  var AR_FORMS = {};   /* base letter -> [isolated, final, initial, medial] */
  var AR_LAM = {};     /* alef letter -> [isolated, final] lam-alef ligature */
  var AR_GID_WIDTH = {};  /* glyph id -> advance width */
  var AR_B64 = "";     /* the font file itself, base64 */

  function initArabic() {
    if (!AR || AR_CP[0x0628]) return !!AR;
    AR.map.forEach(function (row) {
      AR_CP[row[0]] = row[1];
      AR_W[row[0]] = row[2];
      AR_GID_WIDTH[row[1]] = row[2];
    });
    AR_B64 = AR.b64;
    Object.keys(AR.tou).forEach(function (gid) { AR_TOU[gid] = AR.tou[gid]; });
    Object.keys(AR.forms).forEach(function (cp) { AR_FORMS[cp] = AR.forms[cp]; });
    Object.keys(AR.lamAlef).forEach(function (cp) { AR_LAM[cp] = AR.lamAlef[cp]; });
    /* tatweel stretches a word and joins on both sides */
    AR_FORMS[0x0640] = [0x0640, 0x0640, 0x0640, 0x0640];
    return true;
  }

  function isArabicScript(cp) {
    return (cp >= 0x0600 && cp <= 0x06FF) || (cp >= 0x0750 && cp <= 0x077F) ||
      (cp >= 0x08A0 && cp <= 0x08FF) || (cp >= 0xFB50 && cp <= 0xFDFF) ||
      (cp >= 0xFE70 && cp <= 0xFEFF);
  }
  function isArabicDigit(cp) {
    return (cp >= 0x0660 && cp <= 0x0669) || (cp >= 0x06F0 && cp <= 0x06F9);
  }
  function isDigit(cp) {
    return (cp >= 0x30 && cp <= 0x39) || isArabicDigit(cp);
  }
  function isMark(cp) {
    return (cp >= 0x064B && cp <= 0x065F) || cp === 0x0670 ||
      (cp >= 0x06D6 && cp <= 0x06ED) || (cp >= 0x08D3 && cp <= 0x08FF);
  }
  function isLetterish(cp) {
    return (cp >= 0x41 && cp <= 0x5A) || (cp >= 0x61 && cp <= 0x7A) ||
      (cp >= 0xC0 && cp <= 0x24F) || isArabicScript(cp);
  }

  /* A letter joins the one before it when it has a final form, and joins the
     one after it when it has an initial form. That is the whole joining rule. */
  function joinsPrev(cp) { var f = AR_FORMS[cp]; return !!(f && f[1]); }
  function joinsNext(cp) { var f = AR_FORMS[cp]; return !!(f && f[2]); }

  function prevLetter(cps, i) {
    for (var j = i - 1; j >= 0; j--) {
      if (isMark(cps[j])) continue;
      return cps[j];
    }
    return 0;
  }
  function nextLetter(cps, i) {
    for (var j = i + 1; j < cps.length; j++) {
      if (isMark(cps[j])) continue;
      return cps[j];
    }
    return 0;
  }

  /* Logical Arabic text in, presentation forms out, in the same order.
     Lam-alef becomes its ligature, which is the one case a letter pair turns
     into a single glyph. */
  function shapeArabic(text) {
    var cps = Array.from(text).map(function (ch) { return ch.codePointAt(0); });
    var out = [];
    for (var i = 0; i < cps.length; i++) {
      var cp = cps[i];
      if (cp === 0x200C) { out.push({ cp: 0 }); continue; }   /* ZWNJ: no join */
      if (cp === 0x200D || cp === 0x200E || cp === 0x200F) continue;
      if (isMark(cp)) { out.push({ cp: cp, mark: true }); continue; }

      /* Lam + alef is left as two letters, not the single ligature glyph. The
         two shapes look the same in this font, but one glyph standing for two
         letters makes every extractor read the pair backwards ("اال" for
         "الا"), and a CV has to come back out of a PDF as the words that went
         in. The two letters still join: the lam takes its medial form and the
         alef its final one, which is what the ligature draws. */

      if (isArabicScript(cp) && AR_FORMS[cp]) {
        var prev = prevLetter(cps, i);
        var next = nextLetter(cps, i);
        var linkPrev = prev && joinsNext(prev) && joinsPrev(cp);
        var linkNext = next && joinsPrev(next) && joinsNext(cp);
        var forms = AR_FORMS[cp];
        var pick;
        if (linkPrev && linkNext && forms[3]) pick = forms[3];
        else if (linkPrev && forms[1]) pick = forms[1];
        else if (linkNext && forms[2]) pick = forms[2];
        else pick = forms[0];
        out.push({ cp: pick || cp });
        continue;
      }
      out.push({ cp: cp });
    }
    return out;
  }

  /* --------------------------------------------------------------- bidi */

  /* Split a line into runs in the order they are painted, left to right.
     Numbers and Latin stay left to right inside a right-to-left line, which
     is the part of the Unicode bidi rules a CV actually needs. */
  function splitRuns(text, baseRtl) {
    var cps = Array.from(text);
    var runs = [];
    var cur = null;
    var pending = "";

    function flush() {
      if (cur && cur.text) runs.push(cur);
      cur = null;
    }
    function push(dir, arabic, ch) {
      var rtl = dir === "R";
      if (!cur || cur.rtl !== rtl || cur.arabic !== arabic) {
        flush();
        cur = { text: pending, rtl: rtl, arabic: arabic };
        pending = "";
      }
      cur.text += ch;
    }

    for (var i = 0; i < cps.length; i++) {
      var ch = cps[i];
      var cp = ch.codePointAt(0);
      var dir, arabic;
      if (isMark(cp)) {
        /* a vowel mark belongs to the letter it sits on: same run, same font */
        dir = cur ? (cur.rtl ? "R" : "L") : "L";
        arabic = true;
      }
      else if (isDigit(cp)) { dir = "L"; arabic = isArabicDigit(cp); }
      else if (isArabicScript(cp)) { dir = "R"; arabic = true; }
      else if (isLetterish(cp)) { dir = "L"; arabic = false; }
      else {
        /* neutrals ride with whatever is already open, or wait for the next */
        if (cur) { cur.text += ch; continue; }
        pending += ch;
        continue;
      }
      push(dir, arabic, ch);
    }
    flush();
    if (pending) {
      if (runs.length) runs[runs.length - 1].text += pending;
      else runs.push({ text: pending, rtl: !!baseRtl, arabic: false });
    }
    if (baseRtl) {
      /* The runs stay in reading order; the whole page is mirrored later, and
         that mirror is what turns the line round. What the mirror cannot do is
         move a separator to the right edge of a run, so a trailing " · " on a
         left-to-right run goes to the front of that run here. */
      runs.forEach(function (run) {
        if (run.rtl) return;
        /* Only the separators this page joins with move. A closing bracket
           stays where it was typed, or "Arabic (native)" would come out as
           ")Arabic (native". */
        var m = /[\s·|\-–—]+$/.exec(run.text);
        if (m && m.index > 0) run.text = m[0] + run.text.slice(0, m.index);
      });
    }
    return runs;
  }

  /* --------------------------------------------------------- measurement */

  function latinWidth(text, key) {
    var table = LATIN[key];
    var total = 0;
    for (var i = 0; i < text.length; i++) {
      var cp = text.codePointAt(i);
      if (cp > 0xFFFF) i++;
      var w = table[cp];
      if (w == null) w = WIN_ANSI[cp] != null ? table[WIN_ANSI[cp]] : null;
      if (w == null) w = table[63] || 500;
      total += w;
    }
    return total;
  }

  function runWidth(run, style) {
    var total = 0;
    if (run.arabic) {
      var glyphs = shapeArabic(run.text);
      for (var i = 0; i < glyphs.length; i++) {
        var w = AR_W[glyphs[i].cp];
        total += w == null ? 0 : w;
      }
    } else {
      total = latinWidth(run.text, latinKey(style));
    }
    var mm = total / 1000 * style.size * PT;
    if (style.ls) mm += style.ls * PT * Math.max(0, Array.from(run.text).length - 1);
    return mm;
  }

  function measure(text, style) {
    if (!text) return 0;
    var runs = splitRuns(text, style.dir === "rtl");
    var total = 0;
    for (var i = 0; i < runs.length; i++) total += runWidth(runs[i], style);
    return total;
  }

  /* Break a line into lines that fit maxW. Splits on spaces; a single word
     wider than the column is broken between characters so nothing runs off
     the page. */
  function wrapLines(text, style, maxW) {
    var lines = [];
    var paragraphs = String(text == null ? "" : text).split(/\n/);
    paragraphs.forEach(function (para) {
      var words = para.replace(/\s+/g, " ").trim().split(" ").filter(function (w) { return w; });
      if (!words.length) { lines.push(""); return; }
      var line = "";
      words.forEach(function (word) {
        var test = line ? line + " " + word : word;
        if (measure(test, style) <= maxW || !line) {
          if (!line && measure(test, style) > maxW) {
            /* one long token: cut it to fit */
            var piece = "";
            Array.from(word).forEach(function (ch) {
              if (piece && measure(piece + ch, style) > maxW) {
                lines.push(piece);
                piece = ch;
              } else piece += ch;
            });
            line = piece;
            return;
          }
          line = test;
        } else {
          lines.push(line);
          line = word;
        }
      });
      if (line) lines.push(line);
    });
    return lines;
  }

  /* ------------------------------------------------------------- drawing */

  function Page() { this.cmds = []; }

  Page.prototype.rect = function (x, y, w, h, fill) {
    this.cmds.push({ t: "rect", x: x, y: y, w: w, h: h, fill: fill });
  };
  Page.prototype.roundRect = function (x, y, w, h, r, fill) {
    this.cmds.push({ t: "rrect", x: x, y: y, w: w, h: h, r: r, fill: fill });
  };
  Page.prototype.circle = function (cx, cy, r, fill) {
    this.cmds.push({ t: "circle", cx: cx, cy: cy, r: r, fill: fill });
  };
  Page.prototype.line = function (x1, y1, x2, y2, color, width) {
    this.cmds.push({ t: "line", x1: x1, y1: y1, x2: x2, y2: y2, color: color, w: width || 0.25 });
  };
  Page.prototype.image = function (img, x, y, w, h, shape) {
    this.cmds.push({ t: "image", img: img, x: x, y: y, w: w, h: h, shape: shape || "rect" });
  };

  Page.prototype.runs = function (text, left, y, style) {
    if (!text) return 0;
    var runs = splitRuns(text, style.dir === "rtl");
    var cur = left;
    var total = 0;
    for (var i = 0; i < runs.length; i++) {
      var w = runWidth(runs[i], style);
      this.cmds.push({
        t: "text", x: cur, y: y, w: w, text: runs[i].text,
        rtl: runs[i].rtl, arabic: runs[i].arabic, style: style
      });
      cur += w;
      total += w;
    }
    return total;
  };

  Page.prototype.put = function (text, x, y, style) {
    return this.runs(text, x, y, style);
  };
  Page.prototype.putRight = function (text, right, y, style) {
    var w = measure(text, style);
    this.runs(text, right - w, y, style);
    return w;
  };
  Page.prototype.putCenter = function (text, cx, y, style) {
    var w = measure(text, style);
    this.runs(text, cx - w / 2, y, style);
    return w;
  };

  /* A wrapped paragraph. Returns the baseline after the last line. */
  Page.prototype.para = function (text, x, y, maxW, style) {
    var lines = wrapLines(text, style, maxW);
    var step = style.size * (style.lh || 1.35) * PT;
    for (var i = 0; i < lines.length; i++) {
      if (style.align === "right") this.putRight(lines[i], x + maxW, y, style);
      else if (style.align === "center") this.putCenter(lines[i], x + maxW / 2, y, style);
      else this.put(lines[i], x, y, style);
      y += step;
    }
    return y;
  };

  /* --------------------------------------------------------------- flow */

  function Flow(top, bottom, onPage) {
    this.top = top;
    this.bottom = bottom;
    this.pages = [];
    this.onPage = onPage;
    this.page = null;
    this.y = top;
    this.newPage();
  }
  Flow.prototype.newPage = function () {
    this.page = new Page();
    this.pages.push(this.page);
    this.y = this.top;
    if (this.onPage) this.onPage(this.page, this.pages.length);
    return this.page;
  };
  Flow.prototype.need = function (h) {
    if (this.y + h > this.bottom) this.newPage();
  };

  /* ------------------------------------------------------- page to image */

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var ARABIC_STACK = "'Noto Naskh Arabic','Amiri','Geeza Pro','Segoe UI',serif";

  function svgPage(page, index) {
    var out = [];
    out.push('<svg class="cv-sheet" viewBox="0 0 ' + PAGE_W + " " + PAGE_H +
      '" role="img" aria-label="CV page ' + (index + 1) + '" xmlns="http://www.w3.org/2000/svg">');
    out.push('<rect width="' + PAGE_W + '" height="' + PAGE_H + '" fill="#ffffff"/>');

    page.cmds.forEach(function (c) {
      if (c.t === "rect") {
        out.push('<rect x="' + n(c.x) + '" y="' + n(c.y) + '" width="' + n(c.w) +
          '" height="' + n(c.h) + '" fill="' + c.fill + '"/>');
      } else if (c.t === "rrect") {
        out.push('<rect x="' + n(c.x) + '" y="' + n(c.y) + '" width="' + n(c.w) +
          '" height="' + n(c.h) + '" rx="' + n(c.r) + '" fill="' + c.fill + '"/>');
      } else if (c.t === "circle") {
        out.push('<circle cx="' + n(c.cx) + '" cy="' + n(c.cy) + '" r="' + n(c.r) +
          '" fill="' + c.fill + '"/>');
      } else if (c.t === "line") {
        out.push('<line x1="' + n(c.x1) + '" y1="' + n(c.y1) + '" x2="' + n(c.x2) +
          '" y2="' + n(c.y2) + '" stroke="' + c.color + '" stroke-width="' + n(c.w) + '"/>');
      } else if (c.t === "image") {
        var href = esc(c.img.src);
        if (c.shape === "circle") {
          var cid = "clip" + index + "_" + out.length;
          out.push('<clipPath id="' + cid + '"><circle cx="' + n(c.x + c.w / 2) + '" cy="' +
            n(c.y + c.h / 2) + '" r="' + n(Math.min(c.w, c.h) / 2) + '"/></clipPath>');
          out.push('<image href="' + href + '" x="' + n(c.x) + '" y="' + n(c.y) +
            '" width="' + n(c.w) + '" height="' + n(c.h) +
            '" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + cid + ')"/>');
        } else {
          out.push('<image href="' + href + '" x="' + n(c.x) + '" y="' + n(c.y) +
            '" width="' + n(c.w) + '" height="' + n(c.h) +
            '" preserveAspectRatio="xMidYMid slice"/>');
        }
      } else if (c.t === "text") {
        var st = c.style;
        var family = c.arabic ? ARABIC_STACK
          : (st.font === "serif" ? "'Times New Roman',Times,Georgia,serif"
            : "Helvetica,Arial,sans-serif");
        var attrs = 'font-family="' + family + '" font-size="' + n(st.size * PT) +
          '" fill="' + st.color + '"';
        if (st.bold) attrs += ' font-weight="700"';
        if (st.italic) attrs += ' font-style="italic"';
        if (st.ls) attrs += ' letter-spacing="' + n(st.ls * PT) + '"';
        var x, anchor;
        if (c.rtl) { x = c.x + c.w; anchor = "start"; attrs += ' direction="rtl"'; }
        else { x = c.x; anchor = "start"; }
        out.push('<text x="' + n(x) + '" y="' + n(c.y) + '" text-anchor="' + anchor +
          '" xml:space="preserve" ' + attrs + ">" + esc(c.text) + "</text>");
      }
    });
    out.push("</svg>");
    return out.join("");
  }

  function n(v) {
    return String(Math.round(v * 1000) / 1000);
  }

  /* ---------------------------------------------------------- pdf writer */

  function hex2rgb(hex) {
    var h = String(hex || "#000000").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255];
  }
  function rgbOp(hex, stroke) {
    var c = hex2rgb(hex);
    return n(c[0]) + " " + n(c[1]) + " " + n(c[2]) + (stroke ? " RG" : " rg");
  }
  function hexBytes(bytes) {
    var s = "";
    for (var i = 0; i < bytes.length; i++) {
      s += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
    }
    return s;
  }
  function winAnsiBytes(text) {
    var bytes = [];
    var cps = Array.from(text);
    for (var i = 0; i < cps.length; i++) {
      var cp = cps[i].codePointAt(0);
      var code;
      if (cp <= 0xFF && !(cp >= 0x7F && cp <= 0x9F)) code = cp;
      else if (WIN_ANSI[cp] != null) code = WIN_ANSI[cp];
      else code = 0x3F;
      bytes.push(code);
    }
    return bytes;
  }
  function b64Bytes(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function PDFDoc() { this.objs = [null]; }
  PDFDoc.prototype.add = function (dict) {
    this.objs.push({ dict: dict, stream: null });
    return this.objs.length - 1;
  };
  PDFDoc.prototype.addStream = function (dict, bytes) {
    this.objs.push({ dict: dict, stream: bytes });
    return this.objs.length - 1;
  };
  PDFDoc.prototype.set = function (num, dict) { this.objs[num].dict = dict; };
  PDFDoc.prototype.build = function () {
    var chunks = [];
    var ascii = function (s) {
      var b = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xFF;
      return b;
    };
    chunks.push(ascii("%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n"));
    var offsets = [];
    var length = chunks[0].length;
    for (var i = 1; i < this.objs.length; i++) {
      var obj = this.objs[i];
      offsets[i] = length;
      var head = i + " 0 obj\n<< " + obj.dict;
      if (obj.stream) head += " /Length " + obj.stream.length + " >>\nstream\n";
      else head += " >>\n";
      var headBytes = ascii(head);
      chunks.push(headBytes);
      length += headBytes.length;
      if (obj.stream) {
        chunks.push(obj.stream);
        length += obj.stream.length;
        var tail = ascii("\nendstream\nendobj\n");
        chunks.push(tail);
        length += tail.length;
      } else {
        var tail2 = ascii("endobj\n");
        chunks.push(tail2);
        length += tail2.length;
      }
    }
    var xrefAt = length;
    var xref = "xref\n0 " + this.objs.length + "\n0000000000 65535 f \n";
    for (var j = 1; j < this.objs.length; j++) {
      xref += ("0000000000" + offsets[j]).slice(-10) + " 00000 n \n";
    }
    xref += "trailer\n<< /Size " + this.objs.length + " /Root 1 0 R >>\nstartxref\n" +
      xrefAt + "\n%%EOF\n";
    chunks.push(ascii(xref));

    var total = 0;
    chunks.forEach(function (c) { total += c.length; });
    var out = new Uint8Array(total);
    var at = 0;
    chunks.forEach(function (c) { out.set(c, at); at += c.length; });
    return out;
  };

  /* PDF user space is points, the layout is in mm. Everything that reaches
     the page goes through these two. */
  var K = 72 / 25.4;
  function X(mm) { return mm * K; }
  function Y(mm) { return (PAGE_H - mm) * K; }

  function roundPath(x, y, w, h, r) {
    var rr = r * K, k = 0.5523 * rr;
    var x1 = X(x), x2 = X(x + w), yt = Y(y), yb = Y(y + h);
    var p = [];
    p.push((x1 + rr) + " " + yt + " m");
    p.push((x2 - rr) + " " + yt + " l");
    p.push((x2 - rr + k) + " " + yt + " " + x2 + " " + (yt - rr + k) + " " + x2 + " " + (yt - rr) + " c");
    p.push(x2 + " " + (yb + rr) + " l");
    p.push(x2 + " " + (yb + rr - k) + " " + (x2 - rr + k) + " " + yb + " " + (x2 - rr) + " " + yb + " c");
    p.push((x1 + rr) + " " + yb + " l");
    p.push((x1 + rr - k) + " " + yb + " " + x1 + " " + (yb + rr - k) + " " + x1 + " " + (yb + rr) + " c");
    p.push(x1 + " " + (yt - rr) + " l");
    p.push(x1 + " " + (yt - rr + k) + " " + (x1 + rr - k) + " " + yt + " " + (x1 + rr) + " " + yt + " c");
    p.push("h");
    return p.join(" ");
  }

  function circlePath(cx, cy, r) {
    var rr = r * K, k = 0.5523 * rr;
    var x = X(cx), y = Y(cy);
    return (x + rr) + " " + y + " m " +
      (x + rr) + " " + (y + k) + " " + (x + k) + " " + (y + rr) + " " + x + " " + (y + rr) + " c " +
      (x - k) + " " + (y + rr) + " " + (x - rr) + " " + (y + k) + " " + (x - rr) + " " + y + " c " +
      (x - rr) + " " + (y - k) + " " + (x - k) + " " + (y - rr) + " " + x + " " + (y - rr) + " c " +
      (x + k) + " " + (y - rr) + " " + (x + rr) + " " + (y - k) + " " + (x + rr) + " " + y + " c h";
  }

  /* Build one page's content stream. */
  function contentStream(page, fonts, images, usedGids) {
    var ops = [];
    page.cmds.forEach(function (c) {
      if (c.t === "rect") {
        ops.push("q " + rgbOp(c.fill) + " " + n(X(c.x)) + " " + n(Y(c.y + c.h)) + " " +
          n(c.w * K) + " " + n(c.h * K) + " re f Q");
      } else if (c.t === "rrect") {
        ops.push("q " + rgbOp(c.fill) + " " + roundPath(c.x, c.y, c.w, c.h, c.r) + " f Q");
      } else if (c.t === "circle") {
        ops.push("q " + rgbOp(c.fill) + " " + circlePath(c.cx, c.cy, c.r) + " f Q");
      } else if (c.t === "line") {
        ops.push("q " + rgbOp(c.color, true) + " " + n(c.w * K) + " w " + n(X(c.x1)) + " " +
          n(Y(c.y1)) + " m " + n(X(c.x2)) + " " + n(Y(c.y2)) + " l S Q");
      } else if (c.t === "image") {
        var name = images[c.img.src].name;
        var place = n(c.w * K) + " 0 0 " + n(c.h * K) + " " + n(X(c.x)) + " " + n(Y(c.y + c.h));
        if (c.shape === "circle") {
          ops.push("q " + circlePath(c.x + c.w / 2, c.y + c.h / 2, Math.min(c.w, c.h) / 2) +
            " W n " + place + " cm /" + name + " Do Q");
        } else {
          ops.push("q " + place + " cm /" + name + " Do Q");
        }
      } else if (c.t === "text") {
        var st = c.style;
        var size = n(st.size);
        if (c.arabic) {
          var res = fonts.arabic;
          var glyphs = shapeArabic(c.text).filter(function (g) { return AR_CP[g.cp]; });
          /* A letter and the vowel marks sitting on it move together, so the
             marks stay on their letter when the line is turned round. Each
             mark is nudged back over its letter with a TJ offset: without it a
             reader sees a gap and breaks the word in two. */
          var clusters = [];
          glyphs.forEach(function (g) {
            var gid = AR_CP[g.cp];
            usedGids[gid] = AR_TOU[gid] || ("0000" + g.cp.toString(16).toUpperCase()).slice(-4);
            var item = { gid: gid, w: AR_W[g.cp] || 0 };
            if (g.mark && clusters.length) clusters[clusters.length - 1].push(item);
            else clusters.push([item]);
          });
          if (clusters.length) {
            /* The glyphs go down in visual order, left to right: that is how a
               PDF draws a right-to-left line, and it keeps each word in one
               piece so an extractor reads a word, not a letter at a time. */
            clusters.reverse();
            var parts = [];
            clusters.forEach(function (cluster) {
              cluster.forEach(function (item) {
                parts.push("<" + hexBytes([(item.gid >> 8) & 255, item.gid & 255]) + ">");
              });
            });
            ops.push("BT /" + res + " " + size + " Tf " + rgbOp(st.color) + " 0 Tc 1 0 0 1 " +
              n(X(c.x)) + " " + n(Y(c.y)) + " Tm [" + parts.join(" ") + "] TJ ET");
          }
        } else {
          var res2 = fonts.latin[latinKey(st)];
          var bytes = winAnsiBytes(c.text);
          /* Tc is part of the graphics state and survives BT/ET, so every run
             sets it, including back to zero. */
          var head = "BT /" + res2 + " " + size + " Tf " + rgbOp(st.color) + " " + n(st.ls || 0) + " Tc";
          ops.push(head + " 1 0 0 1 " + n(X(c.x)) + " " + n(Y(c.y)) + " Tm <" +
            hexBytes(bytes) + "> Tj ET");
        }
      }
    });
    return ops.join("\n");
  }

  function toUnicodeCMap(gids) {
    var keys = Object.keys(gids).map(Number).sort(function (a, b) { return a - b; });
    var out = ["/CIDInit /ProcSet findresource begin", "12 dict begin", "begincmap",
      "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
      "/CMapName /Adobe-Identity-UCS def", "/CMapType 2 def", "1 begincodespacerange",
      "<0000> <FFFF>", "endcodespacerange"];
    for (var i = 0; i < keys.length; i += 100) {
      var slice = keys.slice(i, i + 100);
      out.push(slice.length + " beginbfchar");
      slice.forEach(function (gid) {
        out.push("<" + hexBytes([(gid >> 8) & 255, gid & 255]) + "> <" + gids[gid] + ">");
      });
      out.push("endbfchar");
    }
    out.push("endcmap", "CMapName currentdict /CMap defineresource pop", "end", "end");
    return out.join("\n");
  }

  function buildPDF(pages, photos) {
    var used = {};
    var needArabic = false;
    pages.forEach(function (page) {
      page.cmds.forEach(function (c) {
        if (c.t !== "text") return;
        if (c.arabic) needArabic = true;
        else used[latinKey(c.style)] = true;
      });
    });
    if (needArabic && !initArabic()) throw new Error("Arabic font data did not load");

    var doc = new PDFDoc();
    var catalog = doc.add("");
    var pagesNum = doc.add("");
    var usedGids = {};
    var images = {};

    /* font resources */
    var fonts = { latin: {}, arabic: null };
    /* The resource name is fixed; the font object itself is written after the
       content streams, because it needs the list of glyphs they used. */
    if (needArabic) fonts.arabic = "FA";
    var fontRefs = [];
    var next = 1;
    Object.keys(PDF_FONT_NAME).forEach(function (key) {
      if (!used[key]) return;
      var name = "F" + next++;
      fonts.latin[key] = name;
      fontRefs.push({ name: name, obj: doc.add("/Type /Font /Subtype /Type1 /BaseFont /" +
        PDF_FONT_NAME[key] + " /Encoding /WinAnsiEncoding") });
    });

    /* image resources */
    Object.keys(photos || {}).forEach(function (src, i) {
      var photo = photos[src];
      var name = "Im" + (i + 1);
      images[src] = { name: name };
      var bytes = b64Bytes(src.split(",")[1]);
      var num = doc.addStream("/Type /XObject /Subtype /Image /Width " + photo.w +
        " /Height " + photo.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode",
        bytes);
      images[src].obj = num;
    });

    /* page content first, so the Arabic font knows which glyphs to map */
    var pageNums = [];
    var contents = pages.map(function (page) {
      return doc.addStream("", null);
    });
    pages.forEach(function (page, i) {
      var stream = contentStream(page, fonts, images, usedGids);
      var bytes = new Uint8Array(stream.length);
      for (var j = 0; j < stream.length; j++) bytes[j] = stream.charCodeAt(j) & 0xFF;
      doc.objs[contents[i]].stream = bytes;
    });

    /* Arabic font objects */
    var arabicRef = 0;
    if (needArabic) {
      var fontFile = doc.addStream("/Length1 " + AR_B64.length, b64Bytes(AR_B64));
      var descriptor = doc.add("/Type /FontDescriptor /FontName /TPCVAA+" + AR.name +
        " /Flags 4 /FontBBox [" + AR.bbox.join(" ") + "] /ItalicAngle 0 /Ascent " + AR.ascent +
        " /Descent " + AR.descent + " /CapHeight " + AR.capHeight + " /StemV 80 /FontFile2 " +
        fontFile + " 0 R");
      var wParts = [];
      Object.keys(usedGids).map(Number).sort(function (a, b) { return a - b; }).forEach(function (gid) {
        wParts.push(gid + " [" + (AR_GID_WIDTH[gid] || 600) + "]");
      });
      var cid = doc.add("/Type /Font /Subtype /CIDFontType2 /BaseFont /TPCVAA+" + AR.name +
        " /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >>" +
        " /FontDescriptor " + descriptor + " 0 R /DW 600 /W [" + wParts.join(" ") + "]" +
        " /CIDToGIDMap /Identity");
      var cmapText = toUnicodeCMap(usedGids);
      var cmapBytes = new Uint8Array(cmapText.length);
      for (var k = 0; k < cmapText.length; k++) cmapBytes[k] = cmapText.charCodeAt(k) & 0xFF;
      var tounicode = doc.addStream("", cmapBytes);
      arabicRef = doc.add("/Type /Font /Subtype /Type0 /BaseFont /TPCVAA+" + AR.name +
        " /Encoding /Identity-H /DescendantFonts [" + cid + " 0 R] /ToUnicode " + tounicode + " 0 R");
      fontRefs.push({ name: "FA", obj: arabicRef });
    }

    var fontDict = fontRefs.map(function (f) { return "/" + f.name + " " + f.obj + " 0 R"; }).join(" ");
    var xobjDict = Object.keys(images).map(function (src) {
      return "/" + images[src].name + " " + images[src].obj + " 0 R";
    }).join(" ");
    var resources = "<< /Font << " + fontDict + " >>" +
      (xobjDict ? " /XObject << " + xobjDict + " >>" : "") +
      " /ProcSet [/PDF /Text /ImageC] >>";

    pages.forEach(function (page, i) {
      pageNums.push(doc.add("/Type /Page /Parent " + pagesNum + " 0 R /MediaBox [0 0 " +
        n(PAGE_W * 72 / 25.4) + " " + n(PAGE_H * 72 / 25.4) + "] /Contents " +
        contents[i] + " 0 R /Resources " + resources));
    });

    doc.set(catalog, "/Type /Catalog /Pages " + pagesNum + " 0 R");
    doc.set(pagesNum, "/Type /Pages /Kids [" + pageNums.map(function (p) { return p + " 0 R"; }).join(" ") +
      "] /Count " + pageNums.length);
    return doc.build();
  }

  /* ----------------------------------------------------------- cv data */

  var LABELS = {
    en: {
      summary: "Professional summary", experience: "Work experience",
      education: "Education", skills: "Skills", languages: "Languages",
      contact: "Contact", page: "Page", of: "of", untitled: "Your name"
    },
    ar: {
      summary: "الملخص المهني", experience: "الخبرة العملية",
      education: "التعليم", skills: "المهارات", languages: "اللغات",
      contact: "بيانات التواصل", page: "صفحة", of: "من", untitled: "الاسم"
    }
  };

  function splitList(value) {
    return String(value || "").split(/[,،;؛\n]/).map(function (s) { return s.trim(); })
      .filter(function (s) { return s; });
  }

  function dates(entry, D) {
    var a = String(entry.start || "").trim();
    var b = String(entry.end || "").trim();
    if (a && b) return a + " – " + b;
    return a || b;
  }

  function prep(doc) {
    var lang = doc.lang === "ar" ? "ar" : "en";
    var p = doc.personal || {};
    var contact = [p.email, p.phone, p.location, p.website]
      .map(function (v) { return String(v || "").trim(); })
      .filter(function (v) { return v; });
    var exp = (doc.experience || []).filter(function (e) {
      return (e.role || e.company || e.bullets || "").trim();
    });
    var edu = (doc.education || []).filter(function (e) {
      return (e.degree || e.school || e.detail || "").trim();
    });
    return {
      lang: lang, rtl: lang === "ar", L: LABELS[lang],
      name: String(p.name || "").trim() || LABELS[lang].untitled,
      title: String(p.title || "").trim(),
      contact: contact, summary: String(doc.summary || "").trim(),
      experience: exp, education: edu,
      skills: splitList(doc.skills), languages: splitList(doc.languages),
      photo: doc.photo && doc.photo.src ? doc.photo : null
    };
  }

  function label(text, D) {
    return D.lang === "en" ? String(text).toUpperCase() : text;
  }

  /* --------------------------------------------------------- classic CV */

  function layoutClassic(D) {
    var M = 20, RIGHT = 190, W = RIGHT - M, TOP = 18, BOTTOM = 280;
    var ACCENT = "#11151c", INK = "#1b2230", MUTED = "#4b5566", RULE = "#c8cedb";
    var dir = D.rtl ? "rtl" : "ltr";
    var body = { font: "serif", size: 9.6, color: INK, lh: 1.38, dir: dir };
    var head = { font: "serif", size: 9.4, bold: true, color: ACCENT, ls: 1.1, dir: dir };

    var f = new Flow(TOP, BOTTOM, function (page, index) {
      if (index > 1) {
        page.put(D.name, M, TOP - 4, { font: "serif", size: 8, color: MUTED, dir: dir });
        page.line(M, TOP - 2, RIGHT, TOP - 2, RULE, 0.3);
      }
    });

    var page = f.page;
    var headRight = RIGHT;
    if (D.photo) {
      page.image(D.photo, RIGHT - 26, TOP, 26, 26, "rect");
      page.line(RIGHT - 26, TOP, RIGHT - 26, TOP + 26, RULE, 0.3);
      headRight = RIGHT - 32;
    }
    var cx = (M + headRight) / 2;
    var y = TOP + 9;
    page.putCenter(D.name, cx, y, { font: "serif", size: 25, bold: true, color: ACCENT, dir: dir });
    if (D.title) {
      y += 7;
      page.putCenter(D.title, cx, y, { font: "serif", size: 11, italic: true, color: MUTED, dir: dir });
    }
    if (D.contact.length) {
      y += 6.4;
      page.putCenter(D.contact.join("  ·  "), cx, y, { font: "serif", size: 9, color: MUTED, dir: dir });
    }
    y += 6;
    page.line(M, y, RIGHT, y, ACCENT, 0.5);
    f.y = y + 9;

    function section(title) {
      f.need(16);
      f.y += 2.6;
      var st = head;
      var w = f.page.put(label(title, D), M, f.y, st);
      f.page.line(M, f.y + 2.2, RIGHT, f.y + 2.2, RULE, 0.3);
      f.y += 7.2;
      return w;
    }

    function bullets(list) {
      list.forEach(function (text) {
        var lines = wrapLines(text, body, W - 5.2);
        f.need(lines.length * body.size * body.lh * PT);
        f.page.put("•", M + 0.4, f.y, { font: "serif", size: 9.6, color: MUTED, dir: dir });
        f.page.para(text, M + 5.2, f.y, W - 5.2, body);
        f.y += lines.length * body.size * body.lh * PT;
      });
    }

    if (D.summary) {
      section(D.L.summary);
      f.y = f.page.para(D.summary, M, f.y, W, body) + 2.4;
    }

    if (D.experience.length) {
      section(D.L.experience);
      D.experience.forEach(function (e) {
        var ds = dates(e, D);
        f.need(16);
        var roleStyle = { font: "serif", size: 10.4, bold: true, color: ACCENT, dir: dir };
        var dw = ds ? f.page.putRight(ds, RIGHT, f.y, { font: "serif", size: 9, italic: true, color: MUTED, dir: dir }) : 0;
        var avail = W - dw - 4;
        wrapLines(e.role || "", roleStyle, avail).forEach(function (line, i) {
          f.page.put(line, M, f.y, roleStyle);
          f.y += 4.9;
        });
        var sub = [e.company, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  ");
        if (sub) {
          wrapLines(sub, { font: "serif", size: 9.4, italic: true, color: MUTED, dir: dir }, W).forEach(function (line) {
            f.page.put(line, M, f.y, { font: "serif", size: 9.4, italic: true, color: MUTED, dir: dir });
            f.y += 4.6;
          });
        }
        var bl = splitBullets(e.bullets);
        if (bl.length) { f.y += 0.4; bullets(bl); }
        f.y += 3;
      });
    }

    if (D.education.length) {
      section(D.L.education);
      D.education.forEach(function (e) {
        var ds = dates(e, D);
        f.need(14);
        var st = { font: "serif", size: 10.2, bold: true, color: ACCENT, dir: dir };
        var dw = ds ? f.page.putRight(ds, RIGHT, f.y, { font: "serif", size: 9, italic: true, color: MUTED, dir: dir }) : 0;
        wrapLines(e.degree || "", st, W - dw - 4).forEach(function (line) {
          f.page.put(line, M, f.y, st);
          f.y += 4.8;
        });
        var sub = [e.school, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  ");
        if (sub) {
          f.page.put(sub, M, f.y, { font: "serif", size: 9.4, italic: true, color: MUTED, dir: dir });
          f.y += 4.6;
        }
        if (e.detail) {
          f.y = f.page.para(e.detail, M, f.y, W, { font: "serif", size: 9.2, color: MUTED, lh: 1.36, dir: dir });
        }
        f.y += 2.8;
      });
    }

    if (D.skills.length) {
      section(D.L.skills);
      f.y = f.page.para(D.skills.join("  ·  "), M, f.y, W, body) + 2.4;
    }
    if (D.languages.length) {
      section(D.L.languages);
      f.y = f.page.para(D.languages.join("  ·  "), M, f.y, W, body);
    }
    return f.pages;
  }

  function splitBullets(text) {
    return String(text || "").split(/\n/).map(function (s) { return s.replace(/^\s*[-•*]\s*/, "").trim(); })
      .filter(function (s) { return s; });
  }

  /* ---------------------------------------------------------- modern CV */

  function layoutModern(D) {
    var SIDE = 64, MX = 76, RIGHT = 194, W = RIGHT - MX;
    var TOP = 20, BOTTOM = 280, STOP = 20, SBOTTOM = 280;
    var ACCENT = "#1a4ed8", INK = "#1b2230", MUTED = "#4b5566", SIDEINK = "#2a3446";
    var dir = D.rtl ? "rtl" : "ltr";
    var body = { font: "sans", size: 9.5, color: INK, lh: 1.42, dir: dir };
    var pad = 12, sw = SIDE - pad * 2;

    var side = new Flow(STOP, SBOTTOM, function (page) {
      page.rect(0, 0, SIDE, PAGE_H, "#eef1f6");
    });
    var main = new Flow(TOP, BOTTOM, null);

    var sy = STOP + 2;
    if (D.photo) {
      side.page.circle(pad + sw / 2, sy + 18, 18, "#dfe5ef");
      side.page.image(D.photo, pad, sy, sw, 36, "circle");
      sy += 44;
    }

    function sideHead(text) {
      if (sy > STOP + 4) sy += 5;
      side.page.put(label(text, D), pad, sy, { font: "sans", size: 8.4, bold: true, color: ACCENT, ls: 0.9, dir: dir });
      sy += 5;
    }
    function sideList(items) {
      items.forEach(function (item) {
        var lines = wrapLines(item, { font: "sans", size: 8.6, color: SIDEINK, dir: dir }, sw - 3.6);
        side.page.rect(pad + 0.2, sy - 1.6, 1.4, 1.4, ACCENT);
        lines.forEach(function (line, i) {
          side.page.put(line, pad + 3.6, sy, { font: "sans", size: 8.6, color: SIDEINK, dir: dir });
          sy += 3.9;
        });
        sy += 0.9;
      });
    }

    if (D.contact.length) {
      sideHead(D.L.contact);
      D.contact.forEach(function (item) {
        var lines = wrapLines(item, { font: "sans", size: 8.1, color: SIDEINK, dir: dir }, sw);
        lines.forEach(function (line) {
          side.page.put(line, pad, sy, { font: "sans", size: 8.1, color: SIDEINK, dir: dir });
          sy += 3.9;
        });
        sy += 0.7;
      });
    }
    if (D.skills.length) { sideHead(D.L.skills); sideList(D.skills); }
    if (D.languages.length) { sideHead(D.L.languages); sideList(D.languages); }

    var y = TOP + 4;
    main.page.put(D.name, MX, y, { font: "sans", size: 26, bold: true, color: "#11151c", dir: dir });
    if (D.title) {
      y += 7.5;
      main.page.put(D.title, MX, y, { font: "sans", size: 11.5, color: ACCENT, dir: dir });
    }
    y += 3.4;
    main.page.rect(MX, y, 16, 0.9, ACCENT);
    main.y = y + 9;

    function section(title) {
      main.need(18);
      main.y += 2.4;
      main.page.put(label(title, D), MX, main.y, { font: "sans", size: 9.6, bold: true, color: ACCENT, ls: 0.9, dir: dir });
      main.y += 2.4;
      main.page.line(MX, main.y, RIGHT, main.y, "#d7dde9", 0.3);
      main.y += 6.2;
    }

    if (D.summary) {
      section(D.L.summary);
      main.y = main.page.para(D.summary, MX, main.y, W, body) + 2;
    }

    function entries(list, titleKey, render) {
      if (!list.length) return;
      section(D.L[titleKey]);
      list.forEach(function (e) {
        var ds = dates(e, D);
        main.need(15);
        var st = { font: "sans", size: 10.3, bold: true, color: "#11151c", dir: dir };
        var dw = ds ? main.page.putRight(ds, RIGHT, main.y, { font: "sans", size: 8.6, color: MUTED, dir: dir }) : 0;
        wrapLines(render.title(e), st, W - dw - 4).forEach(function (line) {
          main.page.put(line, MX, main.y, st);
          main.y += 4.7;
        });
        var sub = render.sub(e);
        if (sub) {
          main.page.put(sub, MX, main.y, { font: "sans", size: 9.2, color: ACCENT, dir: dir });
          main.y += 4.5;
        }
        var bl = splitBullets(e.bullets);
        bl.forEach(function (text) {
          var lines = wrapLines(text, body, W - 4.6);
          main.need(lines.length * body.size * body.lh * PT);
          main.page.put("•", MX, main.y, { font: "sans", size: 9.5, color: ACCENT, dir: dir });
          main.page.para(text, MX + 4.6, main.y, W - 4.6, body);
          main.y += lines.length * body.size * body.lh * PT;
        });
        if (e.detail && !bl.length) {
          main.y = main.page.para(e.detail, MX, main.y, W, { font: "sans", size: 9.2, color: MUTED, lh: 1.4, dir: dir });
        }
        main.y += 3.2;
      });
    }

    entries(D.experience, "experience", {
      title: function (e) { return e.role || ""; },
      sub: function (e) { return [e.company, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  "); }
    });
    entries(D.education, "education", {
      title: function (e) { return e.degree || ""; },
      sub: function (e) { return [e.school, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  "); }
    });

    var pages = [];
    var count = Math.max(side.pages.length, main.pages.length);
    for (var i = 0; i < count; i++) {
      var page = new Page();
      if (side.pages[i]) page.cmds = page.cmds.concat(side.pages[i].cmds);
      else page.rect(0, 0, SIDE, PAGE_H, "#eef1f6");
      if (main.pages[i]) page.cmds = page.cmds.concat(main.pages[i].cmds);
      pages.push(page);
    }
    return pages;
  }

  /* --------------------------------------------------------- compact CV */

  function layoutCompact(D) {
    var M = 15, RIGHT = 195, W = RIGHT - M, TOP = 16, BOTTOM = 283;
    var ACCENT = "#0f766e", INK = "#1b2230", MUTED = "#4b5566";
    var dir = D.rtl ? "rtl" : "ltr";
    var body = { font: "sans", size: 9.1, color: INK, lh: 1.34, dir: dir };
    var GUT = 29;                 /* dates column */
    var CX = M + GUT + 6;         /* content starts here */

    var f = new Flow(TOP, BOTTOM, function (page, index) {
      if (index > 1) {
        page.put(D.name, M, TOP - 4, { font: "sans", size: 7.8, color: MUTED, dir: dir });
        page.line(M, TOP - 2, RIGHT, TOP - 2, "#dfe4ec", 0.3);
      }
    });

    var page = f.page;
    page.rect(0, 0, PAGE_W, 2.4, ACCENT);

    var y = TOP + 8;
    page.put(D.name, M, y, { font: "sans", size: 21, bold: true, color: "#11151c", ls: 0.2, dir: dir });
    if (D.title) {
      y += 6.2;
      page.put(D.title, M, y, { font: "sans", size: 10, color: ACCENT, dir: dir });
    }
    if (D.contact.length) {
      y += 6;
      var lines = wrapLines(D.contact.join("   ·   "), { font: "sans", size: 8.5, color: MUTED, dir: dir }, W);
      lines.forEach(function (line) {
        page.put(line, M, y, { font: "sans", size: 8.5, color: MUTED, dir: dir });
        y += 4;
      });
    }
    f.y = y + 4.5;
    page.line(M, f.y, RIGHT, f.y, "#11151c", 0.5);
    f.y += 8;

    function section(title) {
      f.need(15);
      f.y += 2.2;
      /* the heading sits above the content, with the dates column to its left */
      f.page.rect(CX - 5, f.y - 2.6, 1.8, 1.8, ACCENT);
      f.page.put(label(title, D), CX, f.y, { font: "sans", size: 8.4, bold: true, color: ACCENT, ls: 0.9, dir: dir });
      f.y += 5.4;
    }

    function entry(e, titleText, sub) {
      var ds = dates(e, D);
      f.need(13);
      var y0 = f.y;
      if (ds) {
        wrapLines(ds, { font: "sans", size: 8.1, color: MUTED, dir: dir }, GUT).forEach(function (line, i) {
          f.page.putRight(line, M + GUT, y0 + i * 3.9, { font: "sans", size: 8.1, color: MUTED, dir: dir });
        });
      }
      var st = { font: "sans", size: 9.9, bold: true, color: "#11151c", dir: dir };
      wrapLines(titleText, st, RIGHT - CX).forEach(function (line) {
        f.page.put(line, CX, f.y, st);
        f.y += 4.5;
      });
      if (sub) {
        f.page.put(sub, CX, f.y, { font: "sans", size: 8.8, color: ACCENT, dir: dir });
        f.y += 4.2;
      }
      splitBullets(e.bullets).forEach(function (text) {
        var lines = wrapLines(text, body, RIGHT - CX - 3.4);
        f.need(lines.length * body.size * body.lh * PT);
        f.page.put("•", CX, f.y, { font: "sans", size: 9.1, color: ACCENT, dir: dir });
        f.page.para(text, CX + 3.4, f.y, RIGHT - CX - 3.4, body);
        f.y += lines.length * body.size * body.lh * PT;
      });
      if (e.detail && !splitBullets(e.bullets).length) {
        f.y = f.page.para(e.detail, CX, f.y, RIGHT - CX, { font: "sans", size: 8.8, color: MUTED, lh: 1.34, dir: dir });
      }
      f.y += 2.6;
    }

    if (D.summary) {
      section(D.L.summary);
      f.y = f.page.para(D.summary, CX, f.y, RIGHT - CX, body) + 1.6;
    }
    if (D.experience.length) {
      section(D.L.experience);
      D.experience.forEach(function (e) {
        entry(e, e.role || "",
          [e.company, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  "));
      });
    }
    if (D.education.length) {
      section(D.L.education);
      D.education.forEach(function (e) {
        entry(e, e.degree || "",
          [e.school, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  "));
      });
    }
    if (D.skills.length) {
      section(D.L.skills);
      f.y = f.page.para(D.skills.join("   ·   "), CX, f.y, RIGHT - CX, body) + 1.6;
    }
    if (D.languages.length) {
      section(D.L.languages);
      f.y = f.page.para(D.languages.join("   ·   "), CX, f.y, RIGHT - CX, body);
    }
    return f.pages;
  }

  /* -------------------------------------------------------- academic CV */

  function layoutAcademic(D) {
    var M = 22, RIGHT = 188, W = RIGHT - M, TOP = 20, BOTTOM = 280;
    var ACCENT = "#7c2d12", INK = "#1b2230", MUTED = "#4b5566", RULE = "#c8cedb";
    var dir = D.rtl ? "rtl" : "ltr";
    var body = { font: "serif", size: 9.7, color: INK, lh: 1.44, dir: dir };

    var f = new Flow(TOP, BOTTOM, function (page, index) {
      if (index > 1) {
        page.putCenter(D.name, PAGE_W / 2, TOP - 4, { font: "serif", size: 8, italic: true, color: MUTED, dir: dir });
      }
    });

    var page = f.page;
    var cx = PAGE_W / 2;
    var headW = W;
    if (D.photo) {
      page.image(D.photo, RIGHT - 22, TOP - 2, 22, 22, "rect");
      page.line(RIGHT - 22, TOP - 2, RIGHT - 22, TOP + 20, RULE, 0.3);
    }
    var y = TOP + 10;
    page.putCenter(D.name, cx, y, { font: "serif", size: 20.5, bold: true, color: ACCENT, ls: 0.6, dir: dir });
    if (D.title) {
      y += 6.4;
      page.putCenter(D.title, cx, y, { font: "serif", size: 10.5, italic: true, color: MUTED, dir: dir });
    }
    if (D.contact.length) {
      y += 6;
      wrapLines(D.contact.join("  ·  "), { font: "serif", size: 8.8, color: MUTED, dir: dir }, headW).forEach(function (line) {
        page.putCenter(line, cx, y, { font: "serif", size: 8.8, color: MUTED, dir: dir });
        y += 4.2;
      });
    }
    y += 4;
    page.line(M, y, RIGHT, y, ACCENT, 0.5);
    f.y = y + 10;

    function section(title) {
      f.need(15);
      f.y += 2.4;
      var text = label(title, D);
      var st = { font: "serif", size: 9.2, bold: true, color: ACCENT, ls: 1, dir: dir };
      var w = measure(text, st);
      var x = D.rtl ? RIGHT - w : M;
      f.page.put(text, x, f.y, st);
      var gapStart = D.rtl ? M : M + w + 3;
      var gapEnd = D.rtl ? RIGHT - w - 3 : RIGHT;
      f.page.line(gapStart, f.y - 1.1, gapEnd, f.y - 1.1, RULE, 0.3);
      f.y += 6.4;
    }

    function entry(e, titleText, sub) {
      var ds = dates(e, D);
      f.need(13);
      var st = { font: "serif", size: 10.1, bold: true, color: "#11151c", dir: dir };
      var dw = ds ? f.page.putRight(ds, RIGHT, f.y, { font: "serif", size: 9, italic: true, color: MUTED, dir: dir }) : 0;
      wrapLines(titleText, st, W - dw - 4).forEach(function (line) {
        f.page.put(line, M, f.y, st);
        f.y += 4.9;
      });
      if (sub) {
        f.page.put(sub, M, f.y, { font: "serif", size: 9.4, italic: true, color: MUTED, dir: dir });
        f.y += 4.6;
      }
      splitBullets(e.bullets).forEach(function (text) {
        var lines = wrapLines(text, body, W - 4.8);
        f.need(lines.length * body.size * body.lh * PT);
        f.page.put("–", M, f.y, { font: "serif", size: 9.7, color: MUTED, dir: dir });
        f.page.para(text, M + 4.8, f.y, W - 4.8, body);
        f.y += lines.length * body.size * body.lh * PT;
      });
      if (e.detail && !splitBullets(e.bullets).length) {
        f.y = f.page.para(e.detail, M, f.y, W, { font: "serif", size: 9.3, color: MUTED, lh: 1.4, dir: dir });
      }
      f.y += 3;
    }

    /* Education first: the order an academic CV keeps. */
    if (D.education.length) {
      section(D.L.education);
      D.education.forEach(function (e) {
        entry(e, e.degree || "",
          [e.school, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  "));
      });
    }
    if (D.experience.length) {
      section(D.L.experience);
      D.experience.forEach(function (e) {
        entry(e, e.role || "",
          [e.company, e.location].filter(function (v) { return String(v || "").trim(); }).join("  ·  "));
      });
    }
    if (D.skills.length) {
      section(D.L.skills);
      f.y = f.page.para(D.skills.join("  ·  "), M, f.y, W, body) + 2;
    }
    if (D.languages.length) {
      section(D.L.languages);
      f.y = f.page.para(D.languages.join("  ·  "), M, f.y, W, body);
    }
    return f.pages;
  }

  /* --------------------------------------------------------- assembly */

  var TEMPLATES = {
    classic: layoutClassic, modern: layoutModern,
    compact: layoutCompact, academic: layoutAcademic
  };

  /* An Arabic CV is the same page seen in a mirror: the sidebar, the dates
     column, the bullets and the short last line of every paragraph all sit on
     the other side. Flipping each drawing command does all of that at once,
     and keeps the two renderers on the same coordinates. */
  function mirrorPage(page) {
    page.cmds.forEach(function (c) {
      if (c.t === "rect" || c.t === "rrect" || c.t === "image") {
        c.x = PAGE_W - c.x - c.w;
      } else if (c.t === "circle") {
        c.cx = PAGE_W - c.cx;
      } else if (c.t === "line") {
        c.x1 = PAGE_W - c.x1;
        c.x2 = PAGE_W - c.x2;
      } else if (c.t === "text") {
        c.x = PAGE_W - c.x - c.w;
      }
    });
  }

  function layoutCV(doc) {
    var D = prep(doc);
    var fn = TEMPLATES[doc.template] || layoutClassic;
    var pages = fn(D);
    if (D.rtl) pages.forEach(mirrorPage);
    if (pages.length > 1) {
      var footerStyle = { font: D.lang === "ar" ? "sans" : "sans", size: 7.4, color: "#7c8496", dir: D.rtl ? "rtl" : "ltr" };
      var left = doc.template === "modern" ? 76 : (doc.template === "compact" ? 15 : 20);
      var right = doc.template === "modern" ? 194 : (doc.template === "compact" ? 195 : 190);
      pages.forEach(function (page, i) {
        page.line(left, 288, right, 288, "#dfe4ec", 0.25);
        page.put(D.name, left, 292, footerStyle);
        page.putRight(D.L.page + " " + (i + 1) + " " + D.L.of + " " + pages.length, right, 292, footerStyle);
      });
    }
    return { pages: pages, data: D };
  }

  /* --------------------------------------------------------------- data */

  var STORE = "toolpick.cv.v1";

  var SAMPLE_EN = {
    lang: "en", template: "modern", photo: null, sample: true,
    personal: {
      name: "Omar Khaled", title: "Senior Product Designer",
      email: "omar.khaled@example.com", phone: "+20 100 123 4567",
      location: "Cairo, Egypt", website: "omarkhaled.design"
    },
    summary: "Product designer with eight years in fintech and e-commerce, working from research through to shipped interface. I run discovery with real customers, keep design systems that engineers actually use, and pair closely with front-end teams so what ships matches what was drawn.",
    experience: [
      {
        role: "Senior Product Designer", company: "Nile Payments", location: "Cairo",
        start: "Mar 2021", end: "Present",
        bullets: "Led the redesign of the merchant dashboard used by 40,000 businesses, cutting time to first payout from six screens to two.\nBuilt and documented a 120-component design system in Figma, now the only source for four product teams.\nRan a monthly usability panel of 12 merchants; findings fed directly into the roadmap."
      },
      {
        role: "Product Designer", company: "Souq Retail", location: "Cairo",
        start: "Jul 2018", end: "Feb 2021",
        bullets: "Designed the checkout flow for the mobile web store, lifting completed orders by 14 percent in three months.\nWorked with the accessibility team to bring the basket and payment steps to WCAG 2.1 AA."
      },
      {
        role: "UI Designer", company: "Bright Studio", location: "Alexandria",
        start: "Sep 2016", end: "Jun 2018",
        bullets: "Designed and shipped 20 client sites, from first wireframe to handoff."
      }
    ],
    education: [
      {
        degree: "BSc Computer Science", school: "Alexandria University", location: "Alexandria",
        start: "2012", end: "2016", detail: "Graduated with honours. Final project: an Arabic-first text editor."
      }
    ],
    skills: "Design systems, Prototyping, User research, Usability testing, Figma, HTML and CSS, Accessibility, Design handoff",
    languages: "Arabic (native), English (fluent), French (basic)"
  };

  var SAMPLE_AR = {
    lang: "ar", template: "modern", photo: null, sample: true,
    personal: {
      name: "عمر خالد", title: "مصمم منتجات أول",
      email: "omar.khaled@example.com", phone: "+20 100 123 4567",
      location: "القاهرة، مصر", website: "omarkhaled.design"
    },
    summary: "مصمم منتجات بخبرة ثماني سنوات في المدفوعات الإلكترونية والتجارة، أعمل من البحث مع العملاء حتى تسليم الواجهة. أبني أنظمة تصميم يستخدمها المطورون فعلًا، وأعمل مع فرق الواجهة الأمامية حتى يخرج المنتج مطابقًا للتصميم.",
    experience: [
      {
        role: "مصمم منتجات أول", company: "نايل للمدفوعات", location: "القاهرة",
        start: "مارس 2021", end: "حتى الآن",
        bullets: "قدت إعادة تصميم لوحة التاجر المستخدمة لدى 40 ألف شركة، فقلّت خطوات أول تحويل من ست شاشات إلى شاشتين.\nبنيت نظام تصميم من 120 مكوّنًا ووثّقته، وأصبح المصدر الوحيد لأربعة فرق منتج.\nأدرت جلسة اختبار استخدام شهرية مع 12 تاجرًا، ونتائجها دخلت خطة العمل مباشرة."
      },
      {
        role: "مصمم منتجات", company: "سوق للتجزئة", location: "القاهرة",
        start: "يوليو 2018", end: "فبراير 2021",
        bullets: "صممت مسار الدفع في متجر الهاتف، فارتفعت الطلبات المكتملة 14 بالمئة في ثلاثة أشهر.\nعملت مع فريق إمكانية الوصول للوصول بخطوات السلة والدفع إلى معيار WCAG 2.1 AA."
      },
      {
        role: "مصمم واجهات", company: "استوديو برايت", location: "الإسكندرية",
        start: "سبتمبر 2016", end: "يونيو 2018",
        bullets: "صممت وسلّمت 20 موقعًا للعملاء، من أول رسم تخطيطي حتى التسليم للمطورين."
      }
    ],
    education: [
      {
        degree: "بكالوريوس علوم الحاسب", school: "جامعة الإسكندرية", location: "الإسكندرية",
        start: "2012", end: "2016", detail: "تخرّجت بمرتبة الشرف. مشروع التخرج: محرر نصوص عربي أولًا."
      }
    ],
    skills: "أنظمة التصميم، النماذج الأولية، بحث المستخدم، اختبار الاستخدام، فيجما، HTML و CSS، إمكانية الوصول، تسليم التصميم",
    languages: "العربية (لغة أم)، الإنجليزية (بطلاقة)، الفرنسية (مبتدئ)"
  };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function blankState() {
    return {
      lang: "en", template: "classic", photo: null, sample: false,
      personal: { name: "", title: "", email: "", phone: "", location: "", website: "" },
      summary: "",
      experience: [emptyEntry()],
      education: [emptyEdu()],
      skills: "", languages: ""
    };
  }
  function emptyEntry() { return { role: "", company: "", location: "", start: "", end: "", bullets: "" }; }
  function emptyEdu() { return { degree: "", school: "", location: "", start: "", end: "", detail: "" }; }

  function normalize(raw) {
    var base = blankState();
    if (!raw || typeof raw !== "object") return base;
    var out = {
      lang: raw.lang === "ar" ? "ar" : "en",
      template: TEMPLATES[raw.template] ? raw.template : "classic",
      photo: raw.photo && raw.photo.src ? raw.photo : null,
      sample: !!raw.sample,
      personal: {}, summary: String(raw.summary || ""),
      experience: [], education: [],
      skills: String(raw.skills || ""), languages: String(raw.languages || "")
    };
    ["name", "title", "email", "phone", "location", "website"].forEach(function (k) {
      out.personal[k] = String((raw.personal || {})[k] || "");
    });
    (Array.isArray(raw.experience) ? raw.experience : []).forEach(function (e) {
      out.experience.push({
        role: String(e.role || ""), company: String(e.company || ""),
        location: String(e.location || ""), start: String(e.start || ""),
        end: String(e.end || ""), bullets: String(e.bullets || "")
      });
    });
    (Array.isArray(raw.education) ? raw.education : []).forEach(function (e) {
      out.education.push({
        degree: String(e.degree || ""), school: String(e.school || ""),
        location: String(e.location || ""), start: String(e.start || ""),
        end: String(e.end || ""), detail: String(e.detail || "")
      });
    });
    if (!out.experience.length) out.experience.push(emptyEntry());
    if (!out.education.length) out.education.push(emptyEdu());
    return out;
  }

  function stored() {
    try {
      var raw = localStorage.getItem(STORE);
      return raw ? normalize(JSON.parse(raw)) : null;
    } catch (e) { return null; }
  }

  /* ------------------------------------------------------------- the UI */

  var state = null;
  var els = {};
  var saveTimer = null;

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value : "";
  }

  function entryNode(kind, entry, index) {
    var wrap = document.createElement("div");
    wrap.className = "cv-entry";
    wrap.setAttribute("data-kind", kind);

    var head = document.createElement("div");
    head.className = "cv-entry__head";
    var name = document.createElement("span");
    name.className = "cv-entry__name";
    head.appendChild(name);

    var tools = document.createElement("span");
    tools.className = "cv-entry__tools";
    [["up", "↑", "Move up"], ["down", "↓", "Move down"], ["del", "✕", "Remove"]].forEach(function (spec) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-act", spec[0]);
      b.setAttribute("aria-label", spec[2]);
      b.textContent = spec[1];
      tools.appendChild(b);
    });
    head.appendChild(tools);
    wrap.appendChild(head);

    function field(key, labelText, opts) {
      var o = opts || {};
      var label = document.createElement("label");
      label.className = o.half ? "cv-half" : "";
      label.textContent = labelText;
      var input;
      if (o.area) {
        input = document.createElement("textarea");
        input.rows = o.rows || 3;
      } else {
        input = document.createElement("input");
        input.type = "text";
      }
      input.setAttribute("data-f", key);
      input.value = entry[key] || "";
      if (o.placeholder) input.placeholder = o.placeholder;
      label.appendChild(input);
      return label;
    }

    if (kind === "exp") {
      wrap.appendChild(field("role", "Job title", { placeholder: "Senior Product Designer" }));
      wrap.appendChild(field("company", "Company", { placeholder: "Nile Payments" }));
      var row = document.createElement("div");
      row.className = "cv-row2";
      row.appendChild(field("start", "Start", { half: true, placeholder: "Mar 2021" }));
      row.appendChild(field("end", "End", { half: true, placeholder: "Present" }));
      wrap.appendChild(row);
      wrap.appendChild(field("location", "Location", { placeholder: "Cairo" }));
      wrap.appendChild(field("bullets", "Bullet points, one per line", { area: true, rows: 3 }));
    } else {
      wrap.appendChild(field("degree", "Degree", { placeholder: "BSc Computer Science" }));
      wrap.appendChild(field("school", "School or university", { placeholder: "Alexandria University" }));
      var row2 = document.createElement("div");
      row2.className = "cv-row2";
      row2.appendChild(field("start", "Start", { half: true, placeholder: "2012" }));
      row2.appendChild(field("end", "End", { half: true, placeholder: "2016" }));
      wrap.appendChild(row2);
      wrap.appendChild(field("location", "Location", { placeholder: "Alexandria" }));
      wrap.appendChild(field("detail", "Notes (optional)", { area: true, rows: 2 }));
    }

    wrap.setAttribute("data-index", index);
    return wrap;
  }

  function renderEntries(kind) {
    var host = document.getElementById(kind === "exp" ? "tpcv-exp" : "tpcv-edu");
    var list = kind === "exp" ? state.experience : state.education;
    host.innerHTML = "";
    list.forEach(function (entry, i) { host.appendChild(entryNode(kind, entry, i)); });
    renumber(kind);
  }

  function renumber(kind) {
    var host = document.getElementById(kind === "exp" ? "tpcv-exp" : "tpcv-edu");
    var word = kind === "exp" ? "Role" : "Education";
    Array.prototype.forEach.call(host.querySelectorAll(".cv-entry"), function (node, i) {
      node.querySelector(".cv-entry__name").textContent = word + " " + (i + 1);
    });
  }

  function readEntries(kind) {
    var host = document.getElementById(kind === "exp" ? "tpcv-exp" : "tpcv-edu");
    var out = [];
    Array.prototype.forEach.call(host.querySelectorAll(".cv-entry"), function (node) {
      var entry = {};
      Array.prototype.forEach.call(node.querySelectorAll("[data-f]"), function (input) {
        entry[input.getAttribute("data-f")] = input.value;
      });
      out.push(entry);
    });
    return out;
  }

  function readForm() {
    state.personal = {
      name: val("tpcv-name"), title: val("tpcv-title"), email: val("tpcv-email"),
      phone: val("tpcv-phone"), location: val("tpcv-loc"), website: val("tpcv-web")
    };
    state.summary = val("tpcv-summary");
    state.skills = val("tpcv-skills");
    state.languages = val("tpcv-langs");
    state.experience = readEntries("exp");
    state.education = readEntries("edu");
  }

  function fillForm() {
    document.getElementById("tpcv-name").value = state.personal.name;
    document.getElementById("tpcv-title").value = state.personal.title;
    document.getElementById("tpcv-email").value = state.personal.email;
    document.getElementById("tpcv-phone").value = state.personal.phone;
    document.getElementById("tpcv-loc").value = state.personal.location;
    document.getElementById("tpcv-web").value = state.personal.website;
    document.getElementById("tpcv-summary").value = state.summary;
    document.getElementById("tpcv-skills").value = state.skills;
    document.getElementById("tpcv-langs").value = state.languages;
    document.getElementById("tpcv-lang").value = state.lang;
    var radio = document.querySelector('input[name="tpcv-template"][value="' + state.template + '"]');
    if (radio) radio.checked = true;
    renderEntries("exp");
    renderEntries("edu");
    paintPhoto();
  }

  function paintPhoto() {
    var box = document.getElementById("tpcv-photo-preview");
    var clear = document.getElementById("tpcv-photo-clear");
    if (!box) return;
    if (state.photo && state.photo.src) {
      box.innerHTML = "";
      var img = document.createElement("img");
      img.src = state.photo.src;
      img.alt = "Photo";
      box.appendChild(img);
      box.hidden = false;
      clear.hidden = false;
    } else {
      box.innerHTML = "";
      box.hidden = true;
      clear.hidden = true;
    }
  }

  function setStatus(message, tone) {
    if (!els.status) return;
    els.status.textContent = message || "";
    els.status.className = "cv-status" + (tone ? " cv-status--" + tone : "");
  }

  function render() {
    var out = layoutCV(state);
    els.preview.innerHTML = out.pages.map(svgPage).join("");
    var n = out.pages.length;
    els.pages.textContent = n === 1 ? "1 page" : n + " pages";
    els.pages.className = "cv-pill" + (n > 1 ? " cv-pill--warn" : "");
  }

  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      saveTimer = null;
      try {
        if (state.sample) { localStorage.removeItem(STORE); return; }
        localStorage.setItem(STORE, JSON.stringify(state));
        setStatus("Saved in this browser.");
      } catch (e) {
        setStatus("Could not save: this browser's storage is full or blocked. The CV still works, but a refresh will lose it.", "bad");
      }
    }, 400);
  }

  function fileName() {
    var base = String(state.personal.name || "").trim().replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, "-");
    if (!base) base = "cv";
    return base + "-CV.pdf";
  }

  function exportPDF() {
    var out = layoutCV(state);
    var photos = {};
    if (state.photo && state.photo.src) {
      photos[state.photo.src] = { w: state.photo.w || 420, h: state.photo.h || 420 };
    }
    var bytes = buildPDF(out.pages, photos);
    return new Blob([bytes], { type: "application/pdf" });
  }

  function download() {
    var blob;
    try {
      blob = exportPDF();
    } catch (e) {
      setStatus("Could not build the PDF: " + (e && e.message ? e.message : "unknown error") + ".", "bad");
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    setStatus("PDF saved: " + fileName() + " (" + Math.round(blob.size / 1024) + " KB, " +
      (layoutCV(state).pages.length === 1 ? "1 page" : layoutCV(state).pages.length + " pages") +
      "). Text in it is selectable and searchable.");
  }

  /* ------------------------------------------------------------- photo */

  function takePhoto(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      setStatus("That file is not an image. Pick a JPG or PNG.", "bad");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 420;
        var canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size, size);
        var s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        state.photo = { src: canvas.toDataURL("image/jpeg", 0.86), w: size, h: size };
        state.sample = false;
        paintPhoto();
        render();
        save();
        setStatus("Photo added. It is cropped to a square and kept in this browser only.");
      };
      img.onerror = function () { setStatus("That image could not be read. Try another file.", "bad"); };
      img.src = reader.result;
    };
    reader.onerror = function () { setStatus("That file could not be read.", "bad"); };
    reader.readAsDataURL(file);
  }

  /* ------------------------------------------------------------ wiring */

  function applySample(lang) {
    state = clone(lang === "ar" ? SAMPLE_AR : SAMPLE_EN);
    fillForm();
    render();
  }

  function moveEntry(button, step) {
    var node = button.closest(".cv-entry");
    if (!node) return;
    var host = node.parentNode;
    var sibling = step < 0 ? node.previousElementSibling : node.nextElementSibling;
    if (!sibling) return;
    if (step < 0) host.insertBefore(node, sibling);
    else host.insertBefore(sibling, node);
    renumber(node.getAttribute("data-kind"));
    readForm();
    render();
    save();
    var moved = host.querySelector('[data-index="' + node.getAttribute("data-index") + '"]');
    if (moved) {
      var again = moved.querySelector('[data-act="' + (step < 0 ? "up" : "down") + '"]');
      if (again) again.focus();
    }
  }

  function init() {
    els.preview = document.getElementById("tpcv-preview");
    els.pages = document.getElementById("tpcv-pages");
    els.status = document.getElementById("tpcv-status");
    if (!els.preview) return;

    initArabic();

    var saved = stored();
    state = saved || clone(SAMPLE_EN);
    fillForm();
    render();
    setStatus(saved
      ? "Loaded the copy saved in this browser."
      : "This is a finished example. Change any field to make it yours.");

    var form = document.getElementById("tpcv-form");
    form.addEventListener("input", function () {
      if (state.sample) { state.sample = false; }
      readForm();
      render();
      save();
    });
    document.querySelector(".cv-tpls").addEventListener("change", function (event) {
      if (event.target && event.target.name === "tpcv-template") {
        state.template = event.target.value;
        state.sample = false;
        render();
        save();
      }
    });

    document.getElementById("tpcv-lang").addEventListener("change", function () {
      var lang = this.value === "ar" ? "ar" : "en";
      if (state.sample) { applySample(lang); save(); return; }
      state.lang = lang;
      render();
      save();
    });

    document.getElementById("tpcv-exp-add").addEventListener("click", function () {
      state.sample = false;
      var host = document.getElementById("tpcv-exp");
      var index = host.querySelectorAll(".cv-entry").length;
      host.appendChild(entryNode("exp", emptyEntry(), index));
      renumber("exp");
      readForm();
      render();
      save();
      var last = host.querySelector(".cv-entry:last-child input");
      if (last) last.focus();
    });

    document.getElementById("tpcv-edu-add").addEventListener("click", function () {
      state.sample = false;
      var host = document.getElementById("tpcv-edu");
      var index = host.querySelectorAll(".cv-entry").length;
      host.appendChild(entryNode("edu", emptyEdu(), index));
      renumber("edu");
      readForm();
      render();
      save();
      var last = host.querySelector(".cv-entry:last-child input");
      if (last) last.focus();
    });

    form.addEventListener("click", function (event) {
      var button = event.target.closest("[data-act]");
      if (!button) return;
      event.preventDefault();
      var act = button.getAttribute("data-act");
      if (act === "up") moveEntry(button, -1);
      else if (act === "down") moveEntry(button, 1);
      else if (act === "del") {
        var node = button.closest(".cv-entry");
        var host = node.parentNode;
        if (host.querySelectorAll(".cv-entry").length === 1) {
          Array.prototype.forEach.call(node.querySelectorAll("[data-f]"), function (input) { input.value = ""; });
        } else {
          host.removeChild(node);
        }
        renumber(node.getAttribute("data-kind"));
        state.sample = false;
        readForm();
        render();
        save();
      }
    });

    document.getElementById("tpcv-photo").addEventListener("change", function () {
      takePhoto(this.files && this.files[0]);
      this.value = "";
    });
    document.getElementById("tpcv-photo-clear").addEventListener("click", function () {
      state.photo = null;
      paintPhoto();
      render();
      save();
    });

    document.getElementById("tpcv-pdf").addEventListener("click", download);

    document.getElementById("tpcv-blank").addEventListener("click", function () {
      state = blankState();
      fillForm();
      render();
      save();
      setStatus("Blank CV. Everything you type is saved in this browser.");
    });

    document.getElementById("tpcv-clear").addEventListener("click", function () {
      if (!window.confirm("Clear the CV and the copy saved in this browser? This cannot be undone.")) return;
      try { localStorage.removeItem(STORE); } catch (e) { /* nothing to clear */ }
      state = blankState();
      fillForm();
      render();
      setStatus("Cleared. Nothing is stored in this browser now.");
    });

    window.addEventListener("beforeunload", function () {
      if (saveTimer) {
        clearTimeout(saveTimer);
        try { if (!state.sample) localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* full */ }
      }
    });

    /* A small hook so the page can be driven from a test or a console. */
    window.TPCV = {
      state: function () { return state; },
      render: render,
      layout: function () { return layoutCV(state); },
      exportPDF: exportPDF,
      download: download,
      sample: applySample
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

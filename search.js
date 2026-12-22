/* ToolPick — search.js
   Fuzzy matching for the site's one search box.

   tools.js owns the box: the grid filter on the home page, the dropdown on every
   other page, and the word search that needs the start of a word, so "word"
   never matches "password". This file answers the other half of what people
   type. It builds a Fuse.js index over each tool's name and one-line
   description from window.TOOLPICK_TOOLS, which tools.js already publishes, so
   there is no index download and no request of its own. tools.js calls
   ToolPickFuzzy.rank() and gets its own matches back, topped up to five: a
   misspelt word ("resiz", "convrt") and a word in Arabic ("ضغط", "حاسبة") both
   find the tool they mean.

   Fuse.js 7.5.0, Apache-2.0, vendored at vendor/fuse.min.mjs with its licence
   beside it. If this file or that module fails to load, tools.js still answers
   with its word search, so the box never breaks. */
import Fuse from "./vendor/fuse.min.mjs";

var TOP_UP = 5;          /* tools.js shows five rows, so top the list up to five */
var MIN_FUZZY = 3;       /* shorter than this is not fuzzed: "tv" would match anything */
/* Fuse's threshold (0.4 below) is the per-field rule: how far a word may be from
   the text and still count as a match. Its final score across the two keys can
   land above that, and a real hit sits under about 0.45 while the next thing
   along starts at 0.55. Only a match better than this is worth a row, so
   "resiz" shows the resizer instead of five tools that share two letters. */
var SHOW_MAX = 0.5;
var ARABIC = /[\u0600-\u06FF]/;

/* Arabic words for the things this site does, mapped to the English words the
   catalogue actually uses, so an Arabic search runs against the same index.
   Each value is a list of alternatives: any one of them may match, and every
   word the visitor typed still has to be accounted for. */
var ARABIC_WORDS = {
  "صورة": ["image", "picture", "photo"],
  "صور": ["image", "picture", "photo"],
  "ضغط": ["compress", "compression", "pressure"],
  "تصغير": ["shrink", "smaller", "resize"],
  "تكبير": ["resize", "scale"],
  "حجم": ["size", "resize", "storage"],
  "مقاس": ["size", "resize", "dimensions"],
  "أبعاد": ["dimensions", "width", "height"],
  "عرض": ["width"],
  "ارتفاع": ["height"],
  "قص": ["crop", "cut"],
  "تدوير": ["rotate"],
  "قلب": ["flip", "reverse"],
  "علامة مائية": ["watermark"],
  "لون": ["color", "colour"],
  "ألوان": ["color", "colour"],
  "تحويل": ["convert", "converter"],
  "صيغة": ["format", "convert"],
  "دمج": ["merge", "join"],
  "تقسيم": ["split", "divide"],
  "شبكة": ["grid", "splitter"],
  "فافيكون": ["favicon", "icon"],
  "أيقونة": ["icon", "favicon"],
  "ميم": ["meme"],
  "باركود": ["barcode"],
  "رمز": ["qr", "code", "barcode"],
  "كود": ["qr", "code"],
  "كلمة السر": ["password"],
  "كلمة المرور": ["password"],
  "باسورد": ["password"],
  "عبارة المرور": ["passphrase"],
  "عبارة السر": ["passphrase"],
  "قوة": ["strength"],
  "نص": ["text"],
  "نصوص": ["text"],
  "كلمة": ["word"],
  "كلمات": ["words", "word"],
  "حرف": ["character", "letter"],
  "حروف": ["characters", "letters"],
  "عد": ["count"],
  "عدد": ["count", "number"],
  "حساب": ["count", "calculator"],
  "تكرار": ["duplicate", "frequency", "repeat"],
  "مكرر": ["duplicate"],
  "عكس": ["reverse"],
  "ترتيب": ["sort", "order"],
  "فرز": ["sort"],
  "مسافات": ["spaces", "whitespace"],
  "فراغات": ["spaces", "whitespace"],
  "حذف": ["remove"],
  "استبدال": ["replace"],
  "بحث": ["find", "search"],
  "سطر": ["line"],
  "أسطر": ["lines"],
  "قائمة": ["list"],
  "لوريم": ["lorem", "ipsum"],
  "مورس": ["morse"],
  "أرقام": ["numbers", "numerals"],
  "رقم": ["number"],
  "مقلوب": ["palindrome", "reverse"],
  "قراءة": ["readability", "reading"],
  "وصفة": ["recipe"],
  "سعر": ["price", "cost"],
  "تكلفة": ["cost", "price"],
  "راتب": ["salary", "pay"],
  "كهرباء": ["electricity", "energy"],
  "تحميل": ["download"],
  "سرعة": ["speed", "pace"],
  "وتيرة": ["pace"],
  "نبض": ["heart", "rate"],
  "دهون": ["fat", "body"],
  "درجة": ["grade"],
  "درجات": ["grade", "grades"],
  "دهان": ["paint"],
  "بلاط": ["tile", "tiles"],
  "عمر": ["age"],
  "سن": ["age"],
  "حيوان": ["pet", "dog", "cat"],
  "قطة": ["cat", "pet"],
  "كلب": ["dog", "pet"],
  "عربي": ["arabic"],
  "عربية": ["arabic"],
  "تفريغ": ["ocr", "extract", "text"],
  "استخراج": ["extract", "ocr"],
  "وورد": ["word", "docx"],
  "حاسبة": ["calculator"],
  "نسبة": ["percentage", "percent", "ratio"],
  "مئوية": ["percentage", "percent"],
  "ضريبة": ["vat", "tax"],
  "قرض": ["loan"],
  "رهن": ["mortgage"],
  "فائدة": ["interest"],
  "سعرات": ["calorie", "calories"],
  "كالوري": ["calorie", "calories"],
  "حمل": ["pregnancy", "date"],
  "ولادة": ["pregnancy", "date"],
  "معدل": ["gpa", "rate"],
  "ساعات": ["hours", "time"],
  "وقت": ["time"],
  "ساعة": ["clock", "time", "hour"],
  "علمي": ["scientific"],
  "عشوائي": ["random"],
  "توقيت": ["timer", "stopwatch", "time"],
  "روماني": ["roman"],
  "بقشيش": ["tip"],
  "إكرامية": ["tip"],
  "فاتورة": ["invoice", "bill"],
  "عملة": ["currency", "exchange"],
  "عملات": ["currency", "currencies"],
  "صرف": ["exchange", "currency"],
  "تاريخ": ["date"],
  "وحدات": ["unit", "units"],
  "طول": ["length"],
  "وزن": ["weight"],
  "حرارة": ["temperature"],
  "مسافة": ["miles", "distance"],
  "لتر": ["liters", "litres"],
  "جالون": ["gallons"],
  "مساحة": ["square", "area"],
  "بيانات": ["data", "storage"],
  "تخزين": ["storage", "data"],
  "طاقة": ["energy"],
  "وقود": ["fuel"],
  "بنزين": ["fuel", "petrol"],
  "خصم": ["discount"],
  "كتابة": ["typing"],
  "اختبار": ["test"],
  "ملف": ["file"],
  "ملفات": ["files"],
  "مستند": ["document"],
  "صغير": ["small", "shrink"],
  "جودة": ["quality"],
  "ترميز": ["encode", "base64"],
  "فك": ["decode"],
  "قصير": ["short", "slug"],
  "رابط": ["url", "slug", "link"],
  "حروف كبيرة": ["upper", "case"],
  "حروف صغيرة": ["lower", "case"]
};

/* Arabic names people say as two words for one thing. These are replaced before
   the query is split into words, so "كلمة السر" reaches "password" as one term
   instead of "word" and a leftover. */
var ARABIC_PHRASES = {
  "كلمة السر": "password",
  "كلمة المرور": "password",
  "عبارة المرور": "passphrase",
  "عبارة السر": "passphrase",
  "عد تنازلي": "countdown",
  "منطقة زمنية": "time zone",
  "توقيت عالمي": "world clock",
  "سيرة ذاتية": "cv",
  "بي دي اف": "pdf",
  "ساعة إيقاف": "stopwatch",
  "علامة مائية": "watermark",
  "نسبة مئوية": "percentage"
};

/* Arabic spelling wobbles: hamza forms, ta marbuta, alef maqsura, harakat and
   the tatweel. Fold both the word list and the query the same way. */
function fold(value) {
  return String(value || "")
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/\u0624/g, "\u0648")
    .replace(/\u0626/g, "\u064A");
}

var PHRASES = {};
Object.keys(ARABIC_PHRASES).forEach(function (key) {
  PHRASES[fold(key)] = ARABIC_PHRASES[key];
});

var WORDS = {};
Object.keys(ARABIC_WORDS).forEach(function (key) {
  WORDS[fold(key)] = ARABIC_WORDS[key];
});

/* "الضغط", "وبالضغط", "للصور": the same word behind the article and the
   prepositions people glue to the front of it. */
function arabicForms(token) {
  var queue = [token];
  var out = [];
  var seen = {};
  while (queue.length) {
    var word = queue.shift();
    if (!word || seen[word]) continue;
    seen[word] = true;
    if (word.length > 1) out.push(word);
    if (word.slice(0, 2) === "\u0627\u0644") queue.push(word.slice(2));            /* ال */
    if (word.slice(0, 2) === "\u0644\u0644") queue.push("\u0627" + word.slice(1)); /* لل */
    if (/^[\u0648\u0628\u0643\u0641\u0644]/.test(word)) queue.push(word.slice(1)); /* و ب ك ف ل */
    if (word.slice(-2) === "\u0647\u0627") queue.push(word.slice(0, -2));          /* ...ها */
  }
  return out;
}

function arabicAlternatives(token) {
  var terms = [];
  arabicForms(token).forEach(function (form) {
    var found = WORDS[form];
    if (!found) return;
    found.forEach(function (term) {
      if (terms.indexOf(term) === -1) terms.push(term);
    });
  });
  return terms;
}

/* The query as groups of alternatives: one group per word the visitor typed, and
   every group has to be matched by the same tool. */
function groupsOf(query) {
  var text = fold(String(query || "").toLowerCase());
  Object.keys(PHRASES).forEach(function (phrase) {
    if (text.indexOf(phrase) === -1) return;
    text = text.split(phrase).join(" " + PHRASES[phrase] + " ");
  });
  var pieces = text.split(/[^a-z0-9\u0600-\u06FF]+/).filter(Boolean);
  var groups = [];
  pieces.forEach(function (piece) {
    if (ARABIC.test(piece)) {
      var terms = arabicAlternatives(piece);
      if (terms.length) groups.push(terms);   /* an Arabic word we do not know adds nothing */
      return;
    }
    groups.push([piece]);
  });
  return groups;
}

var engine = null;
var list = null;
var bySlug = {};

/* How far a word may be from the text and still count as a match: one letter
   wrong in a five-letter word, and less for a longer one. The word may sit
   anywhere in a description, which is long and would otherwise only match a
   word typed at its start. */
var THRESHOLD = 0.45;
/* Two matches that are 0.4 apart are not equally good, so only the ones close to
   the best are worth a row: "قرض" shows the loan calculator, not four tools that
   happen to contain "load". */
var BAND = 0.15;

function fuseOptions(key) {
  return {
    includeScore: true,
    threshold: THRESHOLD,
    ignoreLocation: true,
    minMatchCharLength: 2,
    keys: [key]
  };
}

function build(tools) {
  var source = tools || window.TOOLPICK_TOOLS || [];
  if (engine && list === source) return engine;
  if (!source.length) return null;
  list = source;
  bySlug = {};
  list.forEach(function (tool) {
    bySlug[tool.s] = tool;
  });
  /* Two indexes over the same list: the name and the one-line description.
     Keeping them apart is what lets a word be judged on the field it actually
     hit, instead of being averaged against the field it does not appear in. */
  engine = {
    name: new Fuse(list, fuseOptions("n")),
    desc: new Fuse(list, fuseOptions("d"))
  };
  return engine;
}

/* The best score a word gets on a tool's name or on its description. */
function scoreFor(term) {
  var best = {};
  engine.name.search(term).forEach(function (hit) {
    best[hit.item.s] = hit.score;
  });
  engine.desc.search(term).forEach(function (hit) {
    if (best[hit.item.s] === undefined || hit.score < best[hit.item.s]) best[hit.item.s] = hit.score;
  });
  return best;
}

/* A one- or two-letter word is not fuzzed: it is a plain substring test. */
function literal(term) {
  var best = {};
  list.forEach(function (tool) {
    var name = String(tool.n || "").toLowerCase();
    var desc = String(tool.d || "").toLowerCase();
    if (name.indexOf(term) > -1 || desc.indexOf(term) > -1) best[tool.s] = 0;
  });
  return best;
}

/* tools.js passes its own word matches in; they keep their order and their
   ranking, and the fuzzy ones only fill the list up to five. A tool has to be
   close to every word the visitor typed, so "convrt csv" finds the one tool
   that is about both. */
function rank(query, wordMatches, tools) {
  var merged = (wordMatches || []).slice();
  if (merged.length >= TOP_UP) return merged;
  if (!build(tools)) return merged;
  var groups = groupsOf(query);
  if (!groups.length) return merged;

  var tally = {};
  groups.forEach(function (alternatives) {
    var best = {};
    alternatives.forEach(function (term) {
      var scores = term.length < MIN_FUZZY ? literal(term) : scoreFor(term);
      Object.keys(scores).forEach(function (slug) {
        var score = scores[slug];
        if (score > THRESHOLD) return;
        if (best[slug] === undefined || score < best[slug]) best[slug] = score;
      });
    });
    Object.keys(best).forEach(function (slug) {
      var row = tally[slug];
      if (!row) row = tally[slug] = { matched: 0, score: 0 };
      row.matched += 1;
      row.score += best[slug];
    });
  });

  var found = [];
  Object.keys(tally).forEach(function (slug) {
    if (tally[slug].matched === groups.length) found.push({ slug: slug, score: tally[slug].score });
  });
  found.sort(function (a, b) {
    if (a.score !== b.score) return a.score - b.score;
    return String(bySlug[a.slug].n).localeCompare(String(bySlug[b.slug].n));
  });
  if (found.length) {
    var cut = found[0].score + BAND;
    found = found.filter(function (row) {
      return row.score <= cut;
    });
  }

  var seen = {};
  merged.forEach(function (tool) {
    seen[tool.s] = true;
  });
  for (var i = 0; i < found.length && merged.length < TOP_UP; i++) {
    if (seen[found[i].slug]) continue;
    var tool = bySlug[found[i].slug];
    if (!tool) continue;
    seen[found[i].slug] = true;
    merged.push(tool);
  }
  return merged;
}

window.ToolPickFuzzy = { rank: rank, groups: groupsOf, build: build };

export { rank, groupsOf };

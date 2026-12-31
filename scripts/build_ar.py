#!/usr/bin/env python3
"""ToolPick Arabic build.

Takes the English tool pages and writes the Arabic version of each one under
ar/<slug>/index.html. The tool itself is copied untouched: only text, direction,
metadata and links change. Translations live in ar/strings/*.json, keyed by the
exact English string, so a string that is not in the file stays as it is and the
--check run lists it.

Usage:
  python3 scripts/build_ar.py            # write the Arabic pages
  python3 scripts/build_ar.py --check    # report what is still in English
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://toolpickhq.github.io'
STRINGS = os.path.join(ROOT, 'ar', 'strings')

# The 21 tools that have an Arabic page, in catalogue order of importance.
SLUGS = [
    'qr-code-generator', 'barcode-generator', 'password-generator', 'compress-pdf', 'merge-pdf', 'jpg-to-pdf',
    'currency-converter', 'scientific-calculator', 'pdf-to-jpg', 'countdown-timer',
    'word-counter', 'word-to-pdf', 'image-compressor', 'bmi-calculator',
    'percentage-calculator', 'image-resizer', 'age-calculator', 'unit-converter',
    'gpa-calculator', 'arabic-ocr', 'arabic-pdf-to-text', 'arabic-ocr-compared',
]

TEXT_ATTRS = ('placeholder', 'aria-label', 'title', 'alt', 'data-label')


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return f.read()


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8') as f:
        f.write(text)


def load_strings():
    common = json.load(open(os.path.join(STRINGS, 'common.json'), encoding='utf-8'))
    pages = {}
    for slug in SLUGS:
        path = os.path.join(STRINGS, slug + '.json')
        if not os.path.exists(path):
            pages[slug] = {'meta': {}, 'strings': {}, 'js': {}, 'related': []}
        else:
            pages[slug] = json.load(open(path, encoding='utf-8'))
    return common, pages


def esc(text):
    return html.escape(text, quote=False)


def split_blocks(doc):
    """Split a page into (is_code, text) chunks so script/style bodies are skipped."""
    chunks = []
    pos = 0
    for m in re.finditer(r'<(script|style)\b[^>]*>.*?</\1>', doc, re.S):
        chunks.append((False, doc[pos:m.start()]))
        chunks.append((True, doc[m.start():m.end()]))
        pos = m.end()
    chunks.append((False, doc[pos:]))
    return chunks


def translate_markup(doc, table):
    """Replace text nodes and a few attributes by exact match against the table."""
    out = []
    for is_code, chunk in split_blocks(doc):
        if is_code:
            out.append(chunk)
            continue

        def text_repl(m):
            raw = m.group(1)
            lead = raw[:len(raw) - len(raw.lstrip())]
            trail = raw[len(raw.rstrip()):]
            core = raw.strip()
            if not core:
                return m.group(0)
            ar = table.get(html.unescape(core))
            return '>' + lead + (esc(ar) if ar else core) + trail + '<'

        chunk = re.sub(r'>([^<>]+)<', text_repl, chunk)
        for attr in TEXT_ATTRS:
            def attr_repl(m, attr=attr):
                raw = m.group(2)
                ar = table.get(html.unescape(raw))
                return '%s="%s"' % (attr, esc(ar)) if ar else m.group(0)
            chunk = re.sub(r'(\b%s)="([^"]*)"' % attr, attr_repl, chunk)
        out.append(chunk)
    return ''.join(out)


def translate_scripts(doc, table):
    """Swap user-facing string literals inside the inline scripts.

    Only a whole quoted literal is replaced, never the text between two of them,
    so a table entry like ", " can translate join(', ') without touching the
    comma between two arguments.
    """
    if not table:
        return doc
    out = []
    for is_code, chunk in split_blocks(doc):
        if is_code and chunk.startswith('<script') and 'application/ld+json' not in chunk[:60]:
            def single(m):
                body = m.group(1)
                ar = table.get(body)
                return "'" + (ar if ar else body) + "'"

            def double(m):
                body = m.group(1)
                ar = table.get(body)
                return '"' + (ar if ar else body) + '"'

            chunk = re.sub(r"'((?:\\.|[^'\\\n])*)'", single, chunk)
            chunk = re.sub(r'"((?:\\.|[^"\\\n])*)"', double, chunk)
        out.append(chunk)
    return ''.join(out)


def localise_links(doc, slug, ar_slugs):
    def html_link(m):
        target = m.group(1)
        if target in ('index.html', 'index.html#tools'):
            return 'href="/ar/%s"' % ('#tools' if target.endswith('#tools') else '')
        if target == 'about.html':
            return 'href="/ar/#about"'
        base = target[:-5]
        if base in ar_slugs:
            return 'href="/ar/%s/"' % base
        return 'href="/%s.html"' % base

    doc = re.sub(r'href="([a-z0-9-]+\.html(?:#tools)?)"', html_link, doc)
    doc = doc.replace('action="index.html"', 'action="/ar/"')
    # assets and workers live at the site root
    doc = re.sub(r'(src|href)="(site\.css|tools\.js|pwa\.js|palette\.js|link-state\.js|rates\.js|manifest\.webmanifest|icon-[0-9a-z-]+\.png)"',
                 lambda m: '%s="/%s"' % (m.group(1), m.group(2)), doc)
    doc = re.sub(r'(src|href)="((?:vendor/)[^"]+)"', lambda m: '%s="/%s"' % (m.group(1), m.group(2)), doc)
    doc = re.sub(r'(src|href)="([a-z0-9-]+\.worker\.js)"', lambda m: '%s="/%s"' % (m.group(1), m.group(2)), doc)
    for asset in ('compress-pdf.worker.js', 'merge-pdf.worker.js', 'rates.js', 'cv-builder.js'):
        doc = doc.replace("'" + asset + "'", "'/" + asset + "'")
        doc = doc.replace('"' + asset + '"', '"/' + asset + '"')
    # Inside the tool scripts the paths to the vendored engines are string
    # literals, not attributes: on a page two folders deep they would resolve
    # under /ar/<slug>/ and 404. Anchor them to the site root.
    doc = re.sub(r"(['\"])vendor/", r"\1/vendor/", doc)
    # Web Workers are started from a string literal too: a relative worker file
    # 404s from a page two folders deep and the tool fails without a message.
    doc = re.sub(r"(['\"])([a-z0-9-]+\.worker\.js)\1", lambda m: m.group(1) + '/' + m.group(2) + m.group(1), doc)
    return doc


def head_block(meta, slug):
    """hreflang, canonical and locale tags for one Arabic page."""
    en = '%s/%s.html' % (BASE, slug)
    ar = '%s/ar/%s/' % (BASE, slug)
    return (
        '<link rel="alternate" hreflang="ar" href="%s">\n'
        '<link rel="alternate" hreflang="en" href="%s">\n'
        '<link rel="alternate" hreflang="x-default" href="%s">\n' % (ar, en, en)
    )


def set_head(doc, slug, meta):
    en = '%s/%s.html' % (BASE, slug)
    ar = '%s/ar/%s/' % (BASE, slug)
    title = meta.get('title', '')
    desc = meta.get('desc', '')

    doc = doc.replace('<html lang="en">', '<html lang="ar" dir="rtl">', 1)
    doc = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % esc(title), doc, count=1, flags=re.S)
    doc = re.sub(r'(<meta name="description" content=")[^"]*(")',
                 lambda m: m.group(1) + esc(desc) + m.group(2), doc, count=1)
    doc = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
                 lambda m: m.group(1) + esc(title) + m.group(2), doc, count=1)
    doc = re.sub(r'(<meta property="og:description" content=")[^"]*(")',
                 lambda m: m.group(1) + esc(desc) + m.group(2), doc, count=1)
    doc = re.sub(r'(<meta name="twitter:title" content=")[^"]*(")',
                 lambda m: m.group(1) + esc(meta.get('short', title)) + m.group(2), doc, count=1)
    doc = re.sub(r'(<meta name="twitter:description" content=")[^"]*(")',
                 lambda m: m.group(1) + esc(desc) + m.group(2), doc, count=1)
    doc = re.sub(r'<link rel="canonical" href="[^"]*">',
                 lambda m: '<link rel="canonical" href="%s">\n%s' % (ar, head_block(meta, slug)), doc, count=1)
    doc = re.sub(r'<meta property="og:url" content="[^"]*">',
                 lambda m: '<meta property="og:url" content="%s">\n<meta property="og:locale" content="ar_AR">'
                           '\n<meta property="og:locale:alternate" content="en_US">' % ar, doc, count=1)
    doc = re.sub(r'(<meta property="og:image:alt" content=")[^"]*(")',
                 lambda m: m.group(1) + esc(meta.get('og_alt', desc)) + m.group(2), doc, count=1)
    # the Arabic share card, drawn in the site's own colours and set in Arabic
    card = '%s/og/ar/%s.png' % (BASE, slug)
    doc = re.sub(r'(<meta property="og:image" content=")[^"]*(")',
                 lambda m: m.group(1) + card + m.group(2), doc, count=1)
    doc = re.sub(r'(<meta name="twitter:image" content=")[^"]*(")',
                 lambda m: m.group(1) + card + m.group(2), doc, count=1)
    # the Arabic page carries the site stylesheet plus the right-to-left rules
    doc = doc.replace('<link rel="stylesheet" href="site.css">',
                      '<link rel="stylesheet" href="/site.css">\n'
                      '<link rel="stylesheet" href="/ar/ar.css">', 1)
    return doc


def set_jsonld(doc, slug, meta, table):
    ar_url = '%s/ar/%s/' % (BASE, slug)

    def faq_repl(m):
        try:
            data = json.loads(m.group(1))
        except ValueError:
            return m.group(0)
        for item in data.get('mainEntity', []):
            q = table.get(item.get('name', ''))
            a = table.get(item.get('acceptedAnswer', {}).get('text', ''))
            if q:
                item['name'] = q
            if a:
                item['acceptedAnswer']['text'] = a
        data['inLanguage'] = 'ar'
        return '<script type="application/ld+json">\n' + json.dumps(data, ensure_ascii=False, indent=2) + '\n</script>'

    def app_repl(m):
        try:
            data = json.loads(m.group(1))
        except ValueError:
            return m.group(0)
        data['name'] = meta.get('short', data.get('name', ''))
        data['url'] = ar_url
        data['description'] = meta.get('desc', data.get('description', ''))
        data['inLanguage'] = 'ar'
        return '<script type="application/ld+json">\n' + json.dumps(data, ensure_ascii=False, indent=2) + '\n</script>'

    doc = re.sub(r'<script type="application/ld\+json">\s*(\{.*?\})\s*</script>',
                 lambda m: faq_repl(m) if '"FAQPage"' in m.group(1) else app_repl(m), doc, flags=re.S)
    return doc


def replace_related(doc, related, pages):
    """Point the related-tools block at other Arabic pages."""
    if not related:
        return doc
    items = []
    for slug in related:
        name = pages.get(slug, {}).get('meta', {}).get('short') or slug
        items.append('      <a href="/ar/%s/">%s\n'
                     '        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" '
                     'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '
                     'focusable="false"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>\n'
                     '      </a>' % (slug, esc(name)))
    block = '    <nav class="related" aria-label="أدوات ذات صلة">\n' + '\n'.join(items) + '\n    </nav>'
    return re.sub(r'    <nav class="related"[^>]*>.*?</nav>', lambda m: block, doc, count=1, flags=re.S)


def add_switcher(doc, slug):
    """The English/Arabic switch in the header of an Arabic page."""
    # The English page the Arabic one is built from already carries a switch of
    # its own; drop it here so the Arabic page has exactly one.
    doc = re.sub(r'[ \t]*<a class="lang-switch"[^>]*>[^<]*</a>\n', '', doc)
    link = ('      <a class="lang-switch" href="/%s.html" hreflang="en" lang="en" '
            'aria-label="Read this page in English">English</a>' % slug)
    return doc.replace('    </nav>\n  </div>\n</header>', link + '\n    </nav>\n  </div>\n</header>', 1)


def strip_english_search(doc):
    """The Arabic pages run their own small search over the Arabic catalogue."""
    doc = doc.replace('<script src="/tools.js" defer></script>\n', '')
    doc = doc.replace('<script src="/palette.js" defer></script>\n', '')
    doc = doc.replace('<script src="/link-state.js" defer></script>\n', '')
    doc = doc.replace('</body>', '<script src="/ar/ar-tools.js" defer></script>\n</body>', 1)
    doc = doc.replace('placeholder="Search 104 tools"', 'placeholder="ابحث في ٢١ أداة"')
    return doc


def build_page(slug, common, pages, ar_slugs):
    src = read(slug + '.html')
    meta = pages[slug].get('meta', {})
    # keys are matched against the stripped text of a node, so strip the keys too
    table = {k.strip(): v for k, v in common.items()}
    table.update({k.strip(): v for k, v in pages[slug].get('strings', {}).items()})

    doc = set_head(src, slug, meta)
    doc = localise_links(doc, slug, ar_slugs)
    doc = translate_markup(doc, table)
    js_table = dict(table)
    js_table.update(pages[slug].get('js', {}))
    doc = translate_scripts(doc, js_table)
    doc = replace_related(doc, pages[slug].get('related', []), pages)
    doc = set_jsonld(doc, slug, meta, table)
    doc = add_switcher(doc, slug)
    doc = strip_english_search(doc)
    extra = meta.get('rtl_css')
    if extra:
        doc = doc.replace('</head>', '<style>\n%s\n</style>\n</head>' % extra, 1)
    write('ar/%s/index.html' % slug, doc)
    return doc, table


def check_page(slug, doc, table):
    """Report text nodes that still look English."""
    left = []
    for is_code, chunk in split_blocks(doc):
        if is_code:
            continue
        for m in re.finditer(r'>([^<>]+)<', chunk):
            core = m.group(1).strip()
            if not core or core in ('ToolPick', '/', '&ndash;', '&mdash;', '&middot;'):
                continue
            if re.search(r'[\u0600-\u06FF]', core):
                continue
            if re.search(r'[A-Za-z]{2,}', core):
                left.append(core)
    return sorted(set(left))


def main():
    check = '--check' in sys.argv
    common, pages = load_strings()
    ar_slugs = set(SLUGS)
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    report = {}
    built = 0
    for slug in SLUGS:
        if only and slug not in only:
            continue
        if not pages[slug].get('strings'):
            print('skip (no strings yet): %s' % slug)
            continue
        doc, table = build_page(slug, common, pages, ar_slugs)
        built += 1
        if check:
            report[slug] = check_page(slug, doc, table) + check_scripts(slug, doc, pages[slug].get('js', {}))
    if check:
        total = 0
        for slug, left in report.items():
            if left:
                print('== %s (%d)' % (slug, len(left)))
                for item in left:
                    print('   ' + item[:160])
                total += len(left)
        print('total untranslated-looking nodes:', total)
    else:
        build_search_index(pages)
        build_home(pages)
        print('wrote %d Arabic pages, the home page and the search index' % built)




# ---------- the Arabic home page and its search index ----------

CARD_ICONS = {
    'images': '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.6" y="9.6" r="1.5"/><path d="M3.6 17.4 9 12l4 4 2.8-2.8 4.6 4.6"/>',
    'documents': '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M9 12h6M9 15.5h6"/>',
    'text': '<path d="M4 7h16M4 12h11M4 17h7"/>',
    'time': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    'generators': '<path d="M12 3.5 14.4 9l6 .5-4.6 4 1.4 5.9L12 16.3 6.8 19.4 8.2 13.5 3.6 9.5l6-.5z"/>',
    'calculators': '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h2M13.5 12h2M8.5 16h2M13.5 16h2"/>',
}

CARD = '''      <li data-tp-tool="{slug}">
        <a class="tool-card" href="/ar/{slug}/" aria-labelledby="card-{slug}">
          <span class="tool-card__icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              {icon}
            </svg>
          </span>
          <h3 class="tool-card__title" id="card-{slug}">{name}</h3>
          <span class="tool-card__desc">{desc}</span>
          <span class="tool-card__cta">افتح الأداة
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>
          </span>
        </a>
      </li>'''


def build_search_index(pages):
    rows = []
    for slug in SLUGS:
        meta = pages[slug].get('meta', {})
        rows.append({
            's': slug,
            'n': meta.get('short', slug),
            'e': meta.get('en', ''),
            'c': meta.get('cat_ar', ''),
            'k': meta.get('keywords', ''),
        })
    data = 'window.TP_AR_TOOLS = ' + json.dumps(rows, ensure_ascii=False, indent=1) + ';\n\n'
    logic = read('ar/search.template.js')
    write('ar/ar-tools.js', data + logic)


def build_home(pages):
    cards = []
    for slug in SLUGS:
        meta = pages[slug].get('meta', {})
        cards.append(CARD.format(
            slug=slug,
            icon=CARD_ICONS.get(meta.get('cat', 'calculators'), CARD_ICONS['calculators']),
            name=esc(meta.get('short', slug)),
            desc=esc(meta.get('card', '')),
        ))
    title = 'أدوات مجانية تعمل داخل متصفحك | ToolPick بالعربية'
    desc = ('واحد وعشرون أداة مجانية بالعربية تعمل داخل متصفحك: ضغط الصور وملفات PDF، ورمز QR '
            'والباركود، وحاسبة النسبة المئوية والعمر والوحدات، واستخراج النص العربي من الصور وملفات PDF. بلا تسجيل.')
    home = read('ar/home.template.html')
    home = (home.replace('{{TITLE}}', esc(title))
                .replace('{{DESC}}', esc(desc))
                .replace('{{CARDS}}', '\n\n'.join(cards))
                .replace('{{COUNT}}', '٢١'))
    write('ar/index.html', home)


def check_scripts(slug, src, js_table):
    """String literals in the page script that still look like English prose."""
    left = []
    for m in re.finditer(r'<(script)\b(?![^>]*ld\+json)[^>]*>(.*?)</script>', src, re.S):
        body = m.group(2)
        for lit in re.finditer(r"'([^'\\\n]{4,160})'|\"([^\"\\\n]{4,160})\"", body):
            value = lit.group(1) or lit.group(2)
            if value in js_table:
                continue
            words = re.findall(r'[A-Za-z]{2,}', value)
            if len(words) < 2 or ' ' not in value:
                continue
            if '__' in value or value.endswith(('.js', '.pdf', '.png')) or re.match(r'^[a-z0-9 .-]+$', value):
                continue
            if re.match(r'^[a-z-]+$', value) or '://' in value or value.startswith(('#', '.', '/', '^', '[')):
                continue
            if re.search(r'[{}<>=;()]|function|return|var |querySelector|addEventListener', value):
                continue
            left.append(value)
    return sorted(set(left))


if __name__ == '__main__':
    main()

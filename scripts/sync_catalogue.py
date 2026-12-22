#!/usr/bin/env python3
"""ToolPick catalogue sync.

Makes tools.js, the home grid in index.html, sitemap.xml, the "N tools · all free"
line, every page's search placeholder and the About sentence agree with the tool
pages that actually exist at the repository root.

Runs on every push to main via .github/workflows/catalogue-sync.yml, and can be
run by hand:  python3 scripts/sync_catalogue.py

Files matching " (N)" (browser-download duplicates) are ignored, never deleted.
Only the Python standard library and git are used.
"""
import os, re, sys, glob, subprocess, json, html, hashlib

WRITE = True
ROOT = os.getcwd()
SKIP = {'index.html', 'about.html', '404.html'}

def is_dup(fn):
    return bool(re.search(r' \(\d+\)\.html$', fn))

pages = sorted(f for f in os.listdir(ROOT)
               if f.endswith('.html') and f not in SKIP
               and not f.startswith('google') and not is_dup(f))
slugs = [p[:-5] for p in pages]
N = len(slugs)

def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()

def write(p, s):
    if not WRITE:
        return
    path = os.path.join(ROOT, p)
    try:
        old = open(path, encoding='utf-8').read()
        if re.sub(r'\n{2,}', '\n\n', old) == re.sub(r'\n{2,}', '\n\n', s):
            return
    except FileNotFoundError:
        pass
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s)

# ---------- hard-coded counts in prose ----------
# Sentences like "49 tools, one page each" are prose, not placeholders, so they need
# their own rules. Every rule is an exact phrase: nothing here rewrites a number that
# is not a tool count.
PROSE_COUNT_RULES = [
    (r'\b\d{1,3} tools, one page each', '%d tools, one page each'),
    (r'\b\d{1,3} tools \u00b7 all free', '%d tools \u00b7 all free'),
    (r'\bholds \d{1,3} tools\b', 'holds %d tools'),
    (r'\bsee all \d{1,3} tools\b', 'see all %d tools'),
    (r'\ball \d{1,3} tools\b', 'all %d tools'),
    (r'\b\d{1,3} free tools\b', '%d free tools'),
    (r'\bbrowse \d{1,3} tools\b', 'browse %d tools'),
    (r'\b\d{1,3} tools and counting\b', '%d tools and counting'),
]

def fix_prose_counts(text):
    for pattern, replacement in PROSE_COUNT_RULES:
        text = re.sub(pattern, replacement % N, text)
    return text

# ---------- metadata for pages missing a tools.js entry ----------
CAT_RULES = [
    ('images', r'image|photo|webp|png|jpg|favicon|meme|watermark|crop|rotate|split|base64|ocr|scan'),
    ('documents', r'pdf|word-to|merge|compress-|data-storage|jpg-to'),
    ('text', r'word-count|case-|cursive|text|character|password-strength|passphrase'),
    ('time', r'timer|clock|stopwatch|countdown|date|due-date|hours|time-zone'),
    ('generators', r'qr|password|barcode|random|dice|coin|wheel|team|generator|pick'),
]

def guess_cat(slug):
    for cat, rx in CAT_RULES:
        if re.search(rx, slug):
            return cat
    return 'calculators'

def page_meta(slug):
    s = read(slug + '.html')
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    title = html.unescape(t.group(1)).strip() if t else slug
    name = re.split(r'\s+[—|]\s+', title)[0].strip()
    d = re.search(r'<meta name="description" content="(.*?)"', s, re.S)
    desc = html.unescape(d.group(1)).strip() if d else ''
    if len(desc) > 150:
        desc = desc[:147].rsplit(' ', 1)[0] + '...'
    words = re.findall(r'[a-z0-9]+', (name + ' ' + slug.replace('-', ' ')).lower())
    seen, kws = set(), []
    for w in words:
        if w not in seen and len(w) > 2:
            seen.add(w); kws.append(w)
    return name, desc, ' '.join(kws)

# ---------- tools.js ----------
tj = read('tools.js')
m = re.search(r'var TOOLS = \[\n(.*?)\n\];', tj, re.S)
if not m:
    sys.exit('cannot find TOOLS array in tools.js')
body = m.group(1)
blocks = re.findall(r'  \{\n.*?\n  \},?', body, re.S)
entries = []          # (slug, block_text)
for b in blocks:
    sm = re.search(r'"s": "([^"]+)"', b)
    if sm:
        entries.append((sm.group(1), b.rstrip().rstrip(',')))
existing = {s: b for s, b in entries}
have = [s for s, _ in entries]

missing = [s for s in slugs if s not in existing]
stale = [s for s in have if s not in slugs]
new_blocks = []
for s in sorted(missing, key=lambda x: (guess_cat(x), x)):
    name, desc, kws = page_meta(s)
    new_blocks.append(
        '  {\n    "n": %s,\n    "u": "%s.html",\n    "c": "%s",\n    "d": %s,\n    "k": %s,\n    "s": "%s"\n  }'
        % (json.dumps(name), s, guess_cat(s), json.dumps(desc), json.dumps(kws), s))

# a page that no longer exists must not keep its catalogue entry: search would offer a 404
ordered = [existing[s] for s in have if s in existing and s in slugs] + new_blocks
new_tools_js = tj[:m.start(1)] + ',\n'.join(ordered) + tj[m.end(1):]

# ---------- index grid ----------
idx = read('index.html')
card_blocks = re.findall(r'\n?<li data-tp-tool="([^"]+)">.*?</li>', idx, re.S)
full_cards = re.findall(r'(\n[ \t]*<li data-tp-tool="([^"]+)">.*?</li>)', idx, re.S)
card_by_slug = {slug: blk for blk, slug in full_cards}

ICONS = {
 'images': '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle x="8.6" y="9.6" r="1.5"/><path d="M3.6 17.4 9 12l4 4 2.8-2.8 4.6 4.6"/>',
 'documents': '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M9 12h6M9 15.5h6"/>',
 'text': '<path d="M4 7h16M4 12h11M4 17h7"/>',
 'time': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 'generators': '<path d="M12 3.5 14.4 9l6 .5-4.6 4 1.4 5.9L12 16.3 6.8 19.4 8.2 13.5 3.6 9.5l6-.5z"/>',
 'calculators': '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h2M13.5 12h2M8.5 16h2M13.5 16h2"/>',
}

ICON_BY_SLUG = {
 'arabic-ocr': '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8.5 10.5h7M8.5 14h4.5"/>',
 'barcode-generator': '<path d="M4 5v14M7.5 5v14M11 5v10M14.5 5v14M18 5v10M20.5 5v14"/>',
 'coin-flip': '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
 'countdown-to-date': '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/>',
 'dice-roller': '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="9" r="1.1"/><circle cx="9" cy="15" r="1.1"/><circle cx="15" cy="15" r="1.1"/>',
 'favicon-generator': '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 'fuel-cost-calculator': '<path d="M6 20V5.5A1.5 1.5 0 0 1 7.5 4h5A1.5 1.5 0 0 1 14 5.5V20"/><path d="M4 20h12M16 9h2.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 0 1.5 1.5"/>',
 'image-color-picker': '<path d="M12 3.5s5.5 6 5.5 9.5a5.5 5.5 0 0 1-11 0C6.5 9.5 12 3.5 12 3.5z"/>',
 'image-cropper': '<path d="M6 3v13.5A1.5 1.5 0 0 0 7.5 18H21"/><path d="M3 6h13.5A1.5 1.5 0 0 1 18 7.5V21"/>',
 'image-format-converter': '<rect x="3.5" y="3.5" width="12" height="12" rx="2"/><path d="M8.5 20.5h10a2 2 0 0 0 2-2v-10"/>',
 'image-rotator': '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.5V9h-4.5"/>',
 'image-splitter': '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 3.5v17M3.5 12h17"/>',
 'image-to-base64': '<path d="M9 8.5 5.5 12 9 15.5M15 8.5 18.5 12 15 15.5"/>',
 'image-watermark': '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M8 12.5h8M8 15.5h5"/>',
 'meme-generator': '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 9h10M7 16h7"/>',
 'passphrase-generator': '<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M17 12v3M20 12v2.5"/>',
 'password-strength-checker': '<path d="M12 3.5 19 6v6c0 4.2-3 7.4-7 8.5-4-1.1-7-4.3-7-8.5V6z"/><path d="M9 12l2 2 4-4"/>',
 'random-team-picker': '<circle cx="9" cy="9" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="17" cy="10" r="2.4"/><path d="M15.5 19c0-2.4 1.4-3.8 3.5-3.8"/>',
 'split-the-bill': '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
 'world-clock': '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.3 3.8 8.5s-1.3 6.1-3.8 8.5c-2.5-2.4-3.8-5.3-3.8-8.5S9.5 5.9 12 3.5z"/>',
}

card_tpl = '''      <li data-tp-tool="{slug}">
        <a class="tool-card" href="{slug}.html" aria-labelledby="card-{slug}">
          <span class="tool-card__icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              {icon}
            </svg>
          </span>
          <h3 class="tool-card__title" id="card-{slug}">{name}</h3>
          <span class="tool-card__desc">{desc}</span>
          <span class="tool-card__cta">Open tool
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>
          </span>
        </a>
      </li>'''

def make_card(s):
    name, desc, _ = page_meta(s)
    icon = ICON_BY_SLUG.get(s, ICONS[guess_cat(s)])
    return card_tpl.format(slug=s, icon=icon, name=html.escape(name), desc=html.escape(desc))

# grid order follows tools.js order (have order, then new)
grid_order = [s for _, s in full_cards if s in slugs] + [s for s in sorted(missing, key=lambda x: (guess_cat(x), x)) if s not in card_by_slug]
cards_out = []
for s in grid_order:
    cards_out.append(card_by_slug.get(s) or make_card(s))
# insert: replace the whole <ul class="tool-grid"> ... </ul> content
um = re.search(r'(<ul class="tool-grid">)(.*?)(\n</ul>)', idx, re.S)
if not um:
    sys.exit('cannot find tool-grid in index.html')
new_ul = um.group(1) + '\n\n' + '\n\n'.join(c.strip('\n') for c in cards_out) + um.group(3)
current_grid = [slug for _, slug in full_cards]
if current_grid == grid_order:
    new_idx = idx                      # grid already correct: do not touch it
else:
    new_idx = idx[:um.start()] + new_ul + idx[um.end():]
new_idx = re.sub(r'placeholder="Search \d+ tools"', 'placeholder="Search %d tools"' % N, new_idx)
new_idx = re.sub(r'<p class="section-meta">\d+ tools · all free</p>',
                 '<p class="section-meta">%d tools · all free</p>' % N, new_idx)
new_idx = re.sub(r'see all \d+ tools', 'see all %d tools' % N, new_idx)
new_idx = fix_prose_counts(new_idx)

# ---------- sitemap ----------
sm = read('sitemap.xml')
def lastmod(fn):
    try:
        out = subprocess.run(['git', 'log', '-1', '--format=%cI', '--', fn],
                             capture_output=True, text=True, timeout=20).stdout.strip()
        return out or '2026-12-21T00:00:00+02:00'
    except Exception:
        return '2026-12-21T00:00:00+02:00'

entry_re = re.compile(r'  <url>\s*<loc>(.*?)</loc>\s*(?:<lastmod>(.*?)</lastmod>\s*)?'
                      r'(?:<changefreq>(.*?)</changefreq>\s*)?(?:<priority>(.*?)</priority>\s*)?</url>')
existing_entries = []
for m2 in entry_re.finditer(sm):
    loc, lm, cf, pr = m2.group(1), m2.group(2), m2.group(3), m2.group(4)
    block = '  <url>\n    <loc>%s</loc>\n' % loc
    if lm: block += '    <lastmod>%s</lastmod>\n' % lm
    if cf: block += '    <changefreq>%s</changefreq>\n' % cf
    if pr: block += '    <priority>%s</priority>\n' % pr
    block += '  </url>'
    existing_entries.append((loc, block))

valid_locs = {'https://toolpickhq.github.io/', 'https://toolpickhq.github.io/about.html'}
valid_locs |= {'https://toolpickhq.github.io/%s.html' % s2 for s2 in slugs}

# The Arabic edition: one folder per tool under ar/, each with its own index.html.
AR_DIR = os.path.join(ROOT, 'ar')
ar_slugs = []
if os.path.isdir(AR_DIR):
    ar_slugs = sorted(d for d in os.listdir(AR_DIR)
                      if os.path.isfile(os.path.join(AR_DIR, d, 'index.html')))
valid_locs |= {'https://toolpickhq.github.io/ar/'}
valid_locs |= {'https://toolpickhq.github.io/ar/%s/' % a for a in ar_slugs}
kept = [b for loc, b in existing_entries if loc in valid_locs]
have_locs = {loc for loc, _ in existing_entries if loc in valid_locs}
extra = []
def loc_path(loc):
    path = loc.split('github.io/', 1)[1]
    if path == '':
        return 'index.html'
    if path.endswith('/'):
        return path + 'index.html'
    return path


for loc in sorted(valid_locs - have_locs):
    fn = loc_path(loc)
    if fn == 'index.html':
        cf, pr = 'weekly', '1.0'
    elif fn == 'about.html':
        cf, pr = 'monthly', '0.5'
    elif fn.startswith('ar/'):
        cf, pr = 'monthly', ('0.8' if fn == 'ar/index.html' else '0.7')
    else:
        cf, pr = 'monthly', '0.8'
    extra.append('  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n    <changefreq>%s</changefreq>\n    <priority>%s</priority>\n  </url>'
                 % (loc, lastmod(fn), cf, pr))
new_sm = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
          + '\n'.join(kept + extra) + '\n</urlset>\n')
sitemap_urls_count = len(kept) + len(extra)

# ---------- about ----------
ab = read('about.html')
new_ab = re.sub(r'Today the site holds \d+ tools', 'Today the site holds %d tools' % N, ab)
new_ab = re.sub(r'placeholder="Search \d+ tools"', 'placeholder="Search %d tools"' % N, new_ab)
new_ab = fix_prose_counts(new_ab)


# ---------- PWA: manifest link, registration, service worker build stamp ----------
PWA_HEAD = ('    <link rel="manifest" href="manifest.webmanifest">\n'
            '    <link rel="apple-touch-icon" href="icon-192.png">\n')
PWA_SCRIPT = '<script src="pwa.js" defer></script>\n'
PALETTE_SCRIPT = '<script src="palette.js" defer></script>\n'
LINK_SCRIPT = '<script src="link-state.js" defer></script>\n'

def ensure_pwa(html_text):
    if '<link rel="manifest"' not in html_text:
        m2 = re.search(r'[ \t]*<link rel="canonical"[^>]*>\n', html_text)
        if m2:
            html_text = html_text[:m2.end()] + PWA_HEAD + html_text[m2.end():]
    if 'apple-touch-icon' not in html_text:
        m2 = re.search(r'[ \t]*<link rel="manifest"[^>]*>\n', html_text)
        if m2:
            html_text = html_text[:m2.end()] + '    <link rel="apple-touch-icon" href="icon-192.png">\n' + html_text[m2.end():]
    if 'src="pwa.js"' not in html_text:
        html_text = html_text.replace('</body>', PWA_SCRIPT + '</body>', 1)
    if 'src="palette.js"' not in html_text:
        html_text = html_text.replace('</body>', PALETTE_SCRIPT + '</body>', 1)
    # only pages that actually mount it carry the share-link helper
    if 'ToolPickLink.mount(' in html_text and 'src="link-state.js"' not in html_text:
        html_text = html_text.replace('</body>', LINK_SCRIPT + '</body>', 1)
    return html_text

for p in pages + ['index.html', 'about.html']:
    src = read(p)
    out = ensure_pwa(src)
    if out != src:
        write(p, out)

def build_id():
    # Everything the service worker serves has to be in here, or an edit to it would
    # not change the cache name and the old copy would stay in front of visitors.
    h = hashlib.sha256()
    root_html = sorted(f for f in os.listdir(ROOT) if f.endswith('.html') and not is_dup(f))
    ar_html = []
    if os.path.isdir(AR_DIR):
        ar_html = ['ar/index.html', 'ar/ar.css', 'ar/ar-tools.js']
        for a in ar_slugs:
            ar_html.append('ar/%s/index.html' % a)
    names = root_html + ['site.css', 'tools.js', 'pwa.js', 'palette.js', 'link-state.js', 'rates.js', 'manifest.webmanifest',
                         'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'search.js', 'vendor/fuse.min.mjs'] + ar_html
    for name in names:
        fn = name if '.' in name else name + '.html'
        try:
            with open(os.path.join(ROOT, fn), 'rb') as f:
                h.update(name.encode('utf-8'))
                h.update(hashlib.sha256(f.read()).digest())
        except FileNotFoundError:
            continue
    return h.hexdigest()[:12]

if os.path.exists(os.path.join(ROOT, 'sw.js')):
    build = build_id()
    page_list = json.dumps(['/%s.html' % s2 for s2 in sorted(slugs)])
    sw = read('sw.js')
    sw2 = re.sub(r"const BUILD = '[^']*';", "const BUILD = '%s';" % build, sw, count=1)
    sw2 = re.sub(r'const PAGES = (\[.*?\]|__PAGES__);', lambda m: 'const PAGES = %s;' % page_list, sw2, count=1, flags=re.S)
    if sw2 != sw:
        write('sw.js', sw2)

# ---------- header placeholder on every page ----------
changed_ph = []
for p in pages + ['index.html', 'about.html']:
    s = read(p)
    s2 = re.sub(r'placeholder="Search \d+ tools"', 'placeholder="Search %d tools"' % N, s)
    s2 = fix_prose_counts(s2)
    if s2 != s:
        changed_ph.append(p)
        write(p, s2)

# Keep the Arabic edition in step with the English pages: rebuild it here rather
# than in the workflow file, so a change to an English page cannot leave /ar/ stale.
ar_build = os.path.join(ROOT, 'scripts', 'build_ar.py')
if os.path.exists(ar_build):
    subprocess.run([sys.executable, ar_build], cwd=ROOT, check=False)

write('tools.js', new_tools_js)
write('index.html', ensure_pwa(new_idx))
write('sitemap.xml', new_sm)
write('about.html', ensure_pwa(new_ab))

leftovers = []
for p in pages + ['index.html', 'about.html']:
    for line in read(p).splitlines():
        if 'placeholder="Search' in line:
            continue
        for m3 in re.finditer(r'\b(\d{1,3}) (?:free )?tools\b', line):
            if m3.group(1) != str(N):
                leftovers.append('%s: %s' % (p, line.strip()[:120]))
                break

dups = [f for f in os.listdir(ROOT) if is_dup(f)]
print(json.dumps({
    'mode': 'WRITE' if WRITE else 'DRY',
    'tool_pages': N,
    'tools_js_entries_before': len(entries),
    'tools_js_missing_added': missing,
    'tools_js_stale_removed': [x for x in stale if x not in slugs],
    'grid_cards_before': len(full_cards),
    'grid_cards_after': len(cards_out),
    'grid_missing_added': [s for s in grid_order if s not in card_by_slug],
    'sitemap_urls': sitemap_urls_count,
    'about_count_updated': new_ab != ab,
    'placeholder_updated_pages': len(changed_ph),
    'duplicate_files_to_delete': dups,
    'counts_left_behind': sorted(set(leftovers)),
    'pwa_links_missing': [q for q in pages + ['index.html', 'about.html']
                          if '<link rel="manifest"' not in read(q) or 'src="pwa.js"' not in read(q)],
}, indent=1, ensure_ascii=False))

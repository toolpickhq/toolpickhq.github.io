#!/usr/bin/env python3
"""ToolPick Open Graph cards.

Every tool page gets its own 1200x630 PNG at og/<slug>.png, plus the meta tags that
point a link preview at it (og:image, twitter:card and friends). A shared link on
WhatsApp, Telegram, Facebook, Slack or X then shows the tool name and what it does
instead of a blank card.

Cards are drawn here, committed to the repo and served from the site itself: no
external image service, no tracker, no request to anyone else.

Run on every push to main by .github/workflows/catalogue-sync.yml, and by hand:

    python3 scripts/gen_og.py                  # everything that is missing or stale
    python3 scripts/gen_og.py --only word-counter,arabic-ocr
    python3 scripts/gen_og.py --dry-run

Needs Pillow (pip install pillow). Fonts are DejaVu / Liberation from the system;
both are on the GitHub runner and on any normal Linux box.
"""
import argparse, hashlib, html, json, os, re, sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.getcwd()
SITE = 'https://toolpickhq.github.io'
OG_DIR = 'og'
MANIFEST = os.path.join(OG_DIR, 'cards.json')
SKIP = {'index.html', 'about.html', '404.html'}

W, H = 1200, 630
DESC_SIZE = 38
SS = 2                      # supersample, then shrink: crisp text without a font rasteriser

INK = '#11151c'
INK_2 = '#465062'
DESC_INK = '#2a313b'          # the description carries the pitch: darker than body text
INK_3 = '#5f6878'
ACCENT = '#1a4ed8'
ACCENT_SOFT = '#eef2ff'
LINE = '#e3e7ee'
BG = '#ffffff'

CAT_LABEL = {
    'images': 'Image tools',
    'documents': 'Document tools',
    'text': 'Text tools',
    'time': 'Time tools',
    'generators': 'Generators',
    'calculators': 'Calculators',
    'utilities': 'Utilities',
}

FONT_CANDIDATES = {
    'bold': ['/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
             '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'],
    'regular': ['/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
                '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'],
    'medium': ['/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
               '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'],
}


def font(kind, size):
    for path in FONT_CANDIDATES[kind]:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    sys.exit('No usable font found: install fonts-dejavu-core or fonts-liberation')


# ---------------------------------------------------------------- page reading

def is_dup(fn):
    return bool(re.search(r' \(\d+\)\.html$', fn))


def page_files():
    return sorted(f for f in os.listdir(ROOT)
                  if f.endswith('.html') and f not in SKIP
                  and not f.startswith('google') and not is_dup(f))


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return f.read()


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full) or '.', exist_ok=True)
    with open(full, 'w', encoding='utf-8') as f:
        f.write(text)


def page_info(fn):
    """(slug, title, description) for one page, from the tags it already has."""
    src = read(fn)
    t = re.search(r'<title>(.*?)</title>', src, re.S)
    title = html.unescape(t.group(1)).strip() if t else fn
    # "Numbers to Words | ToolPick" -> "Numbers to Words"
    # "Countdown Timer: Free Online Timer with Alarm | ToolPick" -> "Countdown Timer"
    name = re.split(r'\s*[—|]\s+|:\s+', title)[0].strip() or title
    # "Mortgage calculator (monthly payment and total interest)" -> "Mortgage calculator":
    # the card shows the tool, not the search keywords
    name = re.sub(r'\s*\([^()]*\)\s*$', '', name).strip() or name
    d = re.search(r'<meta name="description" content="(.*?)"', src, re.S)
    desc = html.unescape(d.group(1)).strip() if d else ''
    return fn[:-5], name, desc


def categories():
    """slug -> category letter, from tools.js (the registry the site itself uses)."""
    out = {}
    try:
        src = read('tools.js')
    except FileNotFoundError:
        return out
    for m in re.finditer(r'\{[^{}]*"c":\s*"([^"]+)"[^{}]*"s":\s*"([^"]+)"[^{}]*\}', src, re.S):
        out[m.group(2)] = m.group(1)
    return out


# ---------------------------------------------------------------- drawing

def text_width(draw, text, fnt):
    box = draw.textbbox((0, 0), text, font=fnt)
    return box[2] - box[0]


def wrap(draw, text, fnt, max_w, max_lines):
    """Greedy wrap that ends with an ellipsis when it runs out of lines."""
    words = text.split()
    lines, cur = [], ''
    for w in words:
        trial = (cur + ' ' + w).strip()
        if text_width(draw, trial, fnt) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
            if len(lines) == max_lines:
                break
    if cur and len(lines) < max_lines:
        lines.append(cur)
    if len(lines) == max_lines and ' '.join(lines) != text:
        last = lines[-1]
        while text_width(draw, last + '…', fnt) > max_w and ' ' in last:
            last = last.rsplit(' ', 1)[0]
        lines[-1] = last.rstrip(' ,.;:') + '…'
    return lines


def fit_desc(draw, desc, fnt, max_w, max_lines=2):
    """Whole sentences while they fit; a clipped first sentence only as a last resort."""
    sents = [x for x in re.split(r'(?<=[.!?])\s+', desc.strip()) if x]
    if not sents:
        return []
    chosen = ''
    for sent in sents:
        trial = (chosen + ' ' + sent).strip()
        if len(wrap(draw, trial, fnt, max_w, max_lines + 1)) <= max_lines:
            chosen = trial
        else:
            break
    if chosen:
        return wrap(draw, chosen, fnt, max_w, max_lines)
    return wrap(draw, sents[0], fnt, max_w, max_lines)


def draw_mark(draw, x, y, size):
    """The site favicon: a rounded blue square with four inner squares, one solid."""
    r = size * 0.2
    draw.rounded_rectangle([x, y, x + size, y + size], radius=r, fill=ACCENT)
    gap = size * 0.09
    inner = (size - 3 * gap) / 2
    for i in range(2):
        for j in range(2):
            sx = x + gap + i * (inner + gap)
            sy = y + gap + j * (inner + gap)
            solid = (i == 1 and j == 1)
            fill = '#ffffff' if solid else '#a8bcf2'
            draw.rounded_rectangle([sx, sy, sx + inner, sy + inner],
                                   radius=inner * 0.22, fill=fill)


def render(title, desc, category, out_path, pill=None):
    img = Image.new('RGB', (W * SS, H * SS), BG)
    d = ImageDraw.Draw(img)
    s = SS

    # top accent bar
    d.rectangle([0, 0, W * s, 10 * s], fill=ACCENT)

    pad = 72
    # brand lockup
    draw_mark(d, pad * s, 62 * s, 46 * s)
    f_brand = font('bold', 34 * s)
    d.text((pad * s + 62 * s, 66 * s), 'ToolPick', font=f_brand, fill=INK)

    # title, shrunk until it fits two lines
    max_w = (W - 2 * pad) * s
    size = 84
    while size > 40:
        f_title = font('bold', size * s)
        lines = wrap(d, title, f_title, max_w, 2)
        if (len(lines) <= 2 and ' '.join(lines) == title
                and all(text_width(d, ln, f_title) <= max_w for ln in lines)):
            break
        size -= 4
    f_title = font('bold', size * s)
    lines = wrap(d, title, f_title, max_w, 2)

    f_desc = font('regular', DESC_SIZE * s)
    # three lines at most, so a long first sentence still ends on a full stop
    desc_lines = fit_desc(d, desc, f_desc, max_w, 3)
    line_h = int(size * s * 1.16)
    desc_h = int(DESC_SIZE * s * 1.32)

    block_h = len(lines) * line_h + 16 * s + len(desc_lines) * desc_h
    top, bottom = 140 * s, (H - 110) * s
    y = top + max(0, int((bottom - top - block_h) / 2))

    for ln in lines:
        d.text((pad * s, y), ln, font=f_title, fill=INK)
        y += line_h

    # description
    y += 16 * s
    for ln in desc_lines:
        d.text((pad * s, y), ln, font=f_desc, fill=DESC_INK)
        y += desc_h

    # footer row: category pill + promise
    pill_label = pill or CAT_LABEL.get(category, 'Free tool')
    f_pill = font('bold', 25 * s)
    pw = text_width(d, pill_label, f_pill)
    px, py, ph = pad * s, (H - 88) * s, 52 * s
    d.rounded_rectangle([px, py, px + pw + 56 * s, py + ph], radius=ph / 2,
                        fill=ACCENT_SOFT, outline='#c9d5f8', width=max(1, s))
    d.text((px + 28 * s, py + 13 * s), pill_label, font=f_pill, fill=ACCENT)

    f_url = font('regular', 25 * s)
    url = 'toolpickhq.github.io'
    d.text(((W - pad) * s - text_width(d, url, f_url), py + 13 * s), url, font=f_url, fill=INK_3)

    # hairline above the footer row
    d.line([pad * s, (H - 108) * s, (W - pad) * s, (H - 108) * s], fill=LINE, width=max(1, s))

    out = img.resize((W, H), Image.LANCZOS).convert('P', palette=Image.ADAPTIVE, colors=256)
    os.makedirs(os.path.dirname(out_path) or '.', exist_ok=True)
    out.save(out_path, 'PNG', optimize=True)
    return out_path


# ---------------------------------------------------------------- meta tags

def og_block(slug, title, desc):
    is_home = slug == 'index'
    url = SITE + '/' if is_home else '%s/%s.html' % (SITE, slug)
    image = '%s/og/%s.png' % (SITE, slug)
    alt = ('%s — %s' % (title, desc))[:200]
    rows = [
        ('property', 'og:image', image),
        ('property', 'og:image:type', 'image/png'),
        ('property', 'og:image:width', '1200'),
        ('property', 'og:image:height', '630'),
        ('property', 'og:image:alt', alt),
        ('name', 'twitter:card', 'summary_large_image'),
        ('name', 'twitter:title', title),
        ('name', 'twitter:description', desc),
        ('name', 'twitter:image', image),
    ]
    block = ''.join('<meta %s="%s" content="%s">\n' % (kind, key, html.escape(val, quote=True))
                    for kind, key, val in rows)
    return block, url


MANAGED = re.compile(
    r'[ \t]*<meta (?:property|name)="(?:og:image[^"]*|twitter:[^"]*)" content="[^"]*">\n')


def ensure_tags(src, slug, title, desc):
    """One ordered block of preview tags, replaced in place on every run."""
    block, url = og_block(slug, title, desc)
    out = MANAGED.sub('', src)                       # drop whatever an older run wrote
    out = re.sub(r'<meta property="og:url" content="[^"]*">',
                 '<meta property="og:url" content="%s">' % url, out, count=1)
    anchor = re.search(r'[ \t]*<meta property="og:site_name" content="[^"]*">\n', out)
    if not anchor:
        anchor = re.search(r'[ \t]*<meta property="og:url" content="[^"]*">\n', out)
    if not anchor:
        anchor = re.search(r'[ \t]*<link rel="canonical"[^>]*>\n', out)
    if anchor:
        out = out[:anchor.end()] + block + out[anchor.end():]
    return out


# ---------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='', help='comma separated slugs')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--force', action='store_true', help='redraw every card')
    args = ap.parse_args()

    only = {s.strip() for s in args.only.split(',') if s.strip()}
    cats = categories()

    try:
        manifest = json.loads(read(MANIFEST))
    except Exception:
        manifest = {}

    targets = [('index.html', 'ToolPick', None)] + [(f, None, None) for f in page_files()] \
        + [('about.html', None, None)]
    made, kept, tagged = [], 0, 0
    for fn, fixed_title, _ in targets:
        slug, title, desc = page_info(fn)
        if fixed_title:
            title = fixed_title
        if only and slug not in only:
            continue
        if slug == 'index':
            title = 'ToolPick'
            desc = ('%d free tools for images, PDFs, text, time and numbers, '
                    'all running in your browser.' % len(cats))
            pill = '%d free tools' % len(cats)
        elif slug == 'about':
            title = 'About ToolPick'
            pill = 'About'
        else:
            pill = None
        category = cats.get(slug, 'calculators')
        out_path = os.path.join(ROOT, OG_DIR, slug + '.png')
        sig = hashlib.sha256(('%s|%s|%s|%s' % (title, desc, category, pill)).encode('utf-8')).hexdigest()[:16]

        stale = args.force or not os.path.exists(out_path) or manifest.get(slug, {}).get('sig') != sig
        if stale:
            if args.dry_run:
                made.append(slug)
            else:
                render(title, desc, category, out_path, pill)
                manifest[slug] = {'sig': sig, 'title': title, 'category': category}
                made.append(slug)
        else:
            kept += 1

        if not args.dry_run:
            src = read(fn)
            out = ensure_tags(src, slug, title, desc)
            if out != src:
                write(fn, out)
                tagged += 1

    if not args.dry_run:
        write(MANIFEST, json.dumps(manifest, indent=1, sort_keys=True, ensure_ascii=False) + '\n')

    total = sum(os.path.getsize(os.path.join(OG_DIR, f))
                for f in os.listdir(OG_DIR) if f.endswith('.png')) if os.path.isdir(OG_DIR) else 0
    print(json.dumps({
        'mode': 'DRY' if args.dry_run else 'WRITE',
        'cards_written': len(made),
        'cards_unchanged': kept,
        'pages_tagged': tagged,
        'written_sample': made[:6],
        'og_png_count': len([f for f in os.listdir(OG_DIR) if f.endswith('.png')]) if os.path.isdir(OG_DIR) else 0,
        'og_total_kb': round(total / 1024, 1),
    }, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()

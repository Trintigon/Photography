#!/usr/bin/env python3
"""Regenerate every generated page on the site.

  data/gallery.json   ->  the hang inside index.html (the photographs page)
  data/biweekly.json  ->  class.html, first section
  data/projects.json  ->  class.html, second section
  data/pages.json     ->  class.html (AP work) and about.html (bio, education,
                          resume, tips), each only once it has a body
  tools/partials/contact.html -> about.html, last section

index.html is the one page kept by hand, and it is also the template: every
other page lifts its head, mark sprite, header, footer and lightbox straight
out of it. Change the header once, rebuild, and the whole site follows.

The old URLs (portfolio, biweekly, projects, contact, education, tips, resume,
ap-work) are generated as redirects so links already handed out keep working.

    python3 tools/build.py          # rewrite everything
    python3 tools/build.py --check  # verify only, non-zero exit if stale
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "index.html"
GALLERY = ROOT / "data" / "gallery.json"
LOG_DATA = ROOT / "data" / "biweekly.json"
PAGES_DATA = ROOT / "data" / "pages.json"
PROJ_DATA = ROOT / "data" / "projects.json"
PROJ_IMAGES = ROOT / "images" / "projects"
LOG_IMAGES = ROOT / "images" / "biweekly"

SPAN = {"tile--full": 12, "tile--wide": 8, "tile--half": 6,
        "tile--tall": 4, "tile--sq": 4, "tile--sq6": 6}
GROUP_ORDER = ["photojournalism", "travel", "landscapes", "portraits"]
CLASS_PAGES = ["ap-work"]                         # written into class.html
ABOUT_PAGES = ["about", "education", "resume", "tips"]   # written into about.html
REDIRECTS = {
    "portfolio": "index.html",
    "biweekly": "class.html#biweekly",
    "projects": "class.html#projects",
    "ap-work": "class.html",
    "contact": "about.html#contact",
    "education": "about.html",
    "tips": "about.html",
    "resume": "about.html",
}

MONTHS = ["January", "February", "March", "April", "May", "June", "July",
          "August", "September", "October", "November", "December"]


def esc(v):
    return (str(v).replace("&", "&amp;").replace('"', "&quot;")
            .replace("<", "&lt;").replace(">", "&gt;"))


def jpeg_size(path):
    """Width and height straight out of the JPEG's SOF marker, so the img can
    carry width/height attributes and the page stops jumping as photos load.
    No Pillow: this has to run anywhere, including a bare checkout."""
    with path.open("rb") as f:
        if f.read(2) != b"\xff\xd8":
            return None
        while True:
            b = f.read(1)
            while b and b != b"\xff":
                b = f.read(1)
            while b == b"\xff":
                b = f.read(1)
            if not b:
                return None
            marker = b[0]
            if marker in (0x01, 0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
                continue  # standalone markers, no length field
            head = f.read(2)
            if len(head) < 2:
                return None
            if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
                sof = f.read(5)
                if len(sof) < 5:
                    return None
                return (int.from_bytes(sof[3:5], "big"),
                        int.from_bytes(sof[1:3], "big"))
            f.seek(int.from_bytes(head, "big") - 2, 1)


def longdate(iso):
    """2026-09-22 -> 22 September 2026. Anything else is passed through, so a
    hand-written 'Week 3' still renders."""
    m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})", iso.strip())
    if not m:
        return iso.strip()
    y, mo, d = (int(x) for x in m.groups())
    if not 1 <= mo <= 12:
        return iso.strip()
    return f"{d} {MONTHS[mo - 1]} {y}"


def size_of(path, rel):
    size = jpeg_size(path)
    if not size:
        sys.exit(f"could not read the size of {rel}")
    return size


# ----------------------------------------------------------------- the hang

def cutline(f):
    """A wire-service cutline for the lightbox tag: a dateline (place and date,
    else the group) and one sentence of what is in the frame."""
    dateline = " — ".join(x for x in (f.get("place", "").strip(),
                                      str(f.get("date", "")).strip()) if x)
    c = f.get("caption", "").strip()
    return dateline or f["group"], c


def song_attrs(f):
    s = f.get("song") or {}
    artist, track = s.get("artist", "").strip(), s.get("track", "").strip()
    if not (artist and track):
        return ""
    a = f' data-artist="{esc(artist)}" data-track="{esc(track)}"'
    if s.get("url", "").strip():
        a += f' data-song-url="{esc(s["url"].strip())}"'
    return a


def frame_html(f, n):
    rel = f'images/{f["id"]}.jpg'
    w, h = size_of(ROOT / rel, rel)
    shape = f["shape"].replace("tile--", "")
    mods = " ".join("frame--" + m.replace("tile--", "") for m in f.get("mods", []))
    cls = f"frame frame--{shape}" + (f" {mods}" if mods else "")
    line, sentence = cutline(f)
    lazy = "" if n <= 3 else ' loading="lazy"'
    return (f'      <figure class="{cls}" data-lb{song_attrs(f)}>\n'
            f'        <button class="frame__open" type="button">'
            f'<img src="{rel}" alt="{esc(f["alt"])}" width="{w}" height="{h}"{lazy}></button>\n'
            f'        <figcaption><span class="frame__no">{n:02d}</span>'
            f'<span class="sr" data-line>{esc(line)}</span>'
            + (f'<span class="sr" data-cut>{esc(sentence)}</span>' if sentence else "")
            + '</figcaption>\n'
            f'      </figure>')


def load_gallery():
    data = json.loads(GALLERY.read_text())
    seen = set()
    for f in data["frames"]:
        if f["id"] in seen:
            sys.exit(f"duplicate frame id: {f['id']}")
        seen.add(f["id"])
        if not (ROOT / "images" / f"{f['id']}.jpg").exists():
            sys.exit(f"missing image: images/{f['id']}.jpg")
        if f["group"] not in GROUP_ORDER:
            sys.exit(f"{f['id']}: unknown category {f['group']!r}")
        if f["shape"] not in SPAN:
            sys.exit(f"{f['id']}: unknown shape {f['shape']!r}")
    return data


def hang_block(data):
    """The photographs page: an identity tag, the numbered group row, and one
    hang per group in GROUP_ORDER. Frames are numbered straight through."""
    groups, tally, n = [], [], 0
    present = [g for g in GROUP_ORDER if any(f["group"] == g for f in data["frames"])]
    for g in present:
        rows = [f for f in data["frames"] if f["group"] == g]
        figs = []
        for f in rows:
            n += 1
            figs.append(frame_html(f, n))
        groups.append(f'    <div class="hang" data-group="{g}">\n'
                      + "\n".join(figs) + "\n    </div>")
        tally.append((g, len(rows), sum(SPAN[f["shape"]] for f in rows)))
    buttons = ['      <button type="button" data-filter="all" aria-pressed="true">'
               '<span class="n">0</span>all</button>']
    buttons += [f'      <button type="button" data-filter="{g}" aria-pressed="false">'
                f'<span class="n">{i}</span>{g}</button>'
                for i, g in enumerate(present, 1)]
    block = ('<h1 class="sr">Photographs by Eli</h1>\n'
             '<div class="lead">\n'
             '  <p class="tag tag--id"><b>eli</b> <span>washington, dc</span></p>\n'
             '  <div class="filters" id="filters" role="group" aria-label="Show">\n'
             + "\n".join(buttons) + "\n"
             '  </div>\n'
             '</div>\n'
             '<div class="groups" id="groups">\n'
             + "\n".join(groups) + "\n</div>")
    return block, tally


def swap_hang(page, block):
    new, k = re.subn(r"<!-- hang:start -->\n.*?<!-- hang:end -->",
                     lambda _: f"<!-- hang:start -->\n{block}\n<!-- hang:end -->",
                     page, count=1, flags=re.S)
    if not k:
        sys.exit("could not find the hang markers in index.html")
    return new


# ----------------------------------------------------------------- template

def lift(page, pattern, what):
    m = re.search(pattern, page, re.S)
    if not m:
        sys.exit(f"could not find the {what} in index.html")
    return m.group(0)


def relink(html, slug):
    """Mark the tab for the page being generated (inside the site nav only)."""
    def mark(m):
        return m.group(0).replace(f'href="{slug}.html"', f'href="{slug}.html" aria-current="page"', 1)
    return re.sub(r'<nav class="index".*?</nav>', mark, html, count=1, flags=re.S)


def shell(index_html, slug, title, description, body):
    head = lift(index_html, r'<meta charset="utf-8">.*?<link rel="stylesheet" href="assets/site\.css">', "head")
    head = head.replace("<title>Eli — Photography</title>", f"<title>{esc(title)} — Eli</title>")
    head = re.sub(r'<meta name="description" content="[^"]*">',
                  f'<meta name="description" content="{esc(description)}">', head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">',
                  f'<meta property="og:title" content="{esc(title)} — Eli">', head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*">',
                  f'<meta property="og:description" content="{esc(description)}">', head, count=1)
    sprite = lift(index_html, r'<!-- Brand mark.*?</svg>\n', "mark sprite")
    header = relink(lift(index_html, r'<header class="top">.*?</header>', "header"), slug)
    footer = lift(index_html, r'<footer class="foot">.*?</footer>', "footer")
    lightbox = lift(index_html, r'<div class="lightbox".*?\n</div>', "lightbox")
    return (f'<!DOCTYPE html>\n<html lang="en">\n<head>\n{head}\n</head>\n<body>\n\n'
            f'{sprite}\n<a class="skip" href="#main">Skip to content</a>\n\n{header}\n\n'
            f'<main id="main" tabindex="-1">\n<!-- Generated by tools/build.py — do not edit by hand -->\n'
            f'{body}\n</main>\n\n{footer}\n\n{lightbox}\n\n'
            f'<script src="assets/site.js"></script>\n\n</body>\n</html>\n')


def redirect(target):
    return (f'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            f'<title>Moved — Eli</title>\n'
            f'<meta name="robots" content="noindex">\n'
            f'<link rel="canonical" href="{target}">\n'
            f'<meta http-equiv="refresh" content="0; url={target}">\n'
            f'</head>\n<body>\n<p><a href="{target}">This page has moved.</a></p>\n'
            f'</body>\n</html>\n')


def pages_by_slug():
    return {p["slug"]: p for p in json.loads(PAGES_DATA.read_text())["pages"]}


def written(p):
    return [x for x in p.get("body", []) if x.strip()]


def unwritten_note(p):
    hint = p.get("note", "").replace("--", "-").replace(">", "")
    return f'<!-- To write ({p["slug"]}): {hint} -->'


# ----------------------------------------------------------------- class

def entry_html(e, n, total):
    rel = f'images/biweekly/{e["id"]}.jpg'
    src = ROOT / rel
    if not src.exists():
        sys.exit(f"missing image: {rel}")
    w, h = size_of(src, rel)
    title = e.get("title", "").strip()
    statement = e.get("statement", "").strip()
    exif = e.get("exif", "").strip()
    prompt = e.get("prompt", "").strip()
    date = longdate(e.get("date", "")) if e.get("date", "").strip() else ""
    place = e.get("place", "").strip()
    lazy = "" if n == total else ' loading="lazy"'
    line = " — ".join(x for x in (place, date) if x)
    card = []
    if title:
        card.append(f'<h3 class="card__title">{esc(title)}</h3>')
    if statement:
        card.append(f'<p class="card__text">{esc(statement)}</p>')
    # number and theme word sit under the writing, never as a label above it
    # each item keeps its separator on its own end, so a wrapped line never opens on "·"
    items = [x for x in [prompt.lower(), line] + [p.strip() for p in exif.split("·")] if x]
    meta = " ".join(f'<span>{esc(x)}{" ·" if i < len(items) - 1 else ""}</span>'
                    for i, x in enumerate(items))
    card.append(f'<p class="card__meta"><span class="n">{n:02d}</span>{meta}</p>')
    label = f"No. {n:02d}" + (f", {prompt}" if prompt else "")
    return (f'    <article class="entry" aria-label="{esc(label)}">\n'
            f'      <figure class="entry__frame" data-lb style="--ar:{w / h:.4f}">\n'
            f'        <button class="frame__open" type="button">'
            f'<img src="{rel}" alt="{esc(e.get("alt", ""))}" width="{w}" height="{h}"{lazy}></button>\n'
            f'        <figcaption class="sr"><span data-line>{esc(label.lower())}</span>'
            + (f'<span data-cut>{esc(title)}</span>' if title else "")
            + '</figcaption>\n'
            f'      </figure>\n'
            f'      <div class="tag card">\n        ' + "\n        ".join(card) + '\n      </div>\n'
            f'    </article>')


def project_html(pr, n):
    frames = []
    for im in pr["images"]:
        rel = f'images/projects/{im["file"]}'
        if not (ROOT / rel).exists():
            sys.exit(f"missing image: {rel}")
        w, h = size_of(ROOT / rel, rel)
        lead = " project__frame--lead" if im.get("lead") else ""
        frames.append(
            f'        <figure class="project__frame{lead}" data-lb style="--ar:{w / h:.4f}">\n'
            f'          <button class="frame__open" type="button">'
            f'<img src="{rel}" alt="{esc(im["alt"])}" width="{w}" height="{h}" loading="lazy"></button>\n'
            f'          <figcaption class="sr"><span data-line>{esc(pr["title"].lower())}</span></figcaption>\n'
            f'        </figure>')
    detail = " · ".join(x for x in (pr.get("date", "").strip(), pr.get("medium", "").strip()) if x)
    return (f'    <article class="project" id="{pr["id"]}" data-n="{len(frames)}">\n'
            f'      <div class="project__frames">\n' + "\n".join(frames) + '\n      </div>\n'
            f'      <p class="tag project__tag"><span class="n">{n:02d}</span>'
            f'<b>{esc(pr["title"])}</b>'
            + (f'<span>{esc(detail.lower())}</span>' if detail else "")
            + '</p>\n'
            f'    </article>')


def build_class(index_html, pages):
    entries, seen = json.loads(LOG_DATA.read_text())["entries"], set()
    for e in entries:
        if e["id"] in seen:
            sys.exit(f"duplicate biweekly id: {e['id']}")
        seen.add(e["id"])
    total = len(entries)
    log = "\n".join(entry_html(e, total - i, total) for i, e in enumerate(reversed(entries)))
    if not entries:
        log = '    <p class="empty">nothing posted yet.</p>'

    projects = json.loads(PROJ_DATA.read_text())["projects"]
    seen = set()
    for pr in projects:
        if pr["id"] in seen:
            sys.exit(f"duplicate project id: {pr['id']}")
        seen.add(pr["id"])
    proj = "\n".join(project_html(pr, i) for i, pr in enumerate(projects, 1))

    extra, notes = [], []
    for slug in CLASS_PAGES:
        p = pages.get(slug)
        if not p:
            continue
        if written(p):
            paras = "\n".join(f"    <p>{esc(x)}</p>" for x in written(p))
            extra.append(f'<section class="part" id="{slug}">\n'
                         f'  <h2 class="part__head"><span class="n">3</span>{esc(p["nav"].lower())}</h2>\n'
                         f'  <div class="prose">\n{paras}\n  </div>\n</section>')
        else:
            notes.append(unwritten_note(p))

    body = ('<h1 class="sr">Class work — AP Photography</h1>\n'
            '<nav class="lead lead--class" aria-label="On this page">\n'
            '  <p class="tag tag--id"><b>class</b> <span>ap photography</span></p>\n'
            '  <p class="jump"><a href="#biweekly"><span class="n">1</span>biweekly'
            '<span class="jump__note">one frame every other week, newest first</span></a>'
            '<a href="#projects"><span class="n">2</span>projects</a>'
            + ("".join(f'<a href="#{s}"><span class="n">3</span>{esc(pages[s]["nav"].lower())}</a>'
                       for s in CLASS_PAGES if s in pages and written(pages[s])))
            + '</p>\n'
            '</nav>\n'
            '<section class="part" id="biweekly">\n'
            '  <h2 class="sr">Biweekly</h2>\n'
            f'{log}\n'
            '</section>\n'
            '<section class="part" id="projects">\n'
            '  <h2 class="part__head"><span class="n">2</span>projects</h2>\n'
            '  <div class="projects">\n'
            f'{proj}\n'
            '  </div>\n'
            '</section>'
            + ("\n" + "\n".join(extra) if extra else "")
            + ("\n" + "\n".join(notes) if notes else ""))
    return shell(index_html, "class", "Class",
                 "Eli's AP Photography class work: the biweekly frames and the class projects.",
                 body), total, len(projects)


# ----------------------------------------------------------------- about

def build_about(index_html, pages):
    parts, notes = [], []
    for slug in ABOUT_PAGES:
        p = pages.get(slug)
        if not p:
            continue
        if written(p):
            paras = "\n".join(f"    <p>{esc(x)}</p>" for x in written(p))
            parts.append(f'<section class="part" id="{slug}">\n'
                         f'  <h2 class="part__head">{esc(p["nav"].lower())}</h2>\n'
                         f'  <div class="prose">\n{paras}\n  </div>\n</section>')
        else:
            notes.append(unwritten_note(p))
    contact = (ROOT / "tools" / "partials" / "contact.html").read_text().rstrip("\n")
    body = ('<h1 class="sr">About Eli</h1>\n'
            + ("\n".join(parts) + "\n" if parts else "")
            + ("\n".join(notes) + "\n" if notes else "")
            + contact)
    return shell(index_html, "about", "About",
                 "Eli, photographer, Washington, DC. Get in touch.", body)


# ----------------------------------------------------------------- driver

def build():
    data = load_gallery()
    block, tally = hang_block(data)
    # index.html is both template and output: drop the mark its last build left
    template = PAGE.read_text().replace(' aria-current="page"', "")
    index_html = swap_hang(template, block)
    index_out = relink(index_html, "index")
    pages = pages_by_slug()
    files = [(PAGE, index_out)]
    cls, log_n, proj_n = build_class(index_html, pages)
    files.append((ROOT / "class.html", cls))
    files.append((ROOT / "about.html", build_about(index_html, pages)))
    for slug, target in REDIRECTS.items():
        files.append((ROOT / f"{slug}.html", redirect(target)))
    unwritten = [s for s in CLASS_PAGES + ABOUT_PAGES if s in pages and not written(pages[s])]
    return files, tally, log_n, proj_n, unwritten


if __name__ == "__main__":
    files, tally, log_n, proj_n, unwritten = build()
    if "--check" in sys.argv:
        stale = [p.name for p, text in files if not p.exists() or p.read_text() != text]
        if stale:
            sys.exit(f"stale: {', '.join(stale)} — run tools/build.py")
        print("every generated page matches its data")
    else:
        for path, text in files:
            path.write_text(text)
    for g, count, cols in tally:
        print(f"  {g:<16}{count:>2} frames {cols:>4} cols")
    print(f"  {sum(c for _, c, _ in tally)} frames on the photographs page")
    print(f"  class: {log_n} biweekly, {proj_n} projects")
    if unwritten:
        print(f"  still to write: {', '.join(unwritten)}")

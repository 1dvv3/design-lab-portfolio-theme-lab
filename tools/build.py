#!/usr/bin/env python3
"""Prerender the register from data/content.json.

Edit the JSON, run `python3 tools/build.py`, commit. The HTML in the repo
is the complete no-JS site; JavaScript only summons miniatures, marks the
current entry, and runs the clock / form / copy-email behaviours.

Markup contracts for the miniature + polish builders
-----------------------------------------------------
Entry row (home, next-entry on case pages, closing row on about):

    <li class="entry" data-entry="ferry-fieldnotes">
      <a class="entry-link" data-entry href=".../ferry-fieldnotes.html"
         data-slug="ferry-fieldnotes">
        <span class="no">01</span>
        <span class="entry-main"><span class="title">…</span>
          <span class="kind-inline">…</span></span>
        <span class="kind">…</span><span class="year">2026</span>
      </a>
      <div class="entry-artefact" data-artefact-mount="ferry-fieldnotes">
        {artefact_html(project, base)}  <!-- working miniature, prerendered -->
      </div>
    </li>

The inline mount is visible on touch / narrow screens and is the clone
source for the desktop preview plane:

    <div class="preview" data-preview aria-hidden="true"></div>

Case pages carry the same artefact full-size inside
<div class="artefact-frame">. Every mount is the working miniature
itself, prerendered — with no JS it is simply there, inline; JS only
hydrates its controls and, on fine pointers, clones it onto the
preview plane. Artefact data lives in content.json under
projects[].artefact. Other hooks: .entry.is-current (app.js marks the
centred entry), [data-copy-email], [data-contact-form], [data-year].
preview.js names the outgoing title/miniature entry-title/artefact
for the cross-document view transition, matched on the case page.
"""
import json, html, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))
from artefacts import artefact_html, templates_html, next_entry_html, neighbours_html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(os.path.join(ROOT, "data/content.json")))
P, PROJECTS = data["person"], data["projects"]
e = html.escape

FONTS = ("https://fonts.googleapis.com/css2?"
         "family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900"
         "&family=IBM+Plex+Mono:wght@400;500&display=swap")

DESK_PLATE = ("assets/plates/desk-proofs.webp",
              "Timetable proofs, a steel ruler and a ferry-crossing logbook")

# Second tier of the index: print-era work, rows only, no case studies.
ARCHIVE = [
    ("2022", "Council rates notice, rewritten in plain language", "Print, Studio Fernbank"),
    ("2021", "Outpatient wayfinding, regional hospital", "Signage, Studio Fernbank"),
    ("2020", "Price cards for sixty market stalls", "Print, independent"),
    ("2019", "Bruny Island ferry timetable, printed edition", "Print, Harbour Print Co."),
    ("2017", "Annual report, Derwent Ferry Cooperative", "Print, Harbour Print Co."),
    ("2014", "Bus timetable posters, city network", "Print, Harbour Print Co."),
]

def entry_row(p, i, base, href_prefix=None):
    href = f"{href_prefix or base + 'projects/'}{p['slug']}.html"
    return f"""<li class="entry" data-entry="{p['slug']}">
<a class="entry-link" data-entry href="{href}" data-slug="{p['slug']}">
<span class="no">{i + 1:02d}</span>
<span class="entry-main"><span class="title entry-title" data-entry-title>{e(p['title'])}</span><span class="kind-inline">{e(p['kind'])}</span></span>
<span class="kind">{e(p['kind'])}</span>
<span class="year">{e(p['year'])}</span>
</a>
<div class="entry-artefact" data-artefact-mount="{p['slug']}">
{artefact_html(p, base)}
</div>
</li>"""

PREVIEW = '<div class="preview" data-preview aria-hidden="true"></div>'

def name_letters(word, start):
    return "".join(
        f'<span class="name-letter" style="--i:{start + i}">{c}</span>'
        for i, c in enumerate(word))

# The name as a signed register entry: "Mara" upright and expanded,
# "Voss" italic and narrower, closed by a vermilion full stop.
MASTHEAD_NAME = (
    '<h1 class="masthead-name" aria-label="Mara Voss">'
    f'<span class="name-word name-first" aria-hidden="true">{name_letters("Mara", 0)}</span> '
    f'<span class="name-word name-last" aria-hidden="true">{name_letters("Voss", 4)}'
    '<span class="name-stop">.</span></span></h1>')

def chrome(title, desc, base, current, body, templates=""):
    nav = "".join(
        f'<a href="{base}{href}"{" aria-current=\"page\"" if key == current else ""}>{label}</a>'
        for key, href, label in [("home", "index.html", "Work"),
                                 ("about", "about.html", "About"),
                                 ("contact", "contact.html", "Contact")])
    return f"""<!DOCTYPE html>
<html lang="en" data-base="{base}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>document.documentElement.classList.add('js')</script>
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{FONTS}" rel="stylesheet">
<link rel="stylesheet" href="{base}css/style.css">
<link rel="stylesheet" href="{base}css/artefacts.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="head-row">
<a class="head-name" href="{base}index.html" aria-label="Mara Voss, home"><span aria-hidden="true">Mara <em>Voss</em><span class="name-stop">.</span></span></a>
<nav aria-label="Main">{nav}</nav>
</header>
<main id="main" class="register">
{body}
</main>
<footer class="foot-row">
<p>Mara Voss is a fictional designer; every client and number here was invented for a design lab.</p>
<p class="foot-set">Set in Archivo and IBM Plex Mono. &copy; <span data-year>2026</span></p>
</footer>
{templates}
<script src="{base}js/app.js" defer></script>
<script src="{base}js/artefacts.js" defer></script>
<script src="{base}js/preview.js" defer></script>
</body>
</html>
"""

def facts(rows):
    return '<dl class="facts">' + "".join(
        f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in rows) + "</dl>"

# ---- home: masthead, five entries, archive tier, colophon ----
entries = "\n".join(entry_row(p, i, "./") for i, p in enumerate(PROJECTS))
archive = "\n".join(
    f'<li class="archive-row"><span class="no"></span>'
    f'<span class="archive-title">{e(t)}</span>'
    f'<span class="kind">{e(k)}</span><span class="year">{e(y)}</span></li>'
    for y, t, k in ARCHIVE)
home = f"""
<div class="masthead">
{MASTHEAD_NAME}
<div class="masthead-foot">
<p>Websites for small organisations with complicated information — ferry
timetables, market ledgers, tree registers, library shelves. Designer and
front-end developer, Hobart.</p>
<p class="masthead-clock">42.88&deg; S, 147.33&deg; E</p>
</div>
</div>
<ol class="entries" data-entries>
<li class="column-head" aria-hidden="true"><span class="no">No.</span><span>Project</span><span class="kind">Kind</span><span class="year">Year</span></li>
{entries}
</ol>
{PREVIEW}
<div class="tier-head"><h2>Earlier work</h2><p>Print and signage, before the register went online. No case studies; the artefacts are in boxes.</p></div>
<ol class="archive">{archive}</ol>
<div class="tier-head"><h2>Colophon</h2></div>
<dl class="colophon">
<div><dt>Practice</dt><dd>{e(P['intro'])} Design and code happen together, in the
browser, with real content from the first week. Handover is the test: you get
the site, one content file, and a short guide, and you stop needing me.</dd></div>
<div><dt>Availability</dt><dd>{e(P['availability'])}. One project at a time,
for a team of two to twenty who will maintain the site after I leave.</dd></div>
<div><dt>Contact</dt><dd><button type="button" class="copy-email" data-copy-email="{e(P['email'])}">{e(P['email'])}</button>
<span class="colophon-note">Copies the address. Replies within two working days.</span></dd></div>
<div><dt>Tools</dt><dd>{e(' · '.join(P['tools']))}. The list is short because
every tool on it is one a client can pick up after me.</dd></div>
</dl>
"""
open(os.path.join(ROOT, "index.html"), "w").write(chrome(
    f"{P['name']}, {P['role']}", P["intro"], "./", "home", home, templates_html(PROJECTS, "./")))

# ---- about: a register leaf ----
timeline = "\n".join(
    f'<li class="archive-row"><span class="no"></span>'
    f'<span class="archive-title">{e(t["what"])}</span>'
    f'<span class="kind"></span><span class="year">{e(t["years"])}</span></li>'
    for t in P["timeline"])
about = f"""
<div class="leaf-head">
<span class="no"></span>
<h1 class="leaf-title">About Mara Voss</h1>
<span class="kind">{e(P['role'])}</span>
<span class="year">Hobart</span>
</div>
<figure class="plate">
<img src="./{DESK_PLATE[0]}" alt="{e(DESK_PLATE[1])}" width="1200" height="900" decoding="async">
<figcaption><span>Timetable proofs and the ferry-crossing logbook</span><span>Hobart, 2026</span></figcaption>
</figure>
<div class="leaf-grid">
<div class="prose">{"".join(f"<p>{e(t)}</p>" for t in P['about'])}
<p>The list of tools is short on purpose: {e(', '.join(x.lower() for x in P['tools']))}.
If a project needs more than that, we talk about why before adding anything.</p></div>
</div>
<div class="tier-head"><h2>Timeline</h2></div>
<ol class="archive">{timeline}</ol>
<div class="tier-head"><h2>Start with the work</h2></div>
<ol class="entries">{entry_row(PROJECTS[0], 0, "./")}</ol>
{PREVIEW}
"""
open(os.path.join(ROOT, "about.html"), "w").write(chrome(
    f"About, {P['name']}", P["about"][0], "./", "about", about, templates_html(PROJECTS, "./")))

# ---- contact: a register leaf with the form in the title column ----
contact = f"""
<div class="leaf-head">
<span class="no"></span>
<h1 class="leaf-title">Contact</h1>
<span class="kind">Write to me</span>
<span class="year">Hobart</span>
</div>
<div class="leaf-grid contact-grid">
<div class="leaf-main">
<p class="prose">A short message with what your organisation does and what
is not working is plenty to start. If your information is tangled and your
team is small, that is the work I am set up for.</p>
<form data-contact-form novalidate>
<div class="field"><label for="f-name">Your name</label>
<input id="f-name" name="name" autocomplete="name" required placeholder="Jo Fielding">
<p class="error">Please add your name so I know who I am replying to.</p></div>
<div class="field"><label for="f-email">Email</label>
<input id="f-email" name="email" type="email" autocomplete="email" required placeholder="jo@example.org">
<p class="error">That email address looks incomplete. Check for a missing @ or ending.</p></div>
<div class="field"><label for="f-kind">Kind of project</label>
<select id="f-kind" name="kind">
<option>New site</option><option>Sorting an existing site</option>
<option>Design system in miniature</option><option>Accessibility pass</option>
<option>Not sure yet</option></select></div>
<div class="field"><label for="f-msg">What is tangled?</label>
<textarea id="f-msg" name="message" required placeholder="We run a small ferry service and our timetable is a PDF nobody can read on a phone."></textarea>
<p class="error">A sentence or two about the project helps me reply usefully.</p></div>
<button class="send" type="submit">Send message</button>
<p class="form-note">This is a fictional portfolio, so the form demonstrates
validation and a success state without sending anything. On a real site it
would post to a form endpoint, with email as the fallback.</p>
</form>
<div class="success" data-form-success hidden>
<h2 tabindex="-1">Message received.</h2>
<p>Thank you. In this fictional version nothing left your browser. On the real
site you would hear back within two working days.</p>
</div>
</div>
<aside class="leaf-side">
<dl class="facts">
<div><dt>Email</dt><dd><button type="button" class="copy-email" data-copy-email="{e(P['email'])}">{e(P['email'])}</button></dd></div>
<div><dt>Reply time</dt><dd>Two working days</dd></div>
<div><dt>Meetings</dt><dd>Video call, or in Hobart</dd></div>
<div><dt>Phone</dt><dd>By arrangement</dd></div>
</dl>
</aside>
</div>
"""
open(os.path.join(ROOT, "contact.html"), "w").write(chrome(
    f"Contact, {P['name']}", "Write to Mara Voss about a tangled site.",
    "./", "contact", contact))

# ---- case studies: the same table, continued at full width ----
for i, p in enumerate(PROJECTS):
    prev_p = PROJECTS[i - 1]
    nxt = PROJECTS[(i + 1) % len(PROJECTS)]
    steps = "\n".join(
        f'<div class="step"><span class="step-no">{i + 1:02d}.{j + 1}</span>'
        f'<div><h3>{e(s["step"])}</h3><p>{e(s["detail"])}</p></div></div>'
        for j, s in enumerate(p["process"]))
    body = f"""
{neighbours_html(PROJECTS, i, "../")}
<div class="leaf-head entry-head">
<span class="no">{i + 1:02d}</span>
<h1 class="leaf-title" data-vt-title>{e(p['title'])}</h1>
<span class="kind">{e(p['kind'])}</span>
<span class="year">{e(p['year'])}</span>
</div>
<div class="artefact-frame">
{artefact_html(p, "../", full=True)}
</div>
<div class="leaf-grid">
<div class="leaf-main">
<p class="summary">{e(p['summary'])}</p>
<h2 class="ruled-h">The problem</h2>
<div class="prose"><p>{e(p['problem'])}</p></div>
<h2 class="ruled-h">How it was built</h2>
{steps}
<h2 class="ruled-h">What changed</h2>
<div class="prose"><p>{e(p['outcome'])}</p></div>
</div>
<aside class="leaf-side">
{facts([("Client", p['client']), ("Year", p['year']), ("Role", p['role']),
        ("Built with", p['stack'])] + [tuple(f) for f in p['facts']])}
</aside>
</div>
<div class="tier-head"><h2>Next entry</h2></div>
<ol class="entries">{next_entry_html(nxt, (i + 1) % len(PROJECTS), "../")}</ol>
{PREVIEW}
"""
    open(os.path.join(ROOT, "projects", p["slug"] + ".html"), "w").write(chrome(
        f"{p['title']}, {P['name']}", p["summary"], "../", "home", body, templates_html(PROJECTS, "../")))

print("built", 3 + len(PROJECTS), "pages")

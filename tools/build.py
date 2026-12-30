#!/usr/bin/env python3
"""Prerender the static pages from data/content.json.

The JSON file is the CMS: edit it, run `python3 tools/build.py`, commit.
At runtime js/app.js also fetches the JSON and re-renders the work list,
so a content edit is visible even before a rebuild. The prerendered HTML
is the no-JS / file:// fallback core.
"""
import json, html, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.load(open(os.path.join(ROOT, "data/content.json")))
P, PROJECTS = data["person"], data["projects"]
e = html.escape

FONTS = ("https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;900"
         "&family=IBM+Plex+Mono:wght@400;500&family=JetBrains+Mono:wght@400;700"
         "&family=Space+Mono:wght@400;700&display=swap")

PREPAINT = """<script>
(function(){var d=document.documentElement,t=null,m=null;
try{t=localStorage.getItem('ptl-theme');m=localStorage.getItem('ptl-motion')}catch(x){}
var h=location.hash.match(/theme=([a-z0-9]+)/i);if(h)t=h[1].toLowerCase();
if(['minimal','swiss','brutalist','y2k','terminal'].indexOf(t)<0)
t=matchMedia('(prefers-color-scheme: dark)').matches?'terminal':'minimal';
d.setAttribute('data-theme',t);
var r=m?m==='reduced':matchMedia('(prefers-reduced-motion: reduce)').matches;
d.setAttribute('data-motion',r?'reduced':'full');if(!r)d.classList.add('motion');
setTimeout(function(){d.classList.remove('motion');
document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in')})},3500);
})();
</script>"""

SKINS = [("minimal", "Modern minimal"), ("swiss", "Swiss editorial"),
         ("brutalist", "Brutalist"), ("y2k", "Y2K tacky"), ("terminal", "Terminal")]

def chrome(title, desc, base, current, body):
    nav = "".join(
        f'<a href="{base}{href}"{" aria-current=\"page\"" if key == current else ""}>{label}</a>'
        for key, href, label in [("home", "index.html", "Work"),
                                 ("about", "about.html", "About"),
                                 ("contact", "contact.html", "Contact")])
    skins = "".join(
        f'<button type="button" data-set-theme="{k}" aria-pressed="false">{label}</button>'
        for k, label in SKINS)
    return f"""<!DOCTYPE html>
<html lang="en" data-theme="minimal" data-motion="full" data-base="{base}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{FONTS}" rel="stylesheet">
<link rel="stylesheet" href="{base}css/style.css">
{PREPAINT}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<nav class="nav" aria-label="Main">
<a class="brand" href="{base}index.html">MV</a>{nav}
<button type="button" data-switcher-open aria-expanded="false" aria-haspopup="true">Skin: <span data-theme-name>minimal</span></button>
</nav>
<div class="switcher" hidden role="dialog" aria-label="Theme and motion settings">
<h2>Choose a skin</h2>
<div class="skin-grid">{skins}</div>
<div class="row"><span>Motion</span>
<button type="button" class="toggle" data-motion-toggle aria-pressed="false">Full</button></div>
<p>Your choice is saved on this device and written to the address bar as
#theme=swiss, so a link can carry a skin with it. Press T to cycle skins,
Escape to close this panel.</p>
</div>
<main id="main">
{body}
</main>
<footer><div class="wrap"><div class="foot-grid">
<p>{e(P['name'])} is a fictional designer. Every client, project, and number on
this site was invented for a design lab exercise in wearing five skins at once.</p>
<div>
<button type="button" class="copy-email" data-copy-email="{e(P['email'])}">{e(P['email'])} (copy)</button>
<div class="foot-links">
<a href="{base}index.html">Work</a><a href="{base}about.html">About</a>
<a href="{base}contact.html">Contact</a></div>
<p class="meta" style="margin-top:14px">&copy; <span data-year>2026</span> {e(P['name'])}</p>
</div></div></div></footer>
<script src="{base}js/app.js" defer></script>
</body>
</html>
"""

def spec(rows):
    return '<dl class="spec">' + "".join(
        f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in rows) + "</dl>"

def work_rows(base):
    return "".join(
        f'<li class="work-row"><a href="{base}projects/{p["slug"]}.html" data-hue="{p["hue"]}" '
        f'data-mark="{e(p["mark"])}"><span class="idx">{i+1:02d}</span>'
        f'<span class="title">{e(p["title"])}</span><span class="kind">{e(p["kind"])}</span>'
        f'<span class="year">{p["year"]}</span></a></li>'
        for i, p in enumerate(PROJECTS))

# ---- home ----
home = f"""
<header class="hero wrap">
<h1 class="hero-name">{e(P['displayName'])}</h1>
<div class="marquee" aria-hidden="true"><span>welcome 2 my site!! sign the guestbook ~*~ best viewed at 800x600 ~*~ now with five skins ~*~ welcome 2 my site!! sign the guestbook ~*~ best viewed at 800x600 ~*~ now with five skins ~*~&nbsp;</span></div>
<div class="hero-sub">
<p class="hero-intro">{e(P['intro'])}</p>
{spec([("Role", P['role']), ("Based in", P['location']),
       ("Availability", P['availability']), ("Projects below", str(len(PROJECTS)) + " case studies")])}
</div>
</header>
<section class="wrap" aria-labelledby="work-h">
<div class="section-head"><h2 id="work-h">Selected work</h2>
<span class="label">2024 to 2026</span></div>
<ol class="work-list" data-work-list>{work_rows("./")}</ol>
<div class="preview" aria-hidden="true"><span class="mark"></span></div>
<noscript><p class="form-note">You are reading the prerendered core of this site.
The work list above is complete; JavaScript only adds the skin switcher,
the cursor preview, and live rendering from data/content.json.</p></noscript>
</section>
<section class="wrap reveal" aria-labelledby="do-h">
<div class="section-head"><h2 id="do-h">What I do</h2><span class="label">Four services</span></div>
<ul class="rows">{"".join(f"<li><h3>{e(s['name'])}</h3><p>{e(s['detail'])}</p></li>" for s in P['services'])}</ul>
</section>
<section class="wrap reveal" aria-labelledby="how-h">
<div class="section-head"><h2 id="how-h">How a project runs</h2><span class="label">Three stages</span></div>
<ul class="rows">
<li><h3>Sort</h3><p>We list everything the site must say, in the words your visitors use. Most projects get shorter here.</p></li>
<li><h3>Build</h3><p>Design and code happen together, in the browser, with your real content from the first week.</p></li>
<li><h3>Hand over</h3><p>You get the site, one content file, and a short guide. The test of the work is whether you still need me. You should not.</p></li>
</ul>
</section>
<section class="wrap reveal"><div class="panel">
<p class="lede">One project slot opens in March 2027. If your information is
tangled and your team is small, that is the work I am set up for.</p>
<a class="btn" href="./contact.html">Start a conversation</a>
<a class="btn ghost" href="./about.html">Read about me first</a>
</div></section>
"""
open(os.path.join(ROOT, "index.html"), "w").write(chrome(
    f"{P['name']}, {P['role']}", P["intro"], "./", "home", home))

# ---- about ----
about = f"""
<header class="case-hero wrap">
<span class="label">About</span>
<h1 class="case-title">Typesetter first, developer second.</h1>
<div class="hero-sub">
<div class="prose" style="grid-column:1/8">{"".join(f"<p>{e(t)}</p>" for t in P['about'])}</div>
{spec([("Name", P['name']), ("Role", P['role']), ("Based in", P['location']),
       ("Availability", P['availability'])])}
</div></header>
<section class="wrap reveal" aria-labelledby="tl-h">
<div class="section-head"><h2 id="tl-h">Timeline</h2><span class="label">2012 to now</span></div>
<ul class="rows">{"".join(f"<li><h3>{e(t['years'])}</h3><p>{e(t['what'])}</p></li>" for t in P['timeline'])}</ul>
</section>
<section class="wrap reveal" aria-labelledby="tools-h">
<div class="section-head"><h2 id="tools-h">Tools</h2><span class="label">Kept small on purpose</span></div>
<ul class="rows">{"".join(f"<li><h3>{e(t)}</h3><p></p></li>" for t in P['tools'])}</ul>
<p class="prose" style="margin-top:28px">The list is short because every tool
on it is one a client can pick up after me. If a project needs more than this,
we talk about why before adding anything.</p>
</section>
<section class="wrap reveal"><div class="panel">
<p class="lede">The fastest way to judge the work is to read a case study.</p>
<a class="btn" href="./projects/{PROJECTS[0]['slug']}.html">Read {e(PROJECTS[0]['title'])}</a>
</div></section>
"""
open(os.path.join(ROOT, "about.html"), "w").write(chrome(
    f"About, {P['name']}", P["about"][0], "./", "about", about))

# ---- contact ----
contact = f"""
<header class="case-hero wrap">
<span class="label">Contact</span>
<h1 class="case-title">Tell me what is tangled.</h1>
<div class="hero-sub">
<p class="hero-intro">One project slot opens in March 2027. A short message
with what your organisation does and what is not working is plenty to start.</p>
{spec([("Email", P['email']), ("Based in", P['location']),
       ("Reply time", "Two working days"), ("Availability", P['availability'])])}
</div></header>
<section class="wrap reveal" aria-labelledby="form-h">
<div class="section-head"><h2 id="form-h">Write to me</h2><span class="label">Four fields</span></div>
<div class="case-grid" style="margin-top:36px"><div class="case-main">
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
<button class="btn" type="submit">Send message</button>
<p class="form-note" style="margin-top:16px">This is a fictional portfolio, so
the form demonstrates validation and a success state without sending anything.
On a real site it would post to a form endpoint, with email as the fallback.</p>
</form>
<div class="success" data-form-success hidden>
<h2 tabindex="-1">Message received.</h2>
<p>Thank you. In this fictional version nothing left your browser. On the real
site you would hear back within two working days.</p>
</div>
</div>
<aside class="case-side">
{spec([("Prefer email", P['email']), ("Phone", "By arrangement"),
       ("Meetings", "Video call or in Hobart")])}
</aside></div>
</section>
"""
open(os.path.join(ROOT, "contact.html"), "w").write(chrome(
    f"Contact, {P['name']}", "One project slot opens in March 2027.", "./", "contact", contact))

# ---- case studies ----
for i, p in enumerate(PROJECTS):
    nxt = PROJECTS[(i + 1) % len(PROJECTS)]
    steps = "".join(f'<div class="step"><h3>{e(s["step"])}</h3><p>{e(s["detail"])}</p></div>'
                    for s in p["process"])
    body = f"""
<header class="case-hero wrap">
<span class="label">Case study {i+1:02d} / {len(PROJECTS):02d}</span>
<h1 class="case-title">{e(p['title'])}</h1>
<p class="lede">{e(p['summary'])}</p>
<div class="case-visual" data-hue="{p['hue']}" role="img"
aria-label="Abstract colour panel for {e(p['title'])}, marked {e(p['mark'])}">
<span class="mark">{e(p['mark'])}</span>
<span class="cap">{e(p['kind'])}</span></div>
</header>
<div class="wrap"><div class="case-grid">
<div class="case-main">
<h2>The problem</h2><div class="prose"><p>{e(p['problem'])}</p></div>
<h2>How it was built</h2>{steps}
<h2>What changed</h2><div class="prose"><p>{e(p['outcome'])}</p></div>
</div>
<aside class="case-side">
{spec([("Client", p['client']), ("Year", p['year']), ("Role", p['role']),
       ("Built with", p['stack'])] + [tuple(f) for f in p['facts']])}
</aside>
</div>
<a class="next-project" href="./{nxt['slug']}.html">
<span class="label">Next case study</span>
<span class="title">{e(nxt['title'])}</span></a>
</div>
"""
    open(os.path.join(ROOT, "projects", p["slug"] + ".html"), "w").write(chrome(
        f"{p['title']}, {P['name']}", p["summary"], "../", "home", body))

print("built", 3 + len(PROJECTS), "pages")

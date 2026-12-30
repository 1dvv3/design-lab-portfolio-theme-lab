#!/usr/bin/env python3
"""Working miniatures ("artefacts") for portfolio-theme-lab v2 — hard-stuff builder.

CONTRACT (layout + polish builders — this is the agreed interface):

  Pages link, in order:
    <link rel="stylesheet" href="{base}css/artefacts.css">   (after style.css)
    <script src="{base}js/artefacts.js" defer></script>
    <script src="{base}js/preview.js" defer></script>

  Home / any index of entries:
    entry row   <li class="entry">
                  <a data-entry data-slug="ferry-fieldnotes"
                     href="{base}projects/ferry-fieldnotes.html">
                    <span class="no">01</span>
                    <span class="entry-title" data-entry-title>Fieldnotes for Ferries</span>
                    <span class="kind">…</span><span class="year">2026</span></a>
                  <div class="entry-artefact" data-artefact-mount="ferry-fieldnotes">
                    {artefact_html(project, base)}        <!-- inline strip -->
                  </div>
                </li>
    templates   {templates_html(PROJECTS, base)}  <!-- once, before </body> -->
    preview     optional <div class="preview" data-preview aria-hidden="true"></div>
                (js/preview.js creates it if absent)

  Case page:
    title       <h1 data-vt-title>…</h1>
    artefact    {artefact_html(project, base, full=True)}   <!-- carries data-vt-artefact -->
    next entry  {next_entry_html(next_project, next_index, base)}  (Next.N chain;
                include templates_html too so its hover preview works)
    slivers     {neighbours_html(PROJECTS, i, base)}  (prev/next edge slivers)

  Artefact data lives in data/content.json under project["artefact"].
  Miniatures are real DOM (tables/lists/buttons), hydrated by js/artefacts.js:
  ferry clock + countdown + route tabs, ledger entry buttons + CSV export,
  canopy street filter, shelf renewals, signal today/now marking.
  No ids inside artefacts (clones must not duplicate ids) — classes/data only.
"""
import html

e = html.escape

SUMMARIES = {
    "ferry": "Working miniature: ferry departure board with route tabs, next sailings and a live Hobart clock.",
    "ledger": "Working miniature: market cash book. Six entry buttons, a running total and CSV export.",
    "canopy": "Working miniature: street tree register. Type a street name to filter the trees on it.",
    "shelf": "Working miniature: library loans list with one-screen renewals.",
    "signal": "Working miniature: community radio week grid with today and the programme on air marked.",
}


def _plate(a, base):
    if not a.get("plate"):
        return ""
    return (f'<figure class="art-plate"><img src="{base}{e(a["plate"])}" '
            f'alt="{e(a.get("plateAlt", ""))}" loading="lazy" width="960" height="540"></figure>')


def _head(a, right=""):
    return (f'<div class="art-head"><span class="art-name">{e(a["head"])}</span>'
            f'<span class="art-live">{right}</span></div>')


def _ferry(a, base, full):
    tabs, lists = [], []
    for i, r in enumerate(a["routes"]):
        tabs.append(f'<button type="button" class="art-tab" data-ferry-tab="{i}" '
                    f'aria-pressed="{"true" if i == 0 else "false"}">{e(r["name"])}</button>')
        rows = "".join(
            f'<li class="art-row{" is-cancelled" if "Cancelled" in s else ""}">'
            f'<time data-sailing="{t}">{t}</time><span>{e(s)}</span></li>'
            for t, s in r["sailings"])
        lists.append(f'<ol class="art-list" data-ferry-list="{i}"{"" if i == 0 else " hidden"}>{rows}</ol>')
    return (_plate(a, base)
            + _head(a, '<span data-ferry-clock>Hobart --:--</span>')
            + '<div class="art-next"><span class="art-next-label">Next boat</span>'
              '<strong data-ferry-next>07:40</strong>'
              '<span data-ferry-countdown></span></div>'
            + f'<div class="art-tabs" role="group" aria-label="Route">{"".join(tabs)}</div>'
            + "".join(lists))


def _money(n):
    return f'{"−" if n < 0 else ""}${abs(n)}'


def _ledger(a, base, full):
    total = sum(v for _, v in a["entries"])
    rows = "".join(f'<li class="art-row"><span>{e(k)}</span>'
                   f'<span class="art-amt" data-amt="{v}">{_money(v)}</span></li>'
                   for k, v in a["entries"])
    btns = "".join(f'<button type="button" class="art-btn" data-ledger-add="{e(k)}" '
                   f'data-amt="{v}">{e(k)}<span>{_money(v)}</span></button>'
                   for k, v in a["buttons"])
    return ((_plate(a, base) if full else "")
            + _head(a, f'<span data-ledger-total>{_money(total)}</span> in the tin')
            + f'<ol class="art-list" data-ledger-list>{rows}</ol>'
            + f'<div class="art-btns">{btns}</div>'
            + '<div class="art-foot"><button type="button" class="art-link" data-ledger-undo>Undo last</button>'
              '<button type="button" class="art-link" data-ledger-csv>Export CSV</button></div>')


def _canopy(a, base, full):
    rows = "".join(
        f'<li class="art-row art-tree" data-street="{e(st.lower())}">'
        f'<span class="art-no">{e(no)}</span>'
        f'<span class="art-tree-main"><strong>{e(sp)}</strong><span>{e(note)}</span></span>'
        f'<span class="art-street">{e(st)}</span></li>'
        for no, st, sp, note in a["rows"])
    return (_plate(a, base)
            + _head(a, e(a["total"]))
            + '<label class="art-search"><span>Street name</span>'
              '<input type="search" data-canopy-search placeholder="Wentworth" '
              'aria-label="Search trees by street name" autocomplete="off"></label>'
            + f'<ol class="art-list" data-canopy-list>{rows}</ol>'
            + '<p class="art-empty" data-canopy-empty hidden>No trees on that street yet. '
              'Try Wentworth, Bay Road or Hill Street.</p>')


def _shelf(a, base, full):
    rows = "".join(
        f'<li class="art-row art-loan"><span class="art-loan-main"><strong>{e(t)}</strong>'
        f'<span>{e(s)}</span></span>'
        f'<span class="art-due" data-due-offset="{d}">Due soon</span>'
        f'<button type="button" class="art-btn art-renew" data-renew>Renew</button></li>'
        for t, s, d in a["loans"])
    return ((_plate(a, base) if full else "")
            + _head(a, '<span data-shelf-count>3 loans</span>')
            + f'<ol class="art-list" data-shelf-list>{rows}</ol>'
            + '<div class="art-foot"><button type="button" class="art-link" data-renew-all>'
              'Renew all three</button><span data-shelf-note>One screen, no login wall.</span></div>')


def _signal(a, base, full):
    days = []
    for i, (day, progs) in enumerate(a["days"]):
        rows = "".join(f'<li class="art-prog" data-prog-time="{t}"><time>{t}</time>'
                       f'<span>{e(name)}</span></li>' for t, name in progs)
        days.append(f'<section class="art-day" data-day="{i}"><h3>{e(day)}</h3>'
                    f'<ol class="art-list">{rows}</ol></section>')
    return ((_plate(a, base) if full else "")
            + _head(a, '<span data-signal-now>On air now</span>')
            + f'<div class="art-week">{"".join(days)}</div>')


RENDERERS = {"ferry": _ferry, "ledger": _ledger, "canopy": _canopy,
             "shelf": _shelf, "signal": _signal}


def artefact_html(project, base="./", full=False):
    """One working miniature. full=True for the case-page artefact."""
    a = project["artefact"]
    kind = a["kind"]
    vt = ' data-vt-artefact' if full else ""
    return (f'<div class="artefact{" is-full" if full else ""}" data-artefact="{kind}" '
            f'data-slug="{e(project["slug"])}" role="group" '
            f'aria-label="{e(SUMMARIES[kind])}"{vt}>'
            f'{RENDERERS[kind](a, base, full)}</div>')


def templates_html(projects, base="./"):
    """Hidden <template> per project; js/preview.js clones these into the plane."""
    return "".join(
        f'<template data-artefact-template="{e(p["slug"])}">{artefact_html(p, base)}</template>'
        for p in projects)


def next_entry_html(project, index, base="../"):
    """Next.N chain row for case pages — same entry contract as home."""
    return (f'<li class="entry entry-next"><a data-entry data-slug="{e(project["slug"])}" '
            f'href="{base}projects/{e(project["slug"])}.html">'
            f'<span class="no">Next.{index + 1}</span>'
            f'<span class="entry-title" data-entry-title>{e(project["title"])}</span>'
            f'<span class="kind">{e(project["kind"])}</span>'
            f'<span class="year">{project["year"]}</span>'
            f'<span class="entry-arrow" aria-hidden="true">→</span></a>'
            f'<div class="entry-artefact" data-artefact-mount="{e(project["slug"])}">'
            f'{artefact_html(project, base)}</div></li>')


def neighbours_html(projects, i, base="../"):
    """Prev/next edge slivers for case pages (hover/focus summons the miniature)."""
    out = []
    for label, j, side in (("Previous", i - 1, "prev"), ("Next", i + 1, "next")):
        if 0 <= j < len(projects):
            p = projects[j]
            out.append(
                f'<a class="sliver sliver-{side}" data-entry data-slug="{e(p["slug"])}" '
                f'href="{base}projects/{e(p["slug"])}.html" '
                f'aria-label="{label} project: {e(p["title"])}">'
                f'<span class="sliver-no">{j + 1:02d}</span>'
                f'<span class="sliver-title" data-entry-title>{e(p["title"])}</span></a>')
    return "".join(out)

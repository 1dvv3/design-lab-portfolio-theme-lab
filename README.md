# Mara Voss — the register

A fictional designer/developer portfolio (Mara Voss, Hobart) set as one
ruled editorial register: masthead, five project entries, an earlier-work
archive tier, and a colophon. No hero, no services/process/CTA sections,
no skin switcher — v2 commits to the single style v1 was rehearsing.
The v1 five-skin site is preserved at the `v1` git tag.

**Pages:** home (the register), five case studies under `projects/` that
continue the same table at full width, about and contact as register
leaves. Case studies chain with neighbour slivers and a Next.N entry row
instead of returning to a menu.

## The system

- Paper `#f3f3f0`, ink `#16191b`, hairlines, tabular numerals, and one
  vermilion `#c63d14` with clerical jobs only: current-entry number,
  focus ring, selection, next-entry arrow. Never a fill, never body text.
- Archivo (variable, width axis) for display and body; IBM Plex Mono for
  data only — entry numbers, years, times, fact values. Sentence case
  throughout; label:value rows survive only where the label is data a
  reader would look up.
- The name is set at measure width and cropped by its cap height, as in
  v1; on mobile it wraps to two cropped lines and the miniature artefacts
  move inline under each entry.
- Each entry summons a working miniature of the project itself (departure
  board, cash book, tree register, loans list, week grid) — real DOM
  prerendered from `data/content.json`, with a generated photographic
  plate per project in `assets/plates/`. Hover/focus summons it on a
  cursor-follow plane; touch and no-JS get it inline; clicking through
  morphs title + artefact into the case page via cross-document View
  Transitions, with an instant-load fallback. Scrolling rules each
  hairline in (native scroll-driven animation, finished rule as the
  resting state) and marks the centred entry's number vermilion.

## Content pipeline

All content lives in `data/content.json` (artefact data under
`projects[].artefact`). `python3 tools/build.py` prerenders every page —
that HTML is the complete no-JS site; JavaScript only summons
miniatures, runs the ferry clock, marks the current entry, and handles
the form and copy-email button. There is no runtime re-render.

Markup contracts between builders are documented at the top of
`tools/build.py` (layout) and `tools/artefacts.py` (miniatures).

## How to run

Open `index.html`, or serve the folder:

```sh
python3 -m http.server 8000
```

Relative paths throughout; works from `file://` and GitHub Pages. Only
external dependency is Google Fonts (Archivo + IBM Plex Mono), free.
No JS libraries.

All people, clients, projects, and numbers are fictional, and the footer
says so.

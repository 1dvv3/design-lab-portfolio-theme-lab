# Portfolio Theme Lab

A fictional designer/developer portfolio (Mara Voss, Hobart) built as a theme
laboratory: the same content wears five complete skins, switched live.

**Pages:** home (giant-name hero, spec sheet, ruled work list, services,
process), five full case-study pages under `projects/`, about, contact with a
validated form.

## The five skins

| Skin | System |
| --- | --- |
| Modern minimal | Warm bone `#faf7f0`, Archivo 500 sentence case, 14px radius, glass pill nav |
| Swiss editorial | Paper/ink/red `#c80018`, uppercase Archivo 700, zero radius, red rule on the hero name |
| Brutalist | Pure black/white, safety orange fills, Archivo 900, 3px borders, hard offset shadows, instant hovers |
| Y2K tacky | Chrome-gradient hero text, bubble pink/blue/lime, Verdana + Comic Sans, gloss pills, marquee, sparkle marks |
| Terminal | Phosphor green `#33ff66` on near-black, JetBrains Mono everywhere, `//` labels, blinking cursor after the name |

Switch via the **Skin** button in the nav, the `T` key, or a link hash such as
`index.html#theme=swiss`. The choice persists in `localStorage`; a first visit
with a dark OS preference starts in terminal. A motion toggle in the same
panel switches between full and reduced motion, defaulting to the OS
`prefers-reduced-motion` setting. Every skin keeps body text at 4.5:1 contrast
or better.

## Techniques borrowed from the reference sites

- **surya-aditya (signature):** three-variable palette (`--b/--w/--a`),
  grid-as-variable (`--g` gutter, `--col` column unit), binary type scale,
  giant cropped nowrap name sized to measure, label:value spec-sheet rows,
  ruled work list with a lerped cursor-follow preview.
- **adamperlis:** floating glass pill nav (minimal skin), copy-email button
  with a width-locked "Copied" swap, pre-paint class script with a 3.5s
  failsafe so content is never trapped hidden.
- **Vide Infra house system (discovermarket et al.):** house easing
  `cubic-bezier(.25,.74,.22,.99)`, rolling colour-fill hovers, generous
  section rhythm.
- **follow.art:** commitment to flat colour fields in the work-row hover and
  case visuals; square corners where the skin demands it.
- **Playbook variant guidance:** Swiss, brutalist, Y2K, and terminal skins
  follow the per-variant recipes (fonts, colour, radius, motion character).

No reference-site copy, imagery, logos, or brand palettes were used. All
people, clients, projects, and numbers are fictional and labelled as such in
the footer.

## CMS-driven content

All content lives in `data/content.json`. Two paths render it:

1. `python3 tools/build.py` prerenders every page from the JSON. That HTML is
   the complete no-JS / `file://` fallback core.
2. At runtime `js/app.js` fetches the JSON and re-renders the work list, so a
   content edit shows up before the next rebuild. If the fetch fails (for
   example on `file://`), the prerendered rows simply stay.

## How to run

No build step needed to view: open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/
```

All paths are relative, so it works from `file://` and from a GitHub Pages
project subpath. The only external dependency is Google Fonts (Archivo, IBM
Plex Mono, JetBrains Mono, Space Mono); every skin stays legible on system
fallbacks if fonts fail. No JavaScript libraries are used: the preview lerp,
reveals, switcher, and form validation are hand-rolled vanilla JS animating
transform and opacity only.

To change content: edit `data/content.json`, run `python3 tools/build.py`,
commit. To add a skin: add one `html[data-theme="..."]` token block in
`css/style.css` and one entry in the switcher list in `tools/build.py`.

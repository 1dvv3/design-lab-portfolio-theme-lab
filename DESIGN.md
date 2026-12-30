---
name: Portfolio Theme Lab
description: One fictional portfolio wearing five skins. Three core variables (--b ground, --w ink, --a accent) plus grid-as-variable; the switcher remaps tokens live, components never hard-code colour. Accent job: hover fields, primary button, focus ring, selection. Accent is never body text and never a section background, except the work-row hover field where it becomes the row.
colors:
  minimal:   {b: "#faf7f0", w: "#262019", a: "#9a3b1f", on-a: "#fff8f2", muted: "#5c5142", surface: "#f1ece1"}
  swiss:     {b: "#f7f5f0", w: "#111110", a: "#c80018", on-a: "#ffffff", muted: "#4f4f4a", surface: "#efede6"}
  brutalist: {b: "#ffffff", w: "#000000", a: "#ff4d00", on-a: "#000000", muted: "#1c1c1c", surface: "#ffffff"}
  y2k:       {b: "#fdf3fb", w: "#1a1a2e", a: "#6d28d9", on-a: "#ffffff", muted: "#43355e", surface: "#ffffff"}
  terminal:  {b: "#0a0f0a", w: "#d7f5d2", a: "#33ff66", on-a: "#04140a", muted: "#9fd89b", surface: "#101a10"}
typography:
  display: {family: "Archivo (JetBrains Mono in terminal)", weight: "500 minimal / 700 swiss+terminal / 900 brutalist+y2k", size: "hero calc((100vw - 2g) * .158), cropped to .78em", tracking: "-0.04em minimal"}
  body: {family: "Archivo (Verdana in y2k, JetBrains Mono in terminal)", size: "17px", lineHeight: 1.55}
  meta: {family: "IBM Plex Mono (Space Mono brutalist, Comic Sans y2k)", size: "12-13px", tracking: "0.12em uppercase labels"}
rounded: {minimal: "14px / pill nav", swiss: "0", brutalist: "0", y2k: "26px / pill everything", terminal: "0"}
spacing: {g: "clamp(20px, 4vw, 56px) gutter = margin = section padding", col: "calc((100vw - 2g - 11g) / 12)"}
---

# Design notes

## Overview
Index system, not card system. Giant cropped name, label:value spec sheet,
ruled work rows. Binary type scale: huge display, 17px body, 12-13px mono
labels, almost nothing in between. Whitespace philosophy: rules and space,
never boxes, except the one panel per page and the floating nav/switcher.

## Colors
Three variables per skin (`--b/--w/--a`) plus alpha-derived hairlines and a
muted ink checked at 4.5:1 or better against its ground in every skin
(minimal muted #5c5142 on #faf7f0 is about 6.9:1; terminal muted #9fd89b on
#0a0f0a about 11:1; y2k body #1a1a2e on pastel about 13:1; brutalist accent
#ff4d00 is only ever a fill under black text, about 5.9:1, never text on
white). Pure black/white appear only in the brutalist skin, deliberately.

## Typography
Archivo carries four skins at different weights and cases, which is the point:
the skin changes weight, case, tracking, and radius before it changes family.
Terminal swaps everything to JetBrains Mono (tested glyphs Il1 O0), Y2K drops
to Verdana body and Comic Sans labels, period-correct. Display line-height
0.82 with a cap-height crop (height .78em, overflow clip) on the hero name.

## Layout
Grid-as-variable: `--g` is gutter, page margin, and section padding at once;
`--col` derives the 12-column unit from it. Hero meta and case-study sidebars
sit on the same grid. Mobile is a recomposition, not a shrink: spec sheet
stacks under the intro, work rows drop the kind column, hero name re-derives
from viewport width so it never overflows at 320px.

## Elevation and depth
Hairlines and surface tone only in minimal/swiss/terminal. Brutalist gets the
hard offset shadow (its genre), Y2K gets soft coloured gloss shadows (its
genre). No skin mixes border plus wide soft shadow except Y2K, on purpose.

## Shapes
One radius geometry per skin, tokenised as `--radius` and `--radius-pill`:
soft 14px minimal, zero swiss/brutalist/terminal, bubble 26px Y2K.

## Components
Floating pill nav, skin switcher dialog, spec sheet (dl label:value rows),
ruled work list with cursor-follow colour preview, case visual panel,
validated contact form with inline errors and in-place success, copy-email
button with label swap. All consume tokens only.

## Do's and Don'ts
- Do remap tokens to add a skin; do not add component-level colour.
- Do keep accent to hover fields, primary button, focus, selection.
- Don't add cards, icon tiles, stat strips, kickers, or gradient text
  outside the Y2K skin, where chrome gradient text is the genre.
- Don't use bounce easing outside Y2K; house easing is
  cubic-bezier(.25,.74,.22,.99), reveals expo-out.
- Don't hide content behind JS: prerendered HTML is the complete site.

## Responsive behavior
Breakpoints at 860/820/700/560px. No horizontal overflow at 320px: hero type
is derived from viewport minus gutters, rows use minmax-free grids that drop
columns, nav compresses and drops the brand mark. Touch targets 40px or more,
44px in the switcher.

## Known gaps
- Case visuals are authored gradient panels with a typographic mark, not
  photography; the fictional clients have no real imagery to show.
- The contact form is a front-end demonstration; no endpoint is wired.
- Font loading depends on Google Fonts; system fallbacks keep every skin
  legible offline, and Y2K/terminal fallbacks are period-appropriate anyway.

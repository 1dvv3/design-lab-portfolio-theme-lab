---
name: Mara Voss register
description: One committed style — an editorial register. Paper, ink, hairlines, tabular numerals, one vermilion. The portfolio is a single ruled table (masthead, five entries, archive tier, colophon); entries summon working miniatures of the projects themselves.
colors:
  paper: "#f3f3f0"
  ink: "#16191b"
  muted: "#4c5457"
  signal: "#c63d14"
  hairline: "rgba(22,25,27,.18)"
  rule: "rgba(22,25,27,.55)"
typography:
  display: {family: "Archivo variable, wdth 108", weight: "560-640", size: "masthead clamp(80px, 13vw, 192px), never cropped; entries 38-64px", tracking: "-0.025em to -0.035em", case: "sentence case throughout, masthead included"}
  body: {family: "Archivo", size: "17px", lineHeight: 1.55}
  data: {family: "IBM Plex Mono", size: "13-15px", use: "entry numbers, years, times, fact values — data only, never decorative labels"}
rounded: "0 everywhere"
spacing: {g: "clamp(20px, 4vw, 64px) gutter = margin", columns: "72px no. / 1fr title / 180-320px kind / 88px year, shared by entries, archive, colophon, leaves"}
---

# Design notes

## Overview
A typeset timetable at portfolio scale — departure board, library
catalogue, council register. The chrome is the demonstration: if the
index is beautiful to scan, the pitch (complicated information made
legible) is proven before a case study opens. V1's five skins, switcher,
services/process/CTA sections, eyebrow/counting labels, gradient
placeholder visuals, and repeated availability are deleted; the v1 site
lives at the `v1` tag.

## Colour
Neutral paper (not cream), near-black ink, muted ink at 7.1:1 on paper.
Vermilion is a signal, not a brand colour: current-entry number, focus
ring, selection, next arrow, live-clock accents. Project hues are
quarantined inside the five miniatures. No surface tints, panels, or
shadows — hierarchy is rules and space.

## Typography
Binary scale: masthead huge, entry titles 38–64px,
everything else 15–17px. The name is a logotype, signed into the
register: "Mara" upright and expanded (wdth 118, weight 640), "Voss"
italic and narrower (wdth 94, weight 470), closed by a vermilion full
stop, standing on a 2px baseline rule and indented to the title
column. The full name is always inside the measure — nothing is
cropped or clipped, on any viewport. On load the letters set into
the line one by one; on hover Mara widens to 125 while Voss tightens
to 84, the signature justifying itself. The header repeats the mark
small. Tabular numerals wherever numbers align.
Mono is the data voice; if a mono label could be deleted without losing
information, it was deleted.

## Layout
One table, no sections. Header is a sticky register header row, not a
floating pill. Case studies keep the entry row position, put the
artefact at full column width, and set facts in the side columns;
process steps are numbered sub-entries (01.1, 01.2…). Two-tier index:
five selected entries with miniatures, then print-era archive rows.
Mobile is a recomposition: the name stacks as two whole lines (Mara
on the number column, Voss stepped in under it), kind
moves under the title (never hidden), miniatures go inline.

## Motion
House easing `cubic-bezier(.25,.74,.22,.99)`. Motion budget is spent on
the preview plane (lerp, velocity tilt, settle) and the 0.36s
cross-document view transition. Scrolling the register rules each
hairline in from the left margin (native scroll-driven animation,
`animation-timeline: view()`; the resting CSS is the finished rule, so
unsupported browsers lose nothing) and the entry crossing the viewport
centre takes the vermilion number. Hover/focus inks the title underline
vermilion — no lift, no flood. Reduced motion: anchored preview, no
tilt, rules pre-drawn, instant transitions, clock without ticking
animation. Content is complete with no JS.

## Imagery
Generated photographic plates per project (`assets/plates/`, WebP,
<300KB each) sit inside the miniatures and case pages; the working
miniature itself is real DOM, readable and operable at preview size.
No gradient placeholders, no stock.

## Don'ts
- No eyebrow labels, chips, tags, or counting annotations.
- No hero one-liner + small note; the table just starts.
- No second skin or dark-mode identity swap.
- Signal never fills a row and never sets body text.

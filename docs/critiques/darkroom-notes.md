# Darkroom: design notes (producer, branch exp/v2-darkroom)

Territory 3 in `docs/research/visual-references.md`. Preview: `site/previews/darkroom/` (EN `index.html`, PT-BR `pt.html`). Not approved for production art direction.

## Concept
A synthetic rent roll is a print in a tray. Holding the dial develops it. Each row is checked against six deterministic rules read from its own cells (unit id, owner present, rent reads one way, fee reads one way, payout key belongs to one owner, not a repeat). Rows that pass develop first; rows with only a locale-format difference (e.g. `1.420,00`) develop later; rows that fail a check never develop by waiting. They stay in fog until the person answers a safelight-red question (1 bulk question for three empty fees; 3 single questions for `0,08`, the two J. Okafor payout keys, and a repeated unit). Answers are an overlay: the original cell stays in the DOM (`<del>`) and each answer has Undo. When all are answered a total row develops, the first result appears (fees due, computed from the sheet and the answers), and a simulated "keep this print" handoff turns the room lights on.

## Why this form
The thesis is "value before commitment, ask only about what is genuinely uncertain". Development makes the two halves visible in one object: waiting buys evidence (rows come up in order of checks passed), and what waiting cannot buy is what remains foggy. Certainty is a count of checks, never a model confidence (the reference does not show confidence either).

## Craft decisions
- One WebGL2 fragment shader over the tray and print: developer-tray caustics and ripples that respond to agitation (dark), a lightbox sheen (light), silver grain re-seeded about 12 times a second, developer mottle streaks, fog that tightens as each row develops, red haze on held rows, a lamp falloff over the paper.
- The table is real DOM beneath. Ink emergence (opacity, bleed) is CSS driven by a per-row `--dev` variable, so the shader is decoration and the meaning survives without it. No-WebGL fallback: CSS fog bands. Plain-table toggle removes all effects.
- Dark: luminous paper in a safelit dish, amber and red on near black, Instrument Serif and IBM Plex Mono (both OFL, licences in `fonts/`). Light: contact sheet on a lightbox, grey strips every third row, red grease-pencil rings for questions. They are separate compositions, not an inversion.
- Controls: press-and-hold dial (pointer, and Space or Enter held), tap advances a step, native `input[type=range]` for stepped control, all native buttons. Reduced motion: no ambient animation, holding advances in steps, transitions are instant.
- Mobile: the dial and the questions live in a sticky bottom sheet; table columns re-proportioned to fit 320px.

## Evidence boundaries
Every number comes from the synthetic sheet and the visitor's answers and is labelled a model. The Investigation dialog cites findings from `docs/research/psychology.md` with strength and caveats, lists the public-safe mechanisms with their provenance labels, and states what this does not prove. No metrics, user studies or conversion claims.

## Known weaknesses
- The left column plus print is still a conventional split. The memorable part is the object and the interaction, not an unconventional page layout.
- Shader cost was reasoned about (branches skip the tray inside the paper and the paper layer outside it, DPR capped at 1.5, 10fps idle) but not profiled on real GPUs; all captures used software GL.
- On a 720px-tall laptop the ask state fits (checked), but rows are tight at 21px.
- Within a certainty band the emergence order uses a fixed arbitrary stagger for rhythm. Only the band is meaningful (said in the Investigation).
- Mobile sheet covers part of the print until the visitor scrolls; held-row tabs are reachable but the print is smaller than ideal at 320px.
- Hold-to-develop is my metaphor, untested against alternatives. No usability testing was done. Screen reader behaviour was reasoned from semantics and a status region but not run with an actual screen reader.
- `scripts/test-previews.py` fails on this baseline (it also fails on the creative-exploration branch without this preview); it does not cover this directory.

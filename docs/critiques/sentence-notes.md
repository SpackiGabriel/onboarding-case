# Weighted Sentence: design notes (exp/v2-sentence)

Entry: `site/previews/sentence/index.html` (EN), `pt.html` (PT-BR). Territory 5 in `docs/research/visual-references.md`.

## Concept
The messy synthetic rent roll collapses into one factual sentence. The visitor picks a question from a native radio group; words that answer it swell (weight 900, width 78%), the rest thin to a whisper (weight 100, width 62%). Words that depend on an unanswered question are set in a hesitant state (wide, hairline, outlined) until the human resolves them; they then fill in. Each phrase is a link-button traced to its source cells in a real `<table>`. Four questions (one bulk, three one-at-a-time) each carry a proposed answer and the deterministic check behind it; answers are a red overlay beside the cells, never in them. Resolving everything yields a model-labelled first answer, then a simulated handoff: the sentence flattens left to right to one even weight (a typographic wave) and the name typed in giant type becomes its subject.

## Why this form
Typography is the only protagonist, so it is the cheapest, fastest, most accessible of the six territories: no canvas, no WebGL, only `font-weight` and `font-stretch` transitions on a variable face. The opening poster uses the same grammar as the thesis: "answer" swollen and vermilion, "account" light and outlined (not yet resolved).

## Decisions
- Archivo variable (wdth 62-125, wght 100-900) and Martian Mono variable, both SIL OFL 1.1, self-hosted, latin subset only (about 113 KB). Archivo has no optical-size axis, so only weight and width are used, not opsz.
- Sentence tokens are `<a>` elements, not `<button>`: Chrome treats buttons as atomic inline-blocks and the sentence would not reflow. Cost: Space does not activate them, Enter does.
- Dark theme is recomposed, not inverted: cooler paper, warm cream type, heavier whisper weights and a brighter vermilion, because light-on-dark reads thinner.
- No-motion path: all transitions drop to 0ms, the arrival animation is not applied, view transitions are skipped, and "Accept all proposed readings" reaches the first answer in one press.
- Evidence boundaries: numbers are arithmetic over seven invented rows, labelled Demonstration. The Investigation `<details>` cites rows 1, 4, 7, 9, 14, 15, 16 of `docs/research/psychology.md` with strength and caveat, labels weight-as-certainty a Hypothesis, and lists what the piece does not prove.

## Known weaknesses
- Whispered words fail WCAG contrast on purpose; "Everything, evenly" is always one press away, and nothing is hidden from the DOM or screen readers.
- Unresolved words are outlined: legibility of hairline outlines at small sizes on low-DPI screens is poor. Weight-as-certainty has not been tested with anyone.
- The sentence is long (about 230 characters); at 320px it is many lines. The resolver sits below it, so on desktop the question panel needs a scroll after choosing a word.
- Checks are scripted for this one sheet, not a general reader. The Space key does not activate sentence words.
- Pre-existing `scripts/test-previews.py` fails at an assertion about another preview (`#scene-count`); this branch touches none of those files.

## Round 2 (after blind critic, REFINE)
- Hero sheet is now a real mini-spreadsheet (headers, cell borders): read cells are heavy mono, the four doubts are light, wide, in a vermilion box, so the weight vocabulary is taught before any text. Mobile shows a 3-row, 4-column strip.
- A plain premise sentence and the CTA sit in the hero (above the fold at 390x844 and 320x640); wordmark, GitHub link and a two-state EN/PT switch are in the header. Credit tags moved into a lower band.
- Sentence cut to about 7 lines (max ~3.3rem, 34em measure); legend sits directly above it. Unresolved words carry a pulsing wavy underline as the click invitation (pulse disabled under reduced motion). Whispered and hesitant weights are raised on small screens.
- Resolver: one primary button plus text links; the question shows its source cells as vermilion-boxed excerpts and lights the same cells in the sheet; accepted words animate from outline to bold.
- EN page explains the decimal comma in the question and the sheet caption.
- Flaky test: `scripts/test-previews.py` (`#scene-count` assertion) fails intermittently on `phase/creative-exploration` itself and passes on other runs, in both the main checkout and this worktree (with `.venv/bin` on PATH). Pre-existing, not caused by this branch.

## Round 3
- The real table is now the hero object (large, all 8 columns). Doubtful cells are hatched and wavy-underlined ("dirty") and are cleaned as each question is answered. "Fold the sheet into a sentence" moves the same table (View Transition morph) into a compact slot under the stage while the sentence arrives; "Unfold it back" reverses it. Without view transitions or with reduced motion the swap is instant.
- About / author / built-with moved to a footer band; the masthead carries wordmark, "Gabriel Spacki · GitHub", language and theme.
- Stage: segmented question control above the sentence; desktop sentence is sticky on the left and the doubt card sits on the right, so answering and the effect share one screen. Mobile pins the sentence at the top and the card as a bottom sheet.
- Unresolved words now share the sheet's hatch plus a 2px (2.5px in dark) wavy underline, light and wide with solid fill, instead of outline-only. Whispered weights/opacity raised, more so in dark and on small screens.
- Copy shortened ("maybe three", "no idea why").
- Known: mobile pinned sentence scrolls internally on 320px; the hero sheet scrolls horizontally on phones; `test-previews.py` flakiness remains pre-existing.

## Round 4
- One marking system in the sentence: a wavy underline means a guess (no hatch or tint on text). Hatch stays only on doubtful sheet cells. Legend is 13.8px type above the sentence (a one-line version on phones). Thin state raised (weight 230-300, opacity .58-.76).
- Trace highlight in the sheet is now a tint, so the hero's fee column no longer shouts.
- Mobile: native select replaces the tab strip, sentence is 20px and pinned with the question select while the card scrolls beneath, hero table drops tenant/owner/rent columns and both tables show scroll shadows.
- Finished state: payout figure sits under the sentence as its answer; breakdown and source in the right column; one centred "Keep this work" band; the folded page hides the hero so there is no void; kept heading is baseline-aligned.
- Type: word-spacing on condensed headings, word-joiners keep "A-102" on one line. Copy rewritten in plain voice, and the handoff states "Nothing is sent anywhere".
- `npm run verify` was not run in full this round: `check.mjs`, `test-http.mjs` and (round 3) `test-browser.py` passed; `test-previews.py` is the known flaky pre-existing step.

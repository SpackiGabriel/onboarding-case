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

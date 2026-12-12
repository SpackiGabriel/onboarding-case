# Phase 3 — "Quiet" (Chladni, deepened): generator–evaluator record

Blind, screenshot-only critics (agent `independent-critic`, Read-only). Same rubric as phase 2 (originality 30, composition 30, comprehension without explanation 20, craft/mobile 10, memorability 10); editorial score is a separate 0–10. Scores are noisy supporting evidence, not a result, and were not optimised.

| Round | Visual /100 | Editorial /10 | Verdict | What drove the next round |
|---|---|---|---|---|
| 1 (first build) | 64 | 5.5 | REFINE | text struck by sand, unreadable mobile engine room, silent beats, voice split three ways |
| 2 | 63 | 6.5 | REFINE | decoy beat needed its caption, anticlimactic "kept", mobile chips, "conferências" |
| 3 | 63.5 | 6.5 | REFINE | the visitor's messy sheet never appears; mobile craft; discoverability |
| 4 (final, merged) | **70** | **7.0** | ACCEPT-AS-FINALIST | remaining defects below |

Process notes: copy was written by a separate editor agent against `docs/research/phase3-exemplars-voice.md` and cut from ≈1,500 words (phase 2 page) to ≈106 on the primary path (`scripts/check-copy.py`). Critics sometimes contradicted each other on a line ("3 questions. 15 checks." was praised, then called a slogan); I kept it because the counts show the premise instead of announcing it. Round-4 frames were captured by me with `scripts/flow-plate.py` (not the producer), 1440/390/320, dark/light, EN/PT. All captures used software WebGL.

## Remaining defects (final critic, ranked; NOT fixed)
1. 320/390: the plate shrinks to a strip; rotated owner labels print over dust; the doubt disc has no leader at 320.
2. Mobile engine room shows 4 of 6 columns/6 of 10 rows; Close scrolls away.
3. The headline numbers carry no unit. Deliberate so far: the data is synthetic and unit-less; the critic reads it as ambiguity.
4. Rows beat: row numbers print through the question; "Leave blank" wraps.
5. Engine room: the ✕ in the dashed G1 column resembles a second Close; "Source cells" collides with the dashed edge.
6. Opening: 8 nav items at hero weight; the dial handle is unlabelled; PT hero wraps to three lines where EN is one.
7. Refusal beat: no reason shown ("no header"); the radial figure reads as a flag.
8. Saved state: note is off-axis, no next step; PT header spacing tight.
Copy: the two-fragment cadence ("X. Y.") is a repeated house tic; PT "Unida", "Planilha de aluguéis, se ajeitando", "Taxa", "verificadas sem perguntar" need a native Brazilian editor.

## Not verified
Real-GPU performance, touch devices, screen readers, any human user. The ten attention rules are hypotheses; `scripts/test-plate.py` checks only that the page behaves as stated, not that behaviour improves comprehension.

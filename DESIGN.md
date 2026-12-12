# Design direction — Chladni committed (owner approved the direction); phase-3 build NOT yet approved for production

Status: three working prototypes exist on isolated `exp/v2-*` branches and as review previews under `site/previews/`. Production (`site/index.html`) is unchanged. No direction is approved; this file records the recommendation and the reasoning so the owner can decide.

## Experience contract (unchanged)
Five seconds: understand the problem. Thirty seconds: author, thesis, boundaries. Three minutes: one interactive transformation. Optional deep dive on demand (Investigation panel). No account, no upload, no analytics. EN/PT-BR, light/dark composed separately, 320px up, keyboard, reduced motion.

## Shared story, all three concepts
One synthetic rent roll with four doubts (a decimal comma that may be 8 % or 0.08, three empty fees, two same-name owners with different payout keys, a repeated unit). Mechanism, public-safe: proposed reading → deterministic check that can refuse it → only genuine ambiguity asked of the human (bulk question for an empty field, one at a time for a wrong value; answers are a reversible overlay, never an edit) → first result labelled a model → simulated, labelled handoff that keeps the work. See `docs/research/soleira-public-safe.md`.

## The three concepts (blind-critic scores are supporting evidence, see `docs/critiques/`)
| | World | Defining interaction | Final blind score | Main risk |
|---|---|---|---|---|
| Chladni plate | slate plate, bone sand, one red line; WebGL2 | sweep frequency; sand settles into real columns/rows/owners; unsettled grains = the doubts | ≈7.0 | density of left column; light theme; real-GPU perf unmeasured |
| Darkroom | amber safelight print / contact sheet; WebGL fog | hold to develop; rows emerge in order of certainty | ≈6.6 (polish pass after, not re-scored) | layout around the print; mobile |
| Weighted sentence | Swiss type poster; variable-font weight | ask a question; answering words swell; doubtful phrases trace to cells | ≈6.3 | reads as a form once answering |

## Recommendation: Chladni plate, with two borrowings
1. **Why Chladni.** It is the only concept whose first frame is an image rather than a layout, whose interaction is a physical gesture nobody has to be taught, and whose uncertainty (grains that will not settle) is the thing the thesis is about. It had the highest originality and memorability in blind critique, and the metaphor *is* the mechanism: structure emerges at the right setting, what cannot be resolved is asked of the human.
2. **Borrow from Darkroom:** certainty ordering as visible time (waiting buys evidence), and the contact-sheet light world as a model for a genuinely composed light theme.
3. **Borrow from Sentence:** every claim traces to named source cells; one plain-language sentence as the answer.
4. **Honest limit to fix before production:** line positions are computed from the table geometry, so the sand dramatises structure rather than discovering it. The Investigation panel says so; keep saying it.

## Decisions that hold regardless of direction
Real semantic `<table>` in the DOM; native controls for every gesture; synthetic data only; OFL fonts self-hosted with licence texts; numbers labelled as a model; evidence kinds kept distinct (Demonstration / Research finding / Hypothesis).

## Phase 3 (committed direction: Quiet)
The owner chose the Chladni plate and asked for much more. Result: `site/previews/plate/`. The plate is the page; an attention budget (one open question at a time, sand dimmed, everything else settled); the visitor's raw sheet lifts into structure; a refused column is drawn, not announced; "Show the work" lays the real sheet under the sand with a ledger computed from the code. Research: `docs/research/phase3-hci.md` (ten testable rules, all hypotheses), `docs/research/phase3-exemplars-voice.md`. Copy: `site/previews/plate/copy.json` (≈106 words primary path). Direction: `docs/phase3/DIRECTION.md`. Critique record and open defects: `docs/critiques/phase3.md` (final blind scores 70/100 visual, 7.0/10 editorial).

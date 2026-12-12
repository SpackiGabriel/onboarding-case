# Phase 3 direction — "Quiet" (Chladni, committed)

Owner brief: the case study must *embody* what it argues. Calm on the surface, visibly deliberate underneath. Almost no prose; interaction, timing and composition carry the story. Premium = restraint with evidence of depth.

## Thesis of the build
The page is run by an **attention budget**: at any moment exactly one thing asks for the visitor's attention. Everything else is either settled (still, dim) or not yet present. The visitor feels the benefit by living it, then can open the engine room to see how much the system did *so that only one thing was ever asked (three doubts in total; the repeated row is merged without asking)*.

## The plate is the page
Full-bleed sand, no panel, no card. Chrome is a hairline masthead: wordmark · Gabriel Spacki · GitHub · About · EN/PT · theme. Nothing else is on screen at load. The only prompt is the sand itself and one unmistakable handle (the dial) that appears at the bottom edge.

## Beats (one gesture advances all of them: the dial, also keys/touch/scroll-free)
0. **Noise.** Sand drifts. One word of title set in the sand's own grain, then the handle. (First 5 s: "this is noise; there is a thing to tune".)
1. **Columns.** Detent (magnetic snap) near resonance; lines form, and each column's name appears only when *its* line is stable (recognition: the visitor's own header words). A refused proposal (the decoy figure) is shown once, silently marked ✕ and gone: the system rejecting itself.
2. **First doubt.** The world quiets: sand dims to ~35 %, everything but one ring recedes. One question set large in the plate, two answers. The answer *moves sand* (grains flow into the line). No panel.
3. **Rows, owners.** Same grammar; each doubt appears only after its structure has settled. Max one open question, always.
4. **The answer.** One sentence and one number, set big, the plate settles behind it.
5. **Engine room (on demand, key Q / button "Show the work").** The sand lines become a technical drawing: each line pins to the exact source cells, every silent decision is listed in a counted ledger (checks passed without asking, proposals refused, rows merged, values asked). Counts are computed from the real model in code, not typed. The point: the visitor sees how much was decided *for* them so that four things were asked.
6. **Keep it.** Simulated handoff: the plate stays, a margin gains an account. Nothing resets. Labelled simulation.
7. **Investigation (on demand).** Psychology findings, mechanism, limits. Closed by default.

## Craft requirements
Direct manipulation: pointer pushes grains. Dial with inertia and detents; response < 100 ms. Resonance gives a quiet haptic on touch devices (where available) and an optional, default-off, muted tone (Web Audio) mapped to frequency. Sand speaks in one red line only. Type: one condensed display for the few words that matter, one text serif, mono only for cell references. Reduced motion: every beat reachable as still states via keys/buttons. Real HTML `<table>` remains the readable description. Keyboard complete. EN + PT-BR written natively, not translated.

## Copy budget
Primary path ≤ 120 words EN. No sentence describes what the experience "could show". Deeper text lives in Engine room and Investigation. Voice rulebook: docs/research/phase3-exemplars-voice.md.

## Honest limits
Line positions are computed from the table geometry; the sand dramatises structure, it does not discover it. All data synthetic. No user study; the psychology is cited as research with its strength, and design rules derived from it are hypotheses.

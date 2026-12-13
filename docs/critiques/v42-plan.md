# V4.2 continuity implementation plan

Base: fc07982. See v42-motion-review.md and v42-graphics-review.md. Preserve approved copy, contact model, keyboard/focus, and immediate next actions. Experimental branch only.

- P0: spread blend across entire stop interval; preserve exact stop weights. Use an analytic critically damped presentation filter, with fast and slow convex tracks, independent of semantic input. Remove raw-target positional and curl feedthrough. Apply same time-based filter to person merge. Unit-test interval coverage, convexity, C0/C1 retargeting, time-step invariance, and snap. Commit/push checkpoint.
- P1: synchronize labels, red regions, quiet/pulse, card/masks with presentation; avoid old/new hard mask and color changes. Keep real controls immediately accessible. Coalesce draws and make hidden-time policy explicit.
- P2: run existing checks and targeted browser scenarios (desktop/mobile, reduced, 2D); collect actual frame samples around all answers, undo and interruptions. Compare with prior evidence; distinguish numerical checks from visual judgment and hardware performance.

No new commercial or usability claims. Document gaps honestly.

## Execution

- P0 complete and pushed as fc6d796.
- P1 complete for the main particle, question, merge, highlight, pointer, mask, card and label channels; stable action region chosen after the first capture showed a 321px moving card.
- P2 targeted checks and four recorded scenarios passed. See v42-results.md and evidence-v42/. Real-device performance and independent perceptual approval remain open.

## Technical closure follow-up

See v42-closure.md for exact full-suite outcomes, remaining legacy Plate failure, native GPU renderer verification, lifecycle stress and residual overlay fixes.

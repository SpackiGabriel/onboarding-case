# V4.2 continuity evidence

Base fc07982; P0 fc6d796; subsequent experimental branch implementation. All work executed on PC / WSL Ubuntu. Production, contact fixture, approved copy and locale files unchanged.

## Structural changes

The four logical handle stops now blend across their full adjacent intervals, with exact one-hot stops. Two analytically integrated critically damped presentation tracks (52/92ms time constants) remain in the convex hull of their targets; a newly assigned target cannot change displayed position or velocity at the same timestamp. Grains blend those two tracks; curl comes from their continuous difference, never raw logical weights. Merge, question envelopes, pulse, pointer and mask geometry/strength use related time-based poses. The semantic range, question and focus remain immediate. Actual particle presentation follows at subsequent draws; explicit reduced motion snaps. Test checksum redraws the last pose without advancing the animation.

Question evidence now fades with the relevant displayed structure. Old evidence decays while the next question is actionable. The desktop question card stays anchored in the lower band, as on mobile: an earlier trial shifted it 321px across the viewport, which would have made a moving click target. Card geometry and the mask follow the same displayed vertical pose. Result and previous card masks crossfade. The fallback uses soft spatial edges, graded color and opacity, and the same curl and pointer swirl. No abrupt density reduction. The visibility policy freezes the time origin on hidden tabs.

Modern Web Guidance was consulted for motion, transform stacking context, and responsiveness. The existing frame loop remains the owner of presentation; no new animation dependency.

## Validation (fresh, PC)

- node scripts/test-start-continuity.mjs: pass. Full-interval monotonic weights, convexity, same-timestamp C0/C1 retarget, numerical derivative check, 30/120Hz step invariance, reduced snap.
- node scripts/check.mjs: pass.
- node scripts/test-http.mjs: pass.
- .venv/bin/python -u scripts/test-start.py --quick: pass on final implementation. Three answers; keyboard path five presses; first question 634ms from navigation, 417ms after first paint; next question visible 9ms after answer in this local run; input-to-changed-pose p50 13.1ms/p95 15.3ms. The previous immediate-checksum assertions were replaced with immediate logical handle/no same-task feedthrough and subsequent-frame response, and stable-state assertions now wait for actual settlement. Existing halo, copy, focus, result, locale, reduced-motion and undo checks remain.
- .venv/bin/python -u scripts/test-start-continuity-browser.py --video --out artifacts/motion-v42-final: pass, four scenarios. Actual draw records, immediate logical answers, rapid interruption, undo/different answer, repeated dial jumps, exact reduced snap, no page errors. Native recordings retained; extracted at 25fps, which may include repeated video frames.

| Scenario | Actual draws | Median / p95 draw interval (ms) | Normalized weight step p95 / max |
| --- | ---: | ---: | ---: |
| 1440 EN dark WebGL | 99 | 50.0 / 83.3 | .0526 / .0590 |
| 390 PT light WebGL | 157 | 16.7 / 50.0 | .0534 / .0880 |
| 390 EN dark Canvas2D | 180 | 16.7 / 33.3 | .0542 / .0833 |
| 320 PT dark reduced | 11 | not comparable (event-driven snaps) | expected snaps; excluded |

Normalized weight step = largest component change between two actual draws, divided by elapsed time and scaled to 16.667ms. It is a presentation-weight measure, not a per-grain velocity or hardware performance benchmark. The V4.1 audit recorded entire logical weight swaps within 16.6-50ms; the V4.2 trace has no comparable one-frame raw-target swap in normal displayed weights. Different instrumentation, scenario timing and environment prohibit a direct FPS/UX comparison. Software Chromium + video capture explains why these measurements cannot certify device performance.

Visual review: desktop recorded frames 56-91 show cloud, emerging columns, diagonal strands, rows, then red rows; card stays in the lower band. Frames 106-141 show immediate result during a rapid second/third answer and progressive transition from rows to people; no instant full result hole in that sampled sequence. Mobile PT light contact-sheet sample confirms the fixed action region, red rows and eventual seven/eight-person outcomes after undo. This is a sampled qualitative review, not a full independent playback judgment. See evidence-v42/ for recordings, contact sheets and atomic traces.

## Reproduction and limits

WSL Node 22.22.2, Python 3.12.3; project-local .venv with requirements-test.lock installed. Video extraction uses system ffmpeg or optional imageio-ffmpeg (installed locally); raw capture requires no ffmpeg. No main deploy. No user study or production performance claim.

Full repository npm verify and full viewport matrix were not run in this pass. Device GPU performance, actual particle-coordinate/velocity sampling, independent motion approval, high-frequency pointer stress and hidden-tab browser stress remain open. Labels that would overlap real text still use immediate collision clipping; old SVG leader geometry can change on semantic re-layout. These are deliberate readability/layout boundaries, not evidence that every presentation channel is mathematically C1. A next specialist pass should inspect these remaining details on real hardware, especially desktop frame cadence.

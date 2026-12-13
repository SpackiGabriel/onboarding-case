# V4.1 — Motion recovery

Local review branch `exp/v4-motion`, based on `exp/v4-start` (`a9e0916`). Keep the accepted wording, data and three-question interaction model. The deterministic equilibrium remains the semantic source of truth; presentation has a separate, time-dependent wake, per-grain response, curved trajectories and localized agitation. This is an analytic animation, not a physically accurate Chladni simulation. Reveal column and row structure in sequence, without making the next decision wait. Provide a pause control and an instantaneous reduced-motion path. No new dependencies in the shipped page.

## Evidence and limits

- `scripts/test-start-motion.py` recorded real browser video, contact sheets and in-page animation traces for desktop EN dark, mobile PT light, 320px PT reduced motion, and mobile Canvas2D fallback. All four passed on the motion implementation (before the last minor layout/opacity edits); normal/fallback transitions showed nonzero energy and settled to zero, while reduced motion remained at zero. Local ignored artifacts: `artifacts/motion-v41-final/`. The capture script requires Pillow and ffmpeg in addition to Playwright.
- Reviewed recorded transition frames and opening/result screenshots. Corrected short 320px headline clipping and checked the final opening visually (no horizontal overflow, four source highlights retained).
- Earlier quick Start tests passed; subsequent full Start run failed the 250ms question-visibility budget by 11ms (261ms). Shortened the question's opacity entrance from 180ms to 100ms without relaxing the test budget. Full repository verify also reported a timing failure in the unchanged Plate preview (6473ms vs 5000ms). Both were software-rendered runs, with other checks running concurrently; timing causes are not established.
- Real hardware GPU, physical touch devices, screen readers and independent user/aesthetic review remain untested. No production merge or deployment.

Preview on the notebook: http://127.0.0.1:4700/onboarding-case/previews/start/pt.html (EN: index.html). Refresh after changes.

# V4.2 technical closure@ PC

Runtime checkpoint: 8ad7daa, based on 3daee1f, experimental branch exp/v4-2-continuity. No main merge, deployment, approved copy changes, or legacy Plate modifications. All browser runs were serial.

## Remaining defects addressed

- Persistent question-keyed SVG layers retain their actual node, path and opacity at semantic answer time. The old annotation decays with its presentation weight while the new one emerges. The desktop leader meets the closest point along its highlighted strand and tracks the displayed card geometry; it is no longer replaced by an unrelated path at each answer.
- Cached raw/label bounding boxes and current person-line displacement drive collision fading. Moving/releasing masks attenuate label opacity continuously; real controls retain an immediate safety exclusion on overlap. This last exclusion deliberately prioritizes readability, so it is not a claim of mathematical C1 opacity when new text appears. Bounds refresh after fonts/layout changes.
- Manual-mode highlight activation now has a continuous pose. Pointer field cannot reset while a non-negligible previous field remains. Hidden tabs cancel outstanding one-off draws; visible time resumes without consuming hidden elapsed time, including reduced mode.
- No new animation or UI dependency. Immediate semantic inputs, focus, copy, synthetic data and reduced-motion behavior preserved.

## Existing checks, exact outcomes

| Command | Runtime | Result |
| --- | --- | --- |
| npm run verify, baseline | 3daee1f | EXIT 1: legacy Plate rule 10 first settle 5462ms vs 5000ms limit |
| .venv/bin/python -u scripts/test-start.py, baseline | 3daee1f | EXIT 1: Page.goto 30000ms timeout, index.html during full viewport loop |
| node scripts/test-start-continuity.mjs | 8ad7daa | PASS |
| .venv/bin/python -u scripts/test-start.py, full matrix | 8ad7daa | EXIT 0, Start tests passed; 4 viewports x EN/PT plus interaction checks |
| npm run verify, retry | 8ad7daa | EXIT 1: separate legacy Plate test-plate.py:64 wait for __plate.S.found.columns timed out at 12000ms |
| .venv/bin/python -u scripts/test-start-overlays.py | 8ad7daa | EXIT 0: 46 samples across 1440 EN, 390 PT, 320 PT reduced |
| .venv/bin/python -u scripts/test-start-closure.py | 8ad7daa | EXIT 0, default WSL Chromium |
| node.exe scripts/test-start-windows-gpu.mjs | 8ad7daa | EXIT 0, isolated native Windows Chrome |

Both npm verify runs passed static/HTTP, 12 root browser combinations, 36 experimental direction browser combinations, no-JS checks and the public preview gallery; the failure in legacy Plate prevents the embedded Start quick check. The full Start suite was run independently and passed after the runtime fix. No test thresholds changed during closure. The two Plate failures remain unresolved; the timing cause is not established. Full Start local results: first question 707ms from navigation, next question visible 14ms after answer, pose-response p50/p95 13.0/27.4ms, 3 answer taps and keyboard path of five presses.

## Hardware and cadence without recording

The actual page canvas renderer and CDP SystemInfo were both queried. Default Playwright Chromium in WSL uses ANGLE Google SwiftShader Device (Subzero), not the host GPU, despite WSL GPU access. Native Chrome 159.0.8154.59 on Windows was launched using a disposable profile and default graphics backend. Its actual canvas WebGL renderer is ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 (0x00001F82) Direct3D11 vs_5_0 ps_5_0, D3D11), vendor Google Inc. (NVIDIA). CDP reports WebGL and GPU compositing enabled, NVIDIA driver 32.0.16.1088. No recording or pixel readback during cadence sampling.

| Browser / viewport | Actual draws | Median / p95 interval ms | Max norm weight step | Max norm pointer strength / position step |
| --- | ---: | ---: | ---: | ---: |
| WSL software, 1440 EN | 83 | 50.05 / 83.4 | .0880 | .1173 / .0672 |
| WSL software, 390 PT | 164 | 16.8 / 33.4 | .0879 | .1327 / .0354 |
| Windows GTX1650, 1440 EN | 284 | 3.6 / 10.8 | .0890 | .1362 / .0840 |
| Windows GTX1650, 390 PT | 347 | 3.7 / 14.4 | .0891 | .1353 / .0403 |

Normalized steps scale the change to 16.667ms; pointer positions additionally normalize by viewport diagonal. Values are guardrails, not per-grain pixel velocities. Headless native Chrome cadence is not the monitor refresh rate or a guarantee of displayed FPS. The 390px run is an emulated mobile viewport on the desktop GPU, not a real phone. All four scenarios passed actual range reversals, rapid answers, pointer stress, and undo, with zero page errors. Native Home/End events were verified individually. WSL headless tab activation did not produce visibility events; no synthetic visibilitychange was used.

Actual native Chrome tab switches did emit hidden/visible. The desktop hidden interval was 638.9ms, exact draw count 267 and weights/phase time unchanged; first sampled resume advanced the visible phase by 32.6ms. Mobile viewport hidden interval 645ms, draw count 362 and weights/phase unchanged; resumed phase advanced 33.6ms. These are observed browser lifecycle events, not monkey-patched document visibility.

## Focused overlay evidence

16 desktop, 16 mobile, and 14 reduced samples showed no visible raw or structure label collisions with real question/result controls. The desktop person leader was visible when settled, retained the same node/path/opacity in the answer task, and recovered the same node on undo. The result mask grew monotonically while the old doubt mask decayed; intermediate mask amplitudes were measured. Previously covered raw labels remained attenuated in the immediate undo task rather than popping before the outgoing mask released. Reduced mode snapped the two mask states. Details disclosure was exercised where visible.

See evidence-v42-closure/ for the logs, CDP renderer summaries, compact traces, and overlay samples. The original V4.2 video captures remain in evidence-v42/ and predate this residual pass; the new pass intentionally sampled without recording. Independent visual approval, real-phone and monitor playback, and direct individual-particle trajectory measurements remain separate from these technical checks. Immediate incoming controls can precede the visual structure by design; these tests do not claim that every optical transition is subjectively finished.

## Reproduction

From WSL project root, with the pinned Python environment installed:

- `PATH="$PWD/.venv/bin:$PATH" npm run verify`
- `.venv/bin/python -u scripts/test-start.py`
- `.venv/bin/python -u scripts/test-start-overlays.py`
- `.venv/bin/python -u scripts/test-start-closure.py`
- Native Windows probe: run the local preview at port 4782, then `node.exe scripts/test-start-windows-gpu.mjs` from the WSL project root. It uses the default Windows Chrome executable unless supplied another path. No existing browser session is modified; the isolated temporary profile is removed after the probe.

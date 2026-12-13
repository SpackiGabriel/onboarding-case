# Phase 4 — "Start with what you have": evaluation record

Branch `exp/v4-start`, preview `site/previews/start/` (EN `index.html`, PT-BR `pt.html`). Not published to the public gallery; not approved. Local preview only.

## What changed against the owner's three problems
1. **Transcend the product.** Demo object = a contact list brought into a new app. The property-management product appears only on demand ("Where it comes from"). Principles tab ("Why it felt easy") ties each principle to a moment the visitor lived.
2. **The experience must not contradict its thesis.** Autopilot with override (handle moves by itself; any input takes over), plate state a pure function of (handle, answers), no instructions or tooltips, ≤3 presses to finish, no handle input required.
3. **No interpretive work pushed to the user.** Questions name people and carry one evidence line from the visitor's own data; no cell coordinates in primary text (lint-enforced); answers rail named and undoable.

## Measured (software WebGL, 1440x900; `scripts/test-start.py`)
First question 0.43 s after first paint (0.89 s in the earlier round); next question 0.19 s after an answer; forced waits 0 s; 3 pointer presses / 5 keyboard presses load-to-result; input-to-changed-frame p50/p95 27/33 ms. These are measurements of the build, not of people.

## First-visit proxies (LLM role-plays that saw only screenshots; NOT user evidence)
Round 1 (previous layout, n=3): first action at the first screen 3/3; all questions answerable from the screen 3/3; confusion about 'refused', the handle, 'Save to an account', technical work panel, mobile scroll; understood as a contact cleaner. Round 2 (n=4): same pattern; the gap after the first answer made 2/3 pointer visitors drag the handle. Round 3 (n=3: phone, Brazilian/PT, keyboard): first action at the first screen 3/3; questions answerable 3/3; waiting 1/5, effort 1-2/5; the PT visitor described the thesis unprompted ('only asks what it cannot know') and mapped it to CRM lead import; the keyboard visitor completed the flow with keys only (skip link, focus follows each answer, Escape returns focus) but found the dial arrow keys felt dead. Limits: the harness screenshots 250 ms after each action (exaggerates gaps), the proxy cannot perceive motion or latency, n is tiny, an LLM is not a person.

## Blind screenshot critics (supporting evidence, noisy ±5)
First phase-4 layout 58; stage restored 71; final 65-66 (different frame set). Phase-3 plate build scored 70. Verdict now: REFINE.

## Open defects (final critic + proxies; NOT fixed)
1. 320px: title poster illegible (grain eats letters, red tags cut through); timeline labels collide ("As exported" / "Columns").
2. Frame 01: the first question card is small and offset from the poster; the tagline appears only after the first interaction.
3. The question card jumps vertically between steps; mobile card shows as a hard-edged box.
4. Result stack has too many levels; the principle still reads second to "contact cleaner" until Why is opened.
5. Dial arrow keys feel dead to a keyboard user; Undo links and the menu were not reached by the keyboard proxy (untested, not confirmed broken).
6. Ambient motion is slow and subtle by design (pure-function plate); the page can feel static while waiting. First proposed art adjustment: a tremor only on the open doubt's strands, motion as the 'look here' signal.
7. PT-BR still needs a native read ("O que foi feito sozinho", "Nenhum aniversário em março").
Not tested: real GPU, touch devices, screen readers, any real user.

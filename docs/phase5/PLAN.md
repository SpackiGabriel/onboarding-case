# Unfold V5 — The data is the interface

Baseline: V4.2 `6f889ce` on `exp/v4-2-continuity`. New isolated branch `exp/v5-instrument`. Preserve V4.2, production and previous previews. Working hypothesis, not an approved final direction.

## Problem and north star

The visitor currently answers a tiny questionnaire while beautiful but largely independent matter transforms; a dense modal then tells them why it was easy. Neither makes the value of selective automation tangible. Design a small usable instrument, not a prettier questionnaire, a dashboard, a tutorial, or a compulsory drag puzzle. If all explanatory prose vanished, the interaction should still reveal what was done automatically, what needs a human and what the human gets back.

## A single prototype: working with the material

1. Arrival: immediately visible messy synthetic contact export, legible identity and an invitation to work with it. No account, upload, splash gate or mandatory scroll. Show source and useful emerging result in the first composition. The system resolves the exact duplicate and checks structure visibly without asking permission for each trivial operation. Do not fabricate confidence scores or imply actual AI inference.
2. Dates: place `03/04` in the actual Marina records; contrast with Caio's unambiguous `25/12`. Choose a concrete interpretation in place; both affected values change together. Provide reversible native controls, not a detached question card.
3. Cities: three visibly empty locations belong to named people. Use actual shared phone-prefix evidence; make a group assignment directly on those records or keep them empty. Preview what a decision does, never silently decide an ambiguous value. Do not require a gesture or memorization.
4. Identity: two persistent Marina records share phone and birthday but have distinct emails. Offer a physical convergence into one person (retain both emails) or separation. Drag is optional; click, touch and keyboard equivalence required. Material moves with semantic state and keeps identity across reversal. Never impose an artificial waiting period.
5. Value: an actual contact view that changes with choices (person count, city grouping, March/April birthdays, unknowns). Show useful partial output before the last decision. Highlight just-resolved changes in context; undo restores previous state and derived output. A synthetic save/handoff, if included, is explicitly simulated; no real storage/upload/analytics.
6. Research: unobtrusive contextual links and a separate spacious, scrollable editorial chapter, not a modal of repeated paragraphs. Specific principles mapped to actual behavior, source citations and limits. Distinguish demonstration from evidence of effectiveness; Soleira is one application, not the whole thesis. A brief optional interactive contrast is preferable to lengthy exposition; no straw-man conversion claim.

## Art and engineering contract

- Retain distinctive materiality, editorial typography, restraint and tactile transitions; not generic rounded SaaS cards, rainbow glows, or oversized decoration unrelated to information. The objects being changed are the protagonists. Motion is meaning and feedback. Reuse V4.2's continuous presentation logic only where it serves those objects; do not port the entire dial/form UI. Stable keyed elements and retargetable animation, no disappearing click targets. Reduced motion, pause if persistent animation, both locales and light/dark, keyboard/touch and 320px layout.
- Reuse the synthetic fixture and deterministic `reading`/`ledger` from `../start/model.js` (relative to preview); extend derived view models with testable pure functions. Keep source immutable. All eight answer combinations plus partial state/undo must produce consistent result and provenance; preserve both emails when merging.
- Research basis: Shneiderman's direct manipulation (https://www.cs.umd.edu/users/ben/about.html and DOI 10.1080/01449298208914450); visible objects and reversible incremental changes. NN/g recognition rather than recall (https://www.nngroup.com/articles/recognition-and-recall/), progressive disclosure (https://www.nngroup.com/articles/progressive-disclosure/) and contextual help (https://www.nngroup.com/articles/onboarding-tutorials/). These guide hypotheses, not proof this prototype reduces conversion friction. Review inherited research in docs/research before new claims.

## Execution and gates

P0 — interaction producer builds one working vertical slice at `site/previews/instrument/index.html` (EN) and `pt.html` (PT-BR). Own instrument runtime and styles, pure model/tests. Link editorial chapter at `study.html` / `study-pt.html`. P0 — editorial producer owns those two pages and uniquely named `study.*` assets, with contextual anchors `#recognition`, `#selectivity`, `#agency`, `#value`, `#evidence`. Both share the start preview fonts/palette; coordinate by filenames, no competing edits. No commits by workers without coordinating; coordinator integrates isolated paths. Read AGENTS and DESIGN.

P1 — independent review of actual first frame, first interaction, group decision, merge, alternate branch, undo, result and research. Check whether the visitor can explain what was gained without reading the study; no claim of human validation based solely on agent review. Use the browser at real sizes, both languages, themes, mobile 320/390 and keyboard, reduced motion. Record actual evidence and errors. Use a single shared browser sequentially where needed; no concurrent heavy captures. Fix structural defects first, then polish. No generic numeric jury score.

P2 — commit/push a reviewable experiment with tests and captures, no production merge/deploy. Explicitly list missing checks and residual defects. If the prototype still feels like a survey, reject the direction before further motion polish.

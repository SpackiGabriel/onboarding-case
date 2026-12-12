# Copy deck: Quiet plate

Source of truth: `site/previews/plate/copy.json` (`en`, `pt`, identical keys). Lint: `python3 scripts/check-copy.py --write-deck`.
Status: draft for the owner's ear. Not approved copy. PT-BR needs a native read by the owner.
Rules applied: `docs/research/phase3-exemplars-voice.md` B4 to B6, humanizer v4.0.0 and humanizar v1.7.0 (read from disk), HCI rules 1, 5, 6, 8, 9, 10 from `docs/research/phase3-hci.md` section 3.

## Scale of the cut

The Chladni prototype page carries about 1,500 words of visible English (body text, including the table and the psychology panel). This deck holds 516 words EN in 127 strings, and only 120 of them are met on a full run through the primary path. The rest sits behind four opt-in doors: About, Show the work, Research, and the handoff.

## What was deleted outright (no replacement)

| Deleted | Why |
|---|---|
| The lead paragraph under the title (three restatements of one claim) | Dial plus sand carry it. Voice rule 3, 7. Beat 0 has a title and a 3-word hint only. |
| The explainer after each doubt prompt ("One value, asked on its own", "One empty field, asked once for the whole column", "A warning, not a blocker. Your call.") | One question at a time is shown by there being one. The cell list carries the specificity. Removes two not-X-but-Y forms. |
| The per-question overlay boilerplate on all three doubts | Said once (`overlay_note`) at the first answer. The full statement lives in Research and the engine room. Voice rule 8. |
| The caption under the plate ("The sand is a model; its lines are read from the table below") | An apology for the metaphor. The honest limit now lives only in "What this does not show". |
| The footer paragraph and CV strip on the main surface | Moved to the About dialog, where a reader asked for it. |
| The mode headline + sentence + check line + status tag for each resonance ("Resonance · columns / The sand proposes 6 columns, A to F. / All six header cells exist in row 1...") | Replaced by a 2-word readout. The check detail is the engine room's "Source cells". |
| "Almost / Something is gathering. Keep turning." and "Off resonance / Drag the plate sideways..." | The plate shows it. Only the screen-reader string `live.noise` remains. |
| The handoff explainer ("nothing is created, stored or sent. This is a demonstration.") | One word, "Simulated", plus the kept line. |
| Any "N of M" progress, any question count, any call to action at the end | HCI rule 2, 10: the last beat is the resolved plate and the limits. |
| Psychology panel's "Hypothesis to test" paragraph per row, and the mechanism essay | Out of this copy set. If the owner wants them back they belong in the panel, labelled Hypothesis, not in the surface text. |

## Before and after, eight lines

| # | Before (prototype) | After | Decision |
|---|---|---|---|
| 1 | "Your spreadsheet already has a structure. Tune the plate and the noise settles into it; only what cannot be resolved needs you. Tune in. Only what cannot settle needs you." (31 words) | nothing. Hint: "Drag the dial." | The claim was made three times and then made again by the plate. |
| 2 | "Your sheet already has a shape." | "A rent roll, settling." / "Planilha de aluguéis, tomando forma." | The old line asserts something about the visitor's sheet, which here is a demonstration. The new one names what happens. |
| 3 | "Cell E7 reads “0,08”. Is that 8 % or 0.08 %? One value, asked on its own." (17) | "E7 says 0,08. Is that 8% or 0.08%?" (9) | Trailing explainer cut. `0,08` stays with its comma as a cell value in both languages. |
| 4 | "The due day is empty in 3 rows (F7, F8, F11). One answer fills all three. One empty field, asked once for the whole column." (25) | "Due is empty in F7, F8 and F11. One answer covers them." (12) | Third sentence repeated the second. The only place the bulk nature is said. |
| 5 | "“M. Okafor” holds two payout keys, PK-4471 and PK-9026. One person or two? A warning, not a blocker. Your call." (20) | "M. Okafor has two payout keys: PK-4471 in C2, PK-9026 in C4. Same person?" (14) | "Not a blocker" and the permission-giving "Your call" removed. Cell refs added (C2 and C4 were checked against `model.js` ROWS: row 2 = PK-4471, row 4 = PK-9026). |
| 6 | "Your answer is an overlay. The original cell is never changed. Undo this answer" on every question | "Kept beside the sheet. The cell is unchanged." once; later answers get only "Undo E7" style labels | Rule 8. Undo names its referent, so the accessible name is specific (HCI rule 9). |
| 7 | "Two owners, keep apart" / "One owner, two keys" / "Leave empty" | "Same person" / "Two people"; "Day 1" / "Day 5" / "Leave blank" | Three words max, equal weight, neither preselected (HCI rule 8). The order is not a recommendation: implementers should randomise or fix a neutral order, never mark one. |
| 8 | "In a real product an account would now be created, and this same sheet, with your three answers as a reversible overlay, would continue exactly where you stopped. Here nothing is created, stored or sent. This is a demonstration." (41) | Result line "Asked {asked} things. Checked {checked} without asking." + one disclaimer after Keep it: "Simulated. Nothing was saved." (round 2) | Count is computed, not typed. States what is kept and what is simulated in one place. |

## Key semantics the implementer needs

- Toggle rule (one rule for all): the label names what you get by pressing. `lang` shows the other language, `theme_light` shows while dark, `theme_dark` while light, `sound_on` shows while muted, `sound_off` while sound plays.
- `readout.columns`/`rows` take `{n}` from `checks()` (6, 11). `readout.owners` takes `{names}` and `{keys}` (5 names, 6 keys before the answer), so it never says 5 owners while the question says two keys.
- `decoy_refused` `{n}` is 7, the column count the refused figure proposes (the prototype's decoy mode says "7 columns"). The refusal check is the missing seventh header cell. The text deliberately does not give the reason on the plate. The reason, "no header cell for a seventh column", belongs in the engine room if shown.
- Doubt option keys equal the model values (`'8'`, `'0.08'`, `'1'`, `'5'`, `'empty'`, `'one'`, `'two'`) so the UI can index `result` directly. Do not preselect.
- `answer.template` takes `{owners} {units} {rent} {fee}` from `reading(answers)`. Render it with the `answer.model` label next to it. Rent and fee carry the model label because the fee depends on the answer to E7.
- `engine_room.ledger` uses one/other forms. Counts must be computed: checks = count of check runs in `checks()` that returned clean; refused = 1 (the decoy); merged = `dupRows.length` (1: row 6, which the prototype sets aside rather than deleting); asked = number of doubts raised (3).
- Discrepancy with DIRECTION.md: it says "four things were asked". The model has three doubts (E7, F7/F8/F11, Okafor), so the ledger shows 3. Either the direction text or the model is wrong; the deck follows the model.
- `live.doubt` embeds the prompt so the screen-reader announcement matches the visible text.
- Cell values, keys (PK-4471) and `0,08` are data, exempt from style rules. `0.08 %` in the EN option is the alternative reading and uses a point on purpose.

## Voice decisions worth stating

- No "you" outside `handoff` ("your {n} answers") and the Research entries. Prompts name cells, not the visitor. No "we", no "let's".
- No em dashes anywhere in the copy (budget was one per screen). No semicolons. No triads: the one list is the competencies line, a factual list of verifiable skills the owner requested, not rhythm.
- "Plate" appears only in the handoff line, after the visitor has been looking at it for the whole session. It is not introduced or explained.
- Research entries state the finding and its limit in one pass and carry a strength label. The Choice overload entry says the "fewer questions" bet is a hypothesis. The Unfinished tasks entry is labelled Contested and is shown because the design does not rely on it. `psychology.md` row 7 says not to cite the Zeigarnik effect as a reason to design.
- Not used from psychology.md: any Nunes and Drèze figures, Scheibehenne "d = 0.02", vendor time-to-value numbers, "uncertainty is worse than known pain".
- Not used from soleira-public-safe.md: any figure, threshold or implied claim about the reference product. Provenance says "Soleira-inspired, independent, synthetic data" and nothing more.

## PT-BR pass (humanizar and B6)

- Written as Portuguese, not translated. Examples of divergence: "Drag the dial" became "Arraste o botão"; "Show the work" became "Ver bastidores" (a figure Brazilian readers use for what happens behind a product); "Leave blank" became "Deixar vazio"; the Research entries were rephrased, not mirrored ("especialistas inclusive", "tendem, sim, a retomá-las").
- Register: você implied, imperative on controls ("Arraste", "Manter", "Desfazer"). "Suas" kept only in the handoff, as the article form "as {n} respostas". No "tu". No gerundismo, no conclusive gerund tails, no legal archaisms (lint checks these).
- Decimal comma: PT writes `0,08 %` on both sides of the E7 question and in the option; EN writes `0.08 %`. The cell value `0,08` is the same in both.
- Terminology kept from the prototype: Unidade, Dono, Chave de repasse, Aluguel, Taxa. "Vencimento" replaces the prototype's abbreviation "Venc." for the column name. Check 320 px; the prototype used a shorter `ab` form for narrow widths and the engineer may need `Venc.` there.
- "Dono" for Owner is informal but matches the prototype and a typed rent roll. "Proprietário" is the formal alternative and is longer at 320 px.
- "Linha" is both a spreadsheet row and a plate line in PT. The copy therefore says "dono" when a plate line merges ("Okafor vira um só dono"), never "linha".
- Length: PT stays within the same budgets, 120 words on the primary path (EN 120).
- A native reviewer is still required. Items I am least sure of: "Ver bastidores" as a button, "Uma planilha se acomoda" as a title, "Prática de mercado" for practitioner-level evidence, "linhas unificadas" in the ledger.

## Round 2 (blind critic 5.5/10: three voices, disclaimer said three times)

Decisions applied: title names the thing ("rent roll"); the result screen states the premise as a fact (`result_line`, counts computed) and the only disclaimer is `handoff.kept`, shown after Keep it; the old conditional handoff line, the "Kept" line, the Model chip and the table's "Row 1 is the header" were deleted. Engine room title equals the nav button (The work / Bastidores); ledger labels drop repeated nouns; every step has a human label with the model step id as a secondary mono line (ids match `runChecks()` and `ledger()` in the producer's `model.js`). Evidence labels stay in the file for the Research panel; the producer should place at most one chip elsewhere. `answer.model` is gone: the sentence says "about {fee}" because the fee follows from the E7 answer. No currency symbols. `8 %` is now `8%` in both languages.

New or changed keys: `result_line`, `undo_chip`, `merge_caption`, `engine_room.steps.*`, `engine_room.steps_asked.*`, `readout.owners` (`{names}`, `{keys}`), `handoff.kept`; removed: `handoff.line`, `answer.model`, `evidence` chip use on the plate.

PT pass (humanizar): "placa" and "conta" no longer appear (handoff deleted); "rol" replaced by "planilha de aluguéis"; ledger uses "passaram sem perguntar", "recusadas", "mescladas". Column names follow the sheet: Unidade, Proprietário, Chave de repasse, Aluguel/mês, Taxa, Vencimento. The lint flags "tomando" in the title: it is the idiom "tomando forma", not gerundismo.

## Round 3 (editorial critic 6.5/10)

Applied: `result_line` is "{asked} questions. {checked} checks." (PT "perguntas / conferências"); due prompt ends in "Which day?"; the answer template now breaks at the number: "... Rent a month: {rent}. Fees: about {fee}." (PT "Comissão: cerca de {fee}", not "taxas"); handoff button "Save this" / "Salvar"; refusal reason "Refused: {cell} has no header."; PT title "Planilha de aluguéis, se ajeitando."; PT ledger and summary use one verb, "conferidas sem perguntar". `dial_label` deleted: the only visible prompt is the hint. New keys: `readout.owners_answered` ({n}, shown after the owner answer so the caption never says "5 names, 6 keys" beside a resolved answer), `table_headers.A-F` (the sheet's own headers as the visitor sees them; EN is as typed, PT is the clean translation, so the producer must make `matchHeader` accept both). PT owner result is "Okafor vira um só proprietário."

## Honest limits of this deck

- The word budget is met by counting; whether it reads as human is a read-aloud judgement, not a lint result. The lint (below) catches banned words, contrast forms, long lists, dashes and semicolons. It cannot catch staging or tone.
- Evidence labels are stored, not placed. The designer decides where Demonstration, Research, Hypothesis and Simulated appear. Rule: the label stays wherever a claim about evidence appears; it is not prose.
- No user was tested. Nothing in this copy claims faster onboarding or better comprehension, and "What this does not show" says so.

## Lint report (generated)

<!-- REPORT:START -->
```
| Key | EN words | PT words | Budget | Status |
|---|---:|---:|---:|---|
| `masthead.wordmark` | 1 | 1 | 3 | ok |
| `masthead.author` | 2 | 2 | 3 | ok |
| `masthead.about` | 1 | 1 | 3 | ok |
| `masthead.github` | 1 | 1 | 3 | ok |
| `masthead.lang` | 1 | 1 | 3 | ok |
| `masthead.theme_light` | 1 | 1 | 3 | ok |
| `masthead.theme_dark` | 1 | 1 | 3 | ok |
| `masthead.sound_on` | 2 | 2 | 3 | ok |
| `masthead.sound_off` | 2 | 2 | 3 | ok |
| `masthead.engine` | 3 | 2 | 3 | ok |
| `masthead.investigation` | 1 | 1 | 3 | ok |
| `title` | 4 | 5 | 6 | ok |
| `first_screen_hint` | 3 | 3 | 10 | ok |
| `dial_aria` | 15 | 16 | 20 | ok |
| `readout.columns` | 2 | 2 | 8 | ok |
| `readout.rows` | 2 | 2 | 8 | ok |
| `readout.owners` | 4 | 4 | 8 | ok |
| `readout.owners_answered` | 2 | 2 | 8 | ok |
| `decoy_refused` | 4 | 4 | 8 | ok |
| `doubts.fee.prompt` | 8 | 7 | 18 | ok |
| `doubts.fee.options.8` | 1 | 1 | 3 | ok |
| `doubts.fee.options.0.08` | 1 | 1 | 3 | ok |
| `doubts.fee.result.8` | 4 | 4 | 12 | ok |
| `doubts.fee.result.0.08` | 4 | 4 | 12 | ok |
| `doubts.due.prompt` | 11 | 9 | 18 | ok |
| `doubts.due.options.1` | 2 | 2 | 3 | ok |
| `doubts.due.options.5` | 2 | 2 | 3 | ok |
| `doubts.due.options.empty` | 2 | 2 | 3 | ok |
| `doubts.due.result.1` | 7 | 7 | 12 | ok |
| `doubts.due.result.5` | 7 | 7 | 12 | ok |
| `doubts.due.result.empty` | 6 | 6 | 12 | ok |
| `doubts.owner.prompt` | 11 | 11 | 18 | ok |
| `doubts.owner.options.one` | 2 | 2 | 3 | ok |
| `doubts.owner.options.two` | 2 | 2 | 3 | ok |
| `doubts.owner.result.one` | 4 | 5 | 12 | ok |
| `doubts.owner.result.two` | 4 | 5 | 12 | ok |
| `overlay_note` | 8 | 9 | 14 | ok |
| `answer.template` | 11 | 12 | 20 | ok |
| `engine_room.ledger.checks.one` | 4 | 4 | 6 | ok |
| `engine_room.ledger.checks.other` | 4 | 4 | 6 | ok |
| `engine_room.ledger.refused.one` | 2 | 2 | 6 | ok |
| `engine_room.ledger.refused.other` | 2 | 2 | 6 | ok |
| `engine_room.ledger.merged.one` | 2 | 2 | 6 | ok |
| `engine_room.ledger.merged.other` | 2 | 2 | 6 | ok |
| `engine_room.ledger.asked.one` | 2 | 2 | 6 | ok |
| `engine_room.ledger.asked.other` | 2 | 2 | 6 | ok |
| `engine_room.steps.matchHeader` | 2 | 2 | 8 | ok |
| `engine_room.steps.typeRent` | 4 | 3 | 8 | ok |
| `engine_room.steps.shapeKey` | 4 | 3 | 8 | ok |
| `engine_room.steps.uniqueUnit` | 3 | 3 | 8 | ok |
| `engine_room.steps.rangeDueDay` | 4 | 3 | 8 | ok |
| `engine_room.steps.rowWidth` | 5 | 5 | 8 | ok |
| `engine_room.steps.oneKeyPerOwner` | 4 | 4 | 8 | ok |
| `engine_room.steps.validatePlan` | 5 | 5 | 8 | ok |
| `engine_room.steps.mergeExactRows` | 4 | 4 | 8 | ok |
| `engine_room.steps_asked.shapeFee` | 3 | 3 | 8 | ok |
| `engine_room.steps_asked.blankDueDay` | 4 | 3 | 8 | ok |
| `engine_room.steps_asked.oneKeyPerOwner` | 5 | 5 | 8 | ok |
| `engine_room.close` | 1 | 1 | 2 | ok |
| `handoff.keep` | 2 | 1 | 2 | ok |
| `handoff.cancel` | 2 | 2 | 2 | ok |
| `handoff.kept` | 4 | 4 | 12 | ok |
| `about.purpose` | 14 | 17 | 40 | ok |
| `about.provenance` | 8 | 11 | 25 | ok |
| `about.close` | 1 | 1 | 2 | ok |
| `evidence.demonstration` | 1 | 1 | 6 | ok |
| `evidence.research` | 1 | 1 | 6 | ok |
| `evidence.hypothesis` | 1 | 1 | 6 | ok |
| `evidence.simulated` | 1 | 1 | 6 | ok |
| `investigation.entries[0].finding` | 22 | 25 | 35 | ok |
| `investigation.entries[1].finding` | 25 | 24 | 35 | ok |
| `investigation.entries[2].finding` | 17 | 15 | 35 | ok |
| `investigation.entries[3].finding` | 22 | 25 | 35 | ok |
| `investigation.entries[4].finding` | 19 | 16 | 35 | ok |
| `investigation.entries[5].finding` | 22 | 25 | 35 | ok |
| `investigation.entries[6].finding` | 16 | 18 | 35 | ok |
| `investigation.not_items[0]` | 5 | 6 | 6 | ok |
| `investigation.not_items[1]` | 4 | 4 | 6 | ok |
| `investigation.not_items[2]` | 6 | 6 | 6 | ok |
| `investigation.not_items[3]` | 5 | 5 | 6 | ok |
| `live.noise` | 3 | 3 | 10 | ok |
| `live.doubt` | 2 | 2 | 10 | ok |
| `live.undone` | 2 | 2 | 10 | ok |
| `live.engine_open` | 3 | 2 | 10 | ok |
| `live.engine_closed` | 2 | 2 | 10 | ok |
| `result_line` | 4 | 4 | 12 | ok |

Placeholder parity (EN vs PT):
ok

Rule flags (word-level, em dash, semicolon, not-X-but-Y, triad):
- pt `title` tu/gerund check: Planilha de aluguéis, se ajeitando.

Em dashes in all copy: 0. Failures (budget/parity/keys): 0.

Running word counts per beat (sum of all strings in the beat, EN / PT; budget is per string, shown as max):
| Beat | EN total | PT total | Max per string |
|---|---:|---:|---:|
| chrome | 16 | 15 | 3 |
| title | 4 | 5 | 6 |
| hint | 3 | 3 | 10 |
| aria | 15 | 16 | 20 |
| readout | 10 | 10 | 8 |
| decoy | 4 | 4 | 8 |
| doubt prompt | 30 | 27 | 18 |
| option | 12 | 12 | 3 |
| result | 36 | 38 | 12 |
| overlay note | 8 | 9 | 14 |
| answer | 11 | 12 | 20 |
| ledger | 20 | 20 | 6 |
| step label | 47 | 43 | 8 |
| button | 6 | 5 | 2 |
| result screen | 8 | 8 | 12 |
| about purpose | 14 | 17 | 40 |
| provenance | 8 | 11 | 25 |
| evidence label | 4 | 4 | 6 |
| finding | 143 | 148 | 35 |
| not-item | 20 | 21 | 6 |
| aria-live | 12 | 11 | 10 |

First screen (wordmark, author, GitHub, About, lang, one theme label, title, hint, dial label): EN 14, PT 15, budget 35.
Primary path total (everything met in a full run, longest result per doubt, placeholders = 1 word): EN 108, PT 109, budget 120.
```
<!-- REPORT:END -->

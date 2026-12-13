# Copy deck v4: "Start with what you have"

Source of truth: `site/previews/start/copy.json` (EN and PT-BR, identical keys). Lint: `python3 scripts/check-copy.py --write-deck` (rewrites the report block below). Rules: `docs/research/phase3-exemplars-voice.md` B4 and B6, phase 4 rules 1, 2, 3, 10, 11, 12. PT-BR was written natively, then read against the humanizar rules (no gerundismo, no conclusive gerund tails, no legal register, no literal EN patterns). A native reader (the owner) still has the last word.

## Decisions

- Thesis title: "Start with what you have." (5 words). PT: "Comece pelo que já tem." (not a translation: the subject is dropped, as spoken PT does).
- No instruction string exists. The old `first_screen_hint` is deleted. `dial_aria` names what the control changes ("How the list is read"); `dial_value` gives the stage as aria-valuetext.
- Questions name people and carry one evidence line from the visitor's own list. Cell coordinates live only in `doubts.*.ref` and `work.steps*.ref` (lint enforced, pattern `[A-Z]{1,2}\d{1,3}`).
- One evidence line per doubt, and that line is also the reason. A separate "reason" line was drafted and cut: it restated the evidence and cost about 15 words on the path.
- Equal-weight options, none pre-selected, at most 3 words. Option keys: birthday `mar4|apr3`, city `sp|empty`, person `same|two`.
- `result_line` ("3 questions, N checks") is deleted. The ratio now lives once, in the work panel ledger, computed from code. On the result screen the number and one sentence are the result.
- `overlay_note` moved from the first answer into the work panel (`work.note`). The promise is kept, the path is shorter by 8 words.
- Undo names (`doubts.*.undo_name`) show only when the answers rail is expanded, so they are not counted on the main path. The rail itself shows `rail.count` plus undo.
- Disclaimer appears once: `handoff.kept` ("Simulated. Nothing was saved.") with the `evidence.simulated` tag. The prompt itself carries none.

## Cuts and why

| Cut | Why |
|---|---|
| `first_screen_hint` ("Drag the dial.") | Instruction layer; phase 4 rule 10. |
| `readout.*` (columns, rows, owners counts) | Counts to decode; replaced by three captions in the visitor's words. |
| `decoy_refused` with a count | A count is not a reason. Now `refusal`: "Seventh column refused: it had no title." |
| `result_line` | Duplicates the ledger; slogan-by-numbers that the visitor cannot check on the main path. |
| `answer.template` (owners, units, rent, fees) | Domain-specific; replaced by `value.*`. |
| per-doubt `reason` line | Restated the evidence. |
| `overlay_note` on the path | Said once, in the work panel. |
| Research: "Unfinished tasks" (Zeigarnik) | Not used by this design; no resume mechanic. |
| Research: all rent-roll wording | Examples now come from the contact list. |
| `engine_room.source_cells`, per-panel `close` | One `close` and one `work.ref_label`. |

## Before and after (8 lines)

| # | Before (phase 3) | After (v4) | Rule |
|---|---|---|---|
| 1 | Title: "A rent roll, settling." | "Start with what you have." | Thesis, not product (direction 1). |
| 2 | "Drag the dial." | (deleted; `dial_aria`: "How the list is read") | Rule 10. |
| 3 | "Due day is empty in F7, F8 and F11. Which day?" | "Caio, Lia and Beto have no city. What goes there?" + "Their numbers start +55 11, like Tomás's in São Paulo." | Names first; evidence from the visitor's data. |
| 4 | "E7 says 0,08. Is that 8% or 0.08%?" | "Marina Duarte's birthday is 03/04. Which date?" + options "March 4" / "April 3" | Neutral domain, two readings, equal weight. |
| 5 | "Okafor has PK-4471 in C2 and PK-9026 in C4. Same person?" | "Marina Duarte has two emails. Same person?" + "Same phone and birthday on both rows." | No identifiers in the question. |
| 6 | "3 columns proposed. Refused." | "Seventh column refused: it had no title." | Reason stated in plain words. |
| 7 | "E7 · 8% · undo" | "Marina's birthday: March 4 · undo" | Recognition over recall. |
| 8 | "{asked} questions. {checked} checks." | "7 people" + "All in São Paulo, Curitiba and Berlin. One birthday in March: Marina Duarte." | First value from the data and all three answers. |

PT checks: "Qual data?" (not "Que data é essa?"), "4 de março" and "3 de abril" on the buttons, "O que entra?" for the empty city, `merge_caption` ends "Linhas unidas" (a noun phrase, so it does not need a gendered participle for any name), decimal comma only where the fee case needs it.

## Value templates (answer-dependent)

Number: people = 8 rows after the exact repeat, minus 1 if "Same person". Sentence = `value.places.*` + `value.march.*`.

- City "São Paulo": `places.all` with `{cities}` = São Paulo, Curitiba, Berlin. City "Leave empty": `places.some` with `{n}` = people with a city (4 or 5).
- March: birthday "March 4" and same person: `march.one` with `{name}` = Marina Duarte. March 4 and two people: `march.many`, `{n}` = 2. "April 3": `march.none`.
- Format `{cities}` with `Intl.ListFormat` in the page language.

Example: 7 people. All in São Paulo, Curitiba and Berlin. One birthday in March: Marina Duarte.

## Work panel contract (producer: ledger counted from code)

Passed without asking (7): `namedRanges, matchHeader, shapeEmail, shapePhone, validDates, knownGroups, rowWidth`. Merged (1): `mergeExactRows` (`{name}`, `{row}`, `{of}`). Refused (1): `validatePlan`. Asked (3): `askBirthday, askCity, askPerson`. The check names are my proposal; the producer must only show a step if code actually ran it. `validDates` passes because 03/04 is a real date either way; the ambiguity is the separate `askBirthday`.

## Why panel sources (all verified in docs/research)

Nielsen heuristics 2 and 6 (practitioner), Budiu 2014 (practitioner), Horvitz 1999 (practitioner, principles 1 and 2 only), Dietvorst et al. 2018 and McKenzie et al. 2006 (mixed), Parasuraman and Manzey 2010 (strong), Nielsen 1998 (practitioner; read through the NN/g summary). Not used: Duolingo and Wise (vendor accounts, `phase3-exemplars-voice.md`), Userpilot benchmarks, any onboarding-conversion figure.

## Open points for the owner

- `about.competencies` names "a WebGL2 sand simulation" and "browser tests". Keep only what the repository holds at merge time.
- `masthead` carries four on-demand labels (work, why, case, research). If the first screen feels crowded, `case` can move into About.
- The WHY title "Why it felt easy" presumes the experience was easy. It is the owner's wording; it is a claim about feeling, not a measured result.

## Round 2 (naive-visitor proxy runs and blind critic; proxies are not user evidence)

- `refusal`: "Ignored a seventh column: no title." PT "Coluna sem título descartada." One calm caption.
- End of run: `result.counter` "{asked} asked, {handled} handled" plus `result.line` "It asked only what it could not know." Next steps reuse masthead labels: `masthead.why` primary, `masthead.work` ("Done without asking") secondary, `handoff.keep` quiet third. `handoff.text` admits it is the first request: "First request: save {n} people?". `handoff.cancel` deleted (no dead end).
- `value.places.{all,some}` now "{n} cities: {cities}." and "{n} cities: {cities}. {missing} have none." Variants checked: city sp/empty x March none/one/many all read correctly.
- PT: "Continuam vazios", "Agora são {n} pessoas"; strength tags are plain ("Relato de profissionais", "Evidência mista"); `investigation.strength` is now "Evidence".
- Work panel: every `label` is a plain sentence; `ref` holds ranges and rows; `work.ref_label` is "Where".
- `dial_value` gives per-tick names (raw, columns, people, asked, settled), at most 2 words. `dial_aria` unchanged; no usage text anywhere.
- `masthead.tagline` "The psychology of getting started." keeps the thesis visible.
- Deleted to hold 120 words: `captions.columns`, `captions.people` (sand labels and `value` carry them); `captions.raw` stays. Sound label no longer counted on first screen (icon button).

## Round 3

- `handoff.text` "Save these {n} people?" (no account wording; the answer stays "Simulated. Nothing was saved."). `result.line` "The rest was already in your list." is the counter's second half; set as one unit.
- `doubts.*.ref` are now human sentences; coordinates remain only in `work.steps*.ref` (coordinate lint now covers `doubts.*.ref`).
- Why entries: added `why` (plain line, at most 16 words) and `cite` ("Nielsen 1998 · practitioner", for a disclosure labelled `why.cite_toggle`). `source` and `strength` are kept for the producer and may be hidden.
- Work panel: `masthead.work` "The work" / "Bastidores" is the nav label; `work.title` "What it did on its own" is the panel heading; `work.group_decided` and `work.group_asked` head the two lists.
- PT: "Qual cidade?", "No 25/12 do Caio, o dia vem primeiro.", compact strength tags ("Evidência prática").
- Keyboard strings: `skip_link`, `live.question`, `live.result`, `live.focus_return`.
- The two PT gerund flags in the report are false positives ("quando").

## Lint report (generated)

<!-- REPORT:START -->
```
| Key | EN words | PT words | Budget | Status |
|---|---:|---:|---:|---|
| `masthead.wordmark` | 1 | 1 | 5 | ok |
| `masthead.author` | 2 | 2 | 5 | ok |
| `masthead.about` | 1 | 1 | 5 | ok |
| `masthead.github` | 1 | 1 | 5 | ok |
| `masthead.lang` | 1 | 1 | 5 | ok |
| `masthead.theme_light` | 1 | 1 | 5 | ok |
| `masthead.theme_dark` | 1 | 1 | 5 | ok |
| `masthead.sound_on` | 2 | 2 | 5 | ok |
| `masthead.sound_off` | 2 | 2 | 5 | ok |
| `masthead.work` | 2 | 1 | 5 | ok |
| `masthead.why` | 4 | 4 | 5 | ok |
| `masthead.case` | 4 | 3 | 5 | ok |
| `masthead.research` | 1 | 1 | 5 | ok |
| `masthead.tagline` | 5 | 5 | 5 | ok |
| `close` | 1 | 1 | 2 | ok |
| `title` | 5 | 5 | 6 | ok |
| `dial_aria` | 5 | 5 | 6 | ok |
| `dial_value.raw` | 2 | 2 | 6 | ok |
| `dial_value.columns` | 1 | 1 | 6 | ok |
| `dial_value.people` | 1 | 1 | 6 | ok |
| `dial_value.asked` | 1 | 1 | 6 | ok |
| `dial_value.settled` | 1 | 1 | 6 | ok |
| `captions.raw` | 3 | 3 | 8 | ok |
| `merge_caption` | 4 | 6 | 8 | ok |
| `refusal` | 6 | 4 | 10 | ok |
| `doubts.birthday.prompt` | 7 | 7 | 18 | ok |
| `doubts.birthday.evidence` | 6 | 8 | 14 | ok |
| `doubts.birthday.ref` | 5 | 7 | 12 | ok |
| `doubts.birthday.options.mar4` | 2 | 3 | 3 | ok |
| `doubts.birthday.options.apr3` | 2 | 3 | 3 | ok |
| `doubts.birthday.result.mar4` | 4 | 4 | 12 | ok |
| `doubts.birthday.result.apr3` | 5 | 4 | 12 | ok |
| `doubts.birthday.undo_name.mar4` | 4 | 6 | 6 | ok |
| `doubts.birthday.undo_name.apr3` | 4 | 6 | 6 | ok |
| `doubts.city.prompt` | 10 | 9 | 18 | ok |
| `doubts.city.evidence` | 10 | 10 | 14 | ok |
| `doubts.city.ref` | 7 | 8 | 12 | ok |
| `doubts.city.options.sp` | 2 | 2 | 3 | ok |
| `doubts.city.options.empty` | 2 | 2 | 3 | ok |
| `doubts.city.result.sp` | 4 | 4 | 12 | ok |
| `doubts.city.result.empty` | 4 | 4 | 12 | ok |
| `doubts.city.undo_name.sp` | 5 | 5 | 6 | ok |
| `doubts.city.undo_name.empty` | 5 | 5 | 6 | ok |
| `doubts.person.prompt` | 7 | 7 | 18 | ok |
| `doubts.person.evidence` | 4 | 4 | 14 | ok |
| `doubts.person.ref` | 7 | 11 | 12 | ok |
| `doubts.person.options.same` | 2 | 2 | 3 | ok |
| `doubts.person.options.two` | 2 | 2 | 3 | ok |
| `doubts.person.result.same` | 3 | 4 | 12 | ok |
| `doubts.person.result.two` | 3 | 3 | 12 | ok |
| `doubts.person.undo_name.same` | 4 | 4 | 6 | ok |
| `doubts.person.undo_name.two` | 4 | 4 | 6 | ok |
| `rail.count.one` | 2 | 2 | 4 | ok |
| `rail.count.other` | 2 | 2 | 4 | ok |
| `rail.undo` | 1 | 1 | 4 | ok |
| `rail.list_aria` | 2 | 2 | 4 | ok |
| `value.unit.one` | 1 | 1 | 8 | ok |
| `value.unit.other` | 1 | 1 | 8 | ok |
| `value.places.all` | 3 | 3 | 8 | ok |
| `value.places.some` | 6 | 6 | 8 | ok |
| `value.march.none` | 4 | 4 | 8 | ok |
| `value.march.one` | 5 | 5 | 8 | ok |
| `value.march.many` | 4 | 4 | 8 | ok |
| `handoff.text` | 4 | 4 | 20 | ok |
| `handoff.keep` | 1 | 1 | 2 | ok |
| `handoff.kept` | 4 | 4 | 12 | ok |
| `work.title` | 6 | 5 | 6 | ok |
| `work.ledger.checks.one` | 4 | 4 | 6 | ok |
| `work.ledger.checks.other` | 4 | 4 | 6 | ok |
| `work.ledger.refused.one` | 2 | 2 | 6 | ok |
| `work.ledger.refused.other` | 2 | 2 | 6 | ok |
| `work.ledger.merged.one` | 2 | 2 | 6 | ok |
| `work.ledger.merged.other` | 2 | 2 | 6 | ok |
| `work.ledger.asked.one` | 2 | 2 | 6 | ok |
| `work.ledger.asked.other` | 2 | 2 | 6 | ok |
| `work.steps.namedRanges.label` | 10 | 10 | 12 | ok |
| `work.steps.matchHeader.label` | 6 | 8 | 12 | ok |
| `work.steps.shapeEmail.label` | 6 | 5 | 12 | ok |
| `work.steps.shapePhone.label` | 7 | 5 | 12 | ok |
| `work.steps.validDates.label` | 6 | 6 | 12 | ok |
| `work.steps.knownGroups.label` | 7 | 7 | 12 | ok |
| `work.steps.rowWidth.label` | 6 | 6 | 12 | ok |
| `work.steps.mergeExactRows.label` | 6 | 7 | 12 | ok |
| `work.steps.validatePlan.label` | 9 | 9 | 12 | ok |
| `work.steps_asked.askBirthday.label` | 8 | 9 | 12 | ok |
| `work.steps_asked.askCity.label` | 8 | 7 | 12 | ok |
| `work.steps_asked.askPerson.label` | 7 | 6 | 12 | ok |
| `work.note` | 10 | 10 | 14 | ok |
| `work.group_decided` | 3 | 3 | 4 | ok |
| `work.group_asked` | 3 | 3 | 4 | ok |
| `why.entries[0].principle` | 10 | 12 | 12 | ok |
| `why.entries[0].moment` | 12 | 14 | 20 | ok |
| `why.entries[0].why` | 13 | 11 | 16 | ok |
| `why.entries[0].cite` | 7 | 7 | 8 | ok |
| `why.entries[1].principle` | 8 | 8 | 12 | ok |
| `why.entries[1].moment` | 14 | 16 | 20 | ok |
| `why.entries[1].why` | 11 | 13 | 16 | ok |
| `why.entries[1].cite` | 4 | 4 | 8 | ok |
| `why.entries[2].principle` | 9 | 11 | 12 | ok |
| `why.entries[2].moment` | 13 | 16 | 20 | ok |
| `why.entries[2].why` | 12 | 14 | 16 | ok |
| `why.entries[2].cite` | 4 | 4 | 8 | ok |
| `why.entries[3].principle` | 9 | 8 | 12 | ok |
| `why.entries[3].moment` | 15 | 13 | 20 | ok |
| `why.entries[3].why` | 12 | 13 | 16 | ok |
| `why.entries[3].cite` | 6 | 6 | 8 | ok |
| `why.entries[4].principle` | 8 | 7 | 12 | ok |
| `why.entries[4].moment` | 12 | 16 | 20 | ok |
| `why.entries[4].why` | 12 | 16 | 16 | ok |
| `why.entries[4].cite` | 6 | 6 | 8 | ok |
| `why.entries[5].principle` | 10 | 9 | 12 | ok |
| `why.entries[5].moment` | 14 | 13 | 20 | ok |
| `why.entries[5].why` | 10 | 11 | 16 | ok |
| `why.entries[5].cite` | 4 | 4 | 8 | ok |
| `case.lede` | 12 | 16 | 60 | ok |
| `case.pairs[0].demo` | 1 | 1 | 60 | ok |
| `case.pairs[0].app` | 9 | 8 | 60 | ok |
| `case.pairs[1].demo` | 1 | 1 | 60 | ok |
| `case.pairs[1].app` | 10 | 9 | 60 | ok |
| `case.pairs[2].demo` | 2 | 2 | 60 | ok |
| `case.pairs[2].app` | 8 | 9 | 60 | ok |
| `case.pairs[3].demo` | 1 | 1 | 60 | ok |
| `case.pairs[3].app` | 10 | 9 | 60 | ok |
| `case.provenance` | 12 | 14 | 25 | ok |
| `about.purpose` | 34 | 36 | 40 | ok |
| `about.provenance` | 12 | 14 | 25 | ok |
| `evidence.demonstration` | 1 | 1 | 6 | ok |
| `evidence.research` | 1 | 1 | 6 | ok |
| `evidence.hypothesis` | 1 | 1 | 6 | ok |
| `evidence.simulated` | 1 | 1 | 6 | ok |
| `evidence.synthetic` | 2 | 2 | 6 | ok |
| `evidence.application` | 2 | 2 | 6 | ok |
| `evidence.from_list` | 3 | 3 | 6 | ok |
| `investigation.entries[0].finding` | 23 | 31 | 35 | ok |
| `investigation.entries[1].finding` | 22 | 25 | 35 | ok |
| `investigation.entries[2].finding` | 23 | 24 | 35 | ok |
| `investigation.entries[3].finding` | 17 | 15 | 35 | ok |
| `investigation.entries[4].finding` | 22 | 25 | 35 | ok |
| `investigation.entries[5].finding` | 21 | 24 | 35 | ok |
| `investigation.entries[6].finding` | 22 | 25 | 35 | ok |
| `investigation.entries[7].finding` | 23 | 24 | 35 | ok |
| `investigation.entries[8].finding` | 19 | 16 | 35 | ok |
| `investigation.entries[9].finding` | 21 | 25 | 35 | ok |
| `investigation.entries[10].finding` | 26 | 32 | 35 | ok |
| `investigation.entries[11].finding` | 24 | 26 | 35 | ok |
| `investigation.not_items[0]` | 5 | 6 | 7 | ok |
| `investigation.not_items[1]` | 5 | 4 | 7 | ok |
| `investigation.not_items[2]` | 6 | 7 | 7 | ok |
| `investigation.not_items[3]` | 6 | 6 | 7 | ok |
| `investigation.not_items[4]` | 5 | 5 | 7 | ok |
| `live.doubt` | 2 | 2 | 10 | ok |
| `live.undone` | 2 | 2 | 10 | ok |
| `live.value` | 3 | 3 | 10 | ok |
| `live.work_open` | 3 | 2 | 10 | ok |
| `live.work_closed` | 2 | 2 | 10 | ok |
| `live.panel_open` | 2 | 2 | 10 | ok |
| `live.panel_closed` | 1 | 1 | 10 | ok |
| `live.question` | 5 | 5 | 10 | ok |
| `live.result` | 3 | 3 | 10 | ok |
| `live.focus_return` | 4 | 5 | 10 | ok |
| `result.counter` | 4 | 4 | 10 | ok |
| `result.line` | 7 | 7 | 10 | ok |
| `skip_link` | 4 | 4 | 5 | ok |

Placeholder parity (EN vs PT):
ok

Rule flags (word-level, em dash, semicolon, not-X-but-Y, triad):
- pt `why.entries[2].why` tu/gerund check: Cada pergunta custa atenção, então só pergunte quando o sistema não tem como saber.
- pt `why.entries[4].why` tu/gerund check: As pessoas conferem menos quando a automação trabalha em silêncio, então diga o que ela fez.

Em dashes in all copy: 0. Failures (budget/parity/keys): 0.

Running word counts per beat (sum of all strings in the beat, EN / PT; budget is per string, shown as max):
| Beat | EN total | PT total | Max per string |
|---|---:|---:|---:|
| chrome | 28 | 26 | 5 |
| button | 2 | 2 | 2 |
| title | 5 | 5 | 6 |
| aria | 11 | 11 | 6 |
| caption | 3 | 3 | 8 |
| merge | 4 | 6 | 8 |
| refusal | 6 | 4 | 10 |
| doubt prompt | 24 | 23 | 18 |
| doubt evidence | 20 | 22 | 14 |
| ref | 19 | 26 | 12 |
| option | 12 | 14 | 3 |
| result | 23 | 23 | 12 |
| undo name | 26 | 30 | 6 |
| rail | 7 | 7 | 4 |
| value | 24 | 24 | 8 |
| handoff | 4 | 4 | 20 |
| kept | 4 | 4 | 12 |
| work title | 6 | 5 | 6 |
| ledger | 20 | 20 | 6 |
| step label | 86 | 85 | 12 |
| work note | 10 | 10 | 14 |
| group | 6 | 6 | 4 |
| why principle | 54 | 55 | 12 |
| why moment | 80 | 88 | 20 |
| why line | 70 | 78 | 16 |
| cite | 31 | 31 | 8 |
| case body | 54 | 56 | 60 |
| provenance | 24 | 28 | 25 |
| about purpose | 34 | 36 | 40 |
| evidence label | 11 | 11 | 6 |
| finding | 263 | 292 | 35 |
| not-item | 27 | 28 | 7 |
| aria-live | 27 | 27 | 10 |
| result screen | 11 | 11 | 10 |
| skip | 4 | 4 | 5 |

First screen (all chrome, title, first caption): EN 31, PT 29, budget 35.
Primary path total (everything met in a full run: longest result, undo name, value variants; placeholders = 1 word): EN 117, PT 120, budget 120.
Case panel body words (excl. provenance): EN 54, PT 56, budget 60.
Coordinate lint (primary strings): ok
Instruction lint: ok
```
<!-- REPORT:END -->

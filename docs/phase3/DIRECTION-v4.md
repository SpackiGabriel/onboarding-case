# Phase 4 direction — "Start with what you have"

Owner feedback after trying the phase-3 build (three conceptual problems). This document is the contract for the next iteration. Identity stays: sand plate as the page, one red doubt, restraint, economy of text, engine room on demand.

## 1. The case must transcend the product it came from
The subject is the psychology of getting started, for any digital product. The demonstration object therefore changes from a rent roll to something every visitor already knows: **a contact list exported from an old app, being brought into a new one** (name, email, phone, city, birthday, group). The three mechanisms stay identical (they are the product's real mechanisms, kept public-safe):
| Mechanism | Soleira's concrete case (shown only on demand) | Neutral demo |
|---|---|---|
| a value that reads two ways | a fee typed `0,08` | a birthday typed `03/04` |
| an empty field shared by several rows (bulk question) | empty due days | three people with no city |
| one name, two identifiers | an owner with two payout keys | one person with two emails |
| silent work | exact repeated row merged; header proposal refused | an exact repeated contact merged; a seven-column guess refused |
Soleira appears as "where this comes from" (About/Research, on demand): the same three doubts in a property-management import. It is an application of the principles, not the subject. A reader who knows nothing about property must understand every frame.

## 2. The experience must not contradict its thesis
Problems observed: discovering the dial, finding the resonance, waiting for particles = low discoverability, learning cost, waiting, uncertainty. Decision: **the visitor never has to operate the instrument.**
- **Autopilot with override.** The system tunes itself: the dial thumb moves on its own (this *shows* what it is: motion as signifier, no label, no tooltip), structures form, questions arrive. The visitor may grab the handle at any time to scrub (agency, transparency); releasing hands control back. Reaching the result needs only: answer three questions (large buttons).
- **Zero required waiting beyond physics we can show.** First structure forms from load with no input; first question visible within a few seconds; each transition short (≤1.6 s on the test profile); a visible next-step is always the question itself. Tap/Space/Enter anywhere neutral = skip to the settled state (reduced motion = instant).
- **The sand answers the hand from the first frame:** pointer/finger stirs and attracts grains immediately (<100 ms). Inviting, discoverable by instinct, and never required.
- **No instructions, tooltips, tutorials or extra text** to explain the interaction. If the picture does not explain it, change the picture.

## 3. No cognitive work pushed onto the visitor (audit)
Every place where the phase-3 build made the visitor interpret, memorise, look up or contextualise, and the fix:
| Found | Fix |
|---|---|
| Questions in cell coordinates ("F7, F8 and F11") | Questions name people/rows the visitor recognises ("Caio, Lia and Beto have no city"); coordinates only as secondary evidence in the work view |
| Undo chips with cell refs ("E7 · 8%") | "Marina's birthday: 3 April · undo" |
| Visitor must decide without the evidence | Each question carries its evidence line from the visitor's own data (e.g. "Other dates here, like 25/12, put the day first") — equal-weight options, no preselection |
| Learning the dial/frequency; waiting for resonance | Autopilot (above) |
| "5 names, 6 keys" style counts to be decoded | Removed from the main path |
| Interpreting what each sand line means | Labels at the referent, in the visitor's words (names, fields); no legend |
| Remembering earlier answers | One persistent rail of named answers, each undoable (recognition over recall) |
| Refusal shown as an unexplained figure | The refused proposal states its reason in plain words ("the seventh column had no title") |
| Engine-room identifiers (camelCase, G1) | Human sentence first; identifiers as secondary mono evidence |
| Jargon: "Tune", "Frequency", "rent roll", "payout key" | Neutral vocabulary; no instrument jargon on the critical path |

## 4. Narrative beats (generic)
0. **Your list.** Messy contact list faint under moving sand: recognisable immediately (names, phones). Title in sand: the thesis.
1. **It reads itself.** Sand organises into columns on its own; names appear at their lines. First doubt arrives when its structure exists (birthday).
2. **Rows / people.** Merge of the exact repeat is shown by a strike (no question). Second doubt (blank city), bulk, with the three names.
3. **Same person?** Third doubt (two emails). Structure of people on the plate.
4. **First value, no account.** One number and one sentence from the visitor's list and answers. "Save this" is optional and simulated.
5. **On demand:** *Show the work* (real sheet under the sand, ledger counted from code), *Why it felt easy* (each principle tied to the exact moment the visitor lived), *Where it comes from* (the product case), *Research* (cited, with strength).

## 5. Evaluation (must include a first-time visitor perspective)
Automated, measured in a real browser: time to first question visible (no input), number of inputs required to finish, longest forced wait, input-to-feedback latency, whether any step needs the dial, absence of coordinates in primary text. Naive-visitor walkthroughs by LLM agents that see only the screen (proxy, never user evidence; see research protocol). Blind critics on screenshots as before. My own familiarity with the prototype is not evidence of usability.

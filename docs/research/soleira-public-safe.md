# Reference product: public-safe mechanism notes

Purpose: a non-proprietary paraphrase of how a private reference product handles spreadsheet-first onboarding, so the Unfold demonstration can be designed from ideas rather than from source. It contains no code, identifiers, file locations, product figures, thresholds, costs, timings or customer data.

Every statement carries one label.

- **Observed in source**: read directly in the reference implementation by the investigator.
- **Inferred**: a conclusion drawn from what was read, not stated there.
- **Historical rationale**: a reason given in the reference team's own design records. Not re-verified, and not evidence of outcomes.

Nothing here was measured on real users. No claim about adoption, conversion, effort saved or comprehension follows from it.

## 1. Mechanisms, in the order a person meets them

### 1.1 Reading a file before an account exists
- A visitor can submit a spreadsheet without registering. *(observed in source)*
- The visitor's browser holds an opaque credential in a protected cookie; the server keeps only a one-way digest of it. The analysis identifier is not exposed to the page. *(observed in source)*
- Submission is rate-limited per origin, and file type is checked before the file is read. *(observed in source)*
- The visitor is told on screen how long the file is kept if no account is created. *(observed in source)*
- Unadopted analyses and their files are removed on a schedule. *(observed in source)*
- Rows from the file are stored server-side during this window even though they are never sent back to the visitor. *(observed in source)* This matters for any privacy statement a demonstration makes.
- Asking for a file early still asks for trust, and the product's own design record treats registration and early upload as costs on both sides. *(historical rationale)*

### 1.2 Proposing a reading of a messy workbook
- The system treats a workbook as possibly spread over several sheets and files, with preambles, stacked tables, summary rows, card-style sheets and period grids. *(observed in source)*
- It escalates from cheap methods to costly ones: reuse an earlier reading of the same layout; recognise an evident structure with plain rules; match column names against known aliases; ask a language model to classify columns on one sheet; and only for the hardest cases ask a model agent to survey the whole workbook. *(observed in source)*
- A rule-based step first measures whether a workbook contains any extractable table at all, and refuses early, with a reason, when it does not. *(observed in source)*
- The model proposes a plan: which sheet plays which role, which column feeds which field, which named transformation applies. It does not copy the data. *(observed in source)*
- The model works through read-only tools that return structure, types and a few masked samples. Money is withheld entirely; identifiers and contact details are partially masked; names and addresses are shown, because the model needs them to tell roles apart. *(observed in source)* A demonstration must not imply that no personal text ever reaches a model.
- A person's manual column choice outranks any machine proposal. *(observed in source)*

### 1.3 Checking the proposal deterministically
- A separate validation step rejects any plan that points at columns that do not exist, uses an unknown field or transformation, maps one field twice, or would produce nothing importable while the data to do so is present. The refusal reason is sent back so the proposer can try again. *(observed in source)*
- Relationships between sheets are treated as measurable fact. Code compares candidate key columns, adopts only strong matches, requires the target column to look like a key, and prefers exact over normalised matching. *(observed in source)*
- Extraction is performed by ordinary code that copies cells and applies joins; a verification report compares what the source contained with what was produced, counts rows with unmatched keys and shows example unmatched keys. *(observed in source)*
- Unmatched keys become blanks, which become questions rather than silent gaps. *(observed in source)*
- The reference design rejects having a model transcribe rows because of silent digit errors and exposure of personal data. *(historical rationale)*
- Roughly: the proposal is not trusted because it was fluent; it is trusted only after code agrees with it. *(inferred)*

### 1.4 Surfacing only what is genuinely uncertain
- Missing values and wrong values are handled differently. A field that is empty across many rows becomes one question whose answer applies to all of them, but only for fields where one answer is safe. A wrong or ambiguous value is shown one row at a time. *(observed in source)*
- Each missing field is paired with a plain-language consequence for the next business step it blocks, and the questions are ordered by which blocks earliest. *(observed in source)*
- Genuine ambiguity is detected by rules, not by model confidence: for example a percentage that might be a fraction or a whole number is turned into a question. *(observed in source)*
- Likely duplicates and same-name-different-payout-destination people are shown as warnings before anything is written, never as blockers. *(observed in source)*
- Answers are stored as an overlay; the original cell is never altered, so an answer can be reversed. *(observed in source)*
- The model also emits per-column confidence, but in the current interface that value is not shown to the person. *(observed in source)* A demonstration should not present model confidence as the thing that triggers questions in the reference.
- A simultaneous audit view exists beside the one-at-a-time journey, on the argument that checking "did you read my file correctly" needs everything visible together, while resolving decisions benefits from one at a time. *(historical rationale; the two views themselves are observed in source)*

### 1.5 Reusing what was learned
- A confirmed column mapping, and a confirmed whole-workbook plan, can be stored per customer and reused the next time the same layout appears. Learning happens on human confirmation, not on the machine's guess. *(observed in source)*
- A stored plan is re-checked against the new file before use; it is not trusted on name alone. *(observed in source)*
- Layout identity is strict: a changed file name or reordered columns counts as a different layout. *(observed in source)*
- The anonymous visitor has no stored history, so reuse applies after registration. *(inferred from the code path)*

### 1.6 When AI is unavailable
- With the model switched off or failing, every path falls back to the rule-based reading and then to manual column mapping. A single-file case remains workable. A multi-file case has no manual route and ends in an honest "could not recognise" state. *(observed in source)*
- Time and step budgets on the model agent end in fallback, not in a hang. *(observed in source)*

### 1.7 The result, shown as scenes
- The first public result is a short sequence of single-purpose scenes, each with one subject and one forward action. *(observed in source)*
- The opening scene is chosen by fixed rules from whichever operational pattern in the file is strongest, with a minimum-strength requirement so weak evidence does not take the stage, and a plain "size of the portfolio" fallback. *(observed in source)*
- Distributions are capped to a few values plus an "others" tail, drawn without axes or tooltips. *(observed in source)*
- A scale scene leads with the aggregate monthly amount. A final scene contrasts what was already understood with the number of questions left, hides zero-valued lines, and offers account creation. *(observed in source)* The public side therefore does show aggregate money and counts, but no names, documents, addresses or rows.
- Each displayed count is meant to say which population it counts; the design record cites a case where two counts of different populations produced a wrong promise on screen. *(historical rationale)*
- Focus moves to each later scene's heading; the first scene relies on a live region so it is not announced twice. Reduced motion is respected. *(observed in source; screen-reader behaviour needs manual verification)*
- The design moved from a dense dashboard, to a graphical metaphor, to presenting the operation itself. *(historical rationale)*

### 1.8 Failure and empty states
- Distinct end states exist for: analysis expired, transient lookup failure (analysis kept, retry offered), analysis failed (nothing was changed), and "file read but no contract could be confirmed". The last is never dressed as a discovery. Each offers one clear action, usually choosing a different file. *(observed in source)*
- Long reads are shown as honest waiting, with permission to leave and come back. *(observed in source)*

### 1.9 Continuing after registration
- The account-creation step takes ownership of the anonymous analysis inside the same database transaction that creates the account, only if the credential matches, the analysis is unowned and unexpired. Two simultaneous attempts produce one winner. *(observed in source; the one-winner behaviour has an automated test, the expiry branch has no dedicated test I found)*
- File relocation to the new owner happens after commit, is repeatable after partial failure, and removes the anonymous copy last. *(observed in source)*
- The client holds only a hint that an analysis may exist; the server-side credential is what authorises. *(observed in source)*
- After registration the person returns to the first remaining question, in the same journey frame, without a navigation sidebar. *(observed in source)*

### 1.10 Activation milestones
- Progress is derived from real facts about the account rather than from stored checkmarks, on the reasoning that a stored checklist can contradict reality. *(observed in source for the derivation; the reasoning is historical rationale)*
- At most one step is "now". A step waiting on an outside party is shown as waiting and does not block other work; a step completed out of order stays complete. Navigation destinations appear only when they have content. *(observed in source)*

## 2. What a synthetic demonstration can faithfully show

All of the following can be reproduced with independently authored synthetic data and labelled as a reconstruction, not as the product.

1. **Messy sheet, proposed reading, deterministic check, only ambiguous items asked of the human.** A synthetic workbook with a preamble, mixed header styles and a summary row; a proposed reading shown as a plan that is separate from the extraction; a visible check that accepts or refuses the proposal for stated reasons; then a small number of questions that remain.
2. **Relationship by measured correspondence.** Two synthetic sheets joined by a key, with a visible matched count, one deliberately unmatched key, and that key becoming a question rather than a silent blank.
3. **Two kinds of uncertainty, two interaction shapes.** One bulk question for an empty field; one-at-a-time cards for a wrong or ambiguous value; an overlay that leaves the original cell inspectable and reversible.
4. **A proposal that the check can refuse.** Let the visitor see a plan being rejected with a reason, and a corrected plan accepted. This shows why the check is independent without claiming anything about a real model.
5. **Strongest-evidence-first opening scene** chosen by a stated, inspectable rule, with a weak-evidence fallback.
6. **Honest end states** for expired, interrupted, failed and empty results, each with one action.
7. **Interrupted-and-resumable journey with a simulated handoff** to an account, where the handoff is explained as illustrative.
8. **Degradation without AI**, shown as a switch that changes how much the person is asked, not whether the flow works.
9. **Memory on a second month**, labelled as an illustration of reusing a confirmed reading.

## 3. What must not be claimed

- That the reference product, or the demonstration, improves onboarding, conversion, activation, retention, revenue or speed for real customers. Nothing here measures any of these.
- That people understood each scene within a fixed short time, or that any comprehension target was met. A target was written down; this investigation found no evidence it was tested.
- That serial decisions reduce effort compared with grouped review. The reference team argued both sides by design, with no outcome data seen here.
- That a model never sees personal data. Names and addresses reach it by design; only money and some identifiers are withheld or masked.
- That the public view contains no money or no personal-looking data. It contains aggregate amounts and counts; it contains no names, documents, addresses or rows.
- That model confidence drives the questions asked of people.
- That the demonstration's simulated registration, expiry or ownership transfer provides any real security guarantee.
- That any real file is uploaded, analysed on a server or retained by the exhibit. The exhibit has no real upload and no analytics.
- That figures, thresholds, costs, timings or accuracy from the private source apply to the exhibit or may be quoted. None are reproduced here.
- That screen-reader behaviour, motion handling or hydration behaviour of the reference has been verified in a browser. These were read in code only.
- That the reference is commercially validated. The case brief records it as unvalidated.
- That the private source's screenshots, copy, art direction or code were reused. The exhibit must be independently authored.

## 4. Verification status of this document

- Source reading was complete for the mechanisms named above, except where a limit is stated inline.
- A subset of the reference's pure-logic tests was run read-only and passed. Database-backed tests and browser end-to-end tests were read but not run. These results are not published here with numbers and must not be cited as fresh execution of the product.
- Any wording that implies a number, a speed, a cost or a rate has been deliberately omitted.

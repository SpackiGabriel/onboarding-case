# Research foundation

These sources motivate choices; they do not prove the product's effects.

| Source | Implication to investigate | Limitation |
| --- | --- | --- |
| [Sweller (1988), cognitive load during problem solving](https://doi.org/10.1016/0364-0213(88)90023-7) | Remove irrelevant problem-solving while preserving task knowledge | Instructional learning studies, not direct onboarding conversion evidence |
| [NN/g: cognitive load](https://www.nngroup.com/articles/minimize-cognitive-load/) | Reduce translation and avoid needless choices | Hiding useful complexity can increase effort |
| [NN/g: recognition and recall](https://www.nngroup.com/articles/recognition-and-recall/) | Familiar spreadsheet concepts and visible context | Familiarity is not guaranteed across operators |
| [NN/g: progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) | Stage decisions, retain simultaneous audit for comparison | More screens can impose navigation costs |
| [NN/g: login walls](https://www.nngroup.com/articles/login-walls/) | Demonstrate value before requiring an account | Security, trust and data handling can justify an earlier boundary |
| [NN/g: interaction cost](https://www.nngroup.com/articles/interaction-cost-definition/) | Count mental effort as well as clicks and time | Fewer clicks do not always mean easier work |
| [NN/g: usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Status visibility, control, error prevention and recovery | Heuristic review is not a user study |
| [Wagemans et al. (2012), perceptual grouping](https://pubmed.ncbi.nlm.nih.gov/22845751/) | Group related information and establish figure-ground hierarchy | Grouping alone cannot establish comprehension |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Reflow, contrast, focus, status messages, keyboard, labels, redundant entry and accessible authentication | Automated checks cover only a subset; no conformance claim |
| [React hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot), [TanStack Start hydration errors](https://tanstack.com/start/latest/docs/framework/react/guide/hydration-errors) | Server/client agreement and interactions before hydration need specific tests | Framework documentation does not prove a particular implementation works |
| [NASA TLX](https://www.nasa.gov/human-systems-integration-division/nasa-task-load-index-tlx/) | Consider validated subjective workload instrument | Use the protocol; do not label a one-question proxy NASA-TLX |

Creative references to study (not copy): [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) for mechanism-first explanation and [The Pudding](https://pudding.cool/) for visual essay structure. No borrowed assets or distinctive compositions. Actual visual inspection remains pending.

## Proposed study protocol (not executed)
Recruit 5–8 representative operators for formative work, spanning portfolio sizes and prior spreadsheet/ERP experience. Use consent, equivalent synthetic workbooks and a counterbalanced crossover of value-first and conventional paths; randomize order and workbook, document practice/carryover, match task requirements and security protections. Avoid intentionally bad comparator. No collection of real personal or financial data. Follow with a larger preregistered study if effect estimation is needed; do not treat a small formative sample as statistical proof.

- Time to first meaningful value: start at first interaction and stop when a participant correctly explains a relevant insight, with a separate technical processing timestamp. Record failures/censored times.
- Abandonment: count eligible entrants per stage and define inactivity/explicit exit before analysis; distinguish timeouts and voluntary stopping.
- Comprehension: open-ended questions scored blind to condition against a predefined rubric, including what a number counts. Record accuracy, latency and uncertainty. A comprehension target is a design acceptance criterion, not a result; test screen-reader users fairly with separate timing accommodations.
- Decisions: tally avoidable inputs, redundant work, necessary consent/review and corrections separately. Don't equate all clicks with burden.
- Recovery: controlled reload/interruption; measure completion, duplicate uploads, lost progress and recovery time.
- Mental effort: standardized post-task workload measure and qualitative interview. Record accessibility accommodations and prior expertise.
- First successful operation: distinguish successful import, activation, and completion of a representative business operation in a safe test environment; report denominator, errors and time. Do not conflate signup with activation.

Ethics: no forced signup or deceptive withholding, no fake progress or manufactured urgency. Explain what is analyzed and retained, offer escape, preserve correction and audit access. Report negative findings, confidence intervals when appropriate, and unresolved confounds.

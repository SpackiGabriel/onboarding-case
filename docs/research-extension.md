# Research and reference review — second pass

Read public sources on recognition, mental workload, login walls, disclosure and interaction costs. These provide rationale, not measured product impact.

- [Sweller, 1988](https://doi.org/10.1016/0364-0213(88)90023-7) studies learning and problem solving; transfer to product use is an empirical question.
- [Whitenton, 2013](https://www.nngroup.com/articles/minimize-cognitive-load/) motivates reducing processing unrelated to the task. Keep necessary review, consent and decisions.
- [Budiu, 2024](https://www.nngroup.com/articles/recognition-and-recall/) explains why contextual cues aid recognition. Display a familiar artifact, not a novel visual vocabulary.
- [Nielsen, 2006](https://www.nngroup.com/articles/progressive-disclosure/) supports initially exposing common actions and preserving advanced access. Serial correction and simultaneous audit are different tasks; excessive sequencing can increase cost.
- [Login walls](https://www.nngroup.com/articles/login-walls/) and [interaction cost](https://www.nngroup.com/articles/interaction-cost-definition/) motivate postponing commitment where feasible. Early file upload also has privacy and trust costs; a fair study controls these.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [status messages](https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html): keep focus movement predictable and use status updates for async feedback without moving focus unnecessarily; redundant entry and accessible authentication are explicit criteria. The public simulation does not implement real authentication.
- [React hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot): SSR markup and client must agree. Delayed hydration can create an interaction window; guard availability or preserve native interactions, and test under throttling rather than assume readiness.
- [NASA TLX](https://www.nasa.gov/human-systems-integration-division/nasa-task-load-index-tlx/): if used in a study, administer the actual workload instrument; no invented TLX score.

## Editorial research
Read [Mechanical Watch](https://ciechanow.ski/mechanical-watch/): the mechanism is presented first, then decomposed into understandable parts with manipulable examples. Borrow the principle of making the mechanism the subject, not its appearance.
Read [Explorable Explanations](https://worrydream.com/ExplorableExplanations/): expose assumptions and allow readers to inspect alternative inputs. Our fixture variations should be meaningful and reproducible.
Read [The Pudding](https://pudding.cool/): the catalog illustrates questions as editorial entry points. Our opening needs a concrete question and immediate evidence, not a feature catalog. This was text-based reference review, not a pixel-level visual audit.

## Source investigation extensions (sanitized)
The source implementation distinguishes recognized rows from records eligible for creation; existing active records and repeated rows have separate causes, while unresolved rows are outside the materializable set. A confirmation button should count creation candidates, not all recognized records. The read model's distribution is bounded, with explicit priority and fallback. Dominant-value share among available observations is not coverage among the whole portfolio; avoid implying that missing observations were measured.

A cold reload in the authenticated application defaults to administrative chrome while milestone facts load, favoring an escape route for existing operators over guaranteed visual continuity. This is a design tradeoff, not proof of perfect layout stability. An adoption test asserts one winner between concurrent claims and invalid-token refusal. The actual server ownership mechanism is not reproduced here. The source's lower-cost extraction paths and validation barriers are distinct from AI availability; plan validation does not establish universal accuracy or privacy guarantees.

Exact source references and internal experiment figures remain in private working context. The new toy engine uses different rules and fixtures, intentionally not a reimplementation of private code. No usability experiment or production benchmark was run.

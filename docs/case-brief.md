# Case brief — first research pass

## Question
Should a person have to understand a product before finding out if it helps? In a property-management workflow, a spreadsheet is already a meaningful artifact. The alternative to registration-first onboarding is to recognize the operation first, then offer a reason to commit. This is a design hypothesis, not a measured commercial result.

## Observed mechanisms, paraphrased at a non-proprietary level
Read-only inspection of current product source supports a public analysis route, anonymous result polling, three successive result scenes, a separate registration route with continuation context, an authenticated review, and domain-derived activation milestones. The public view exposes an aggregated read model rather than row-level details. A limited, conditional insight precedes scale and a transition to authenticated review. Zero-result and failed analysis have distinct outcomes. The user can retry a failed lookup or begin with a different file. A server-owned continuation token links anonymous work to an account; the client flag is not the authorization credential. Adoption is guarded by ownership and expiry checks. A shared aggregation routine reduces drift across public and authenticated read models.

Historical design rationale: a dense import dashboard was replaced by a graphical metaphor, which was itself replaced by the operation as the subject. A scene asks one decision when serial resolution is suitable. When recognition requires simultaneous comparison, a separate audit view is preferred. The aim is to move unnecessary interpretive work to software, not to withhold necessary information. Registration still has a cost; early upload itself also asks for trust, privacy and time.

Current source evidence includes async status polling, expired/empty/failure branches, explicit focus strategy, localized domain labels, hydration-aware registration and tests for adoption and milestones. Source comments and test assertions are not fresh execution results. The first public scene has a live region and later scenes move focus; duplicate screen-reader announcements need manual verification. Hydration guards help submit readiness but do not by themselves establish preservation of every pre-hydration keystroke.

## Supporting engineering
A planner proposes how to read heterogeneous spreadsheets; deterministic code validates and executes extraction against source data. Joins can be assessed by correspondence, learned layouts reused, and unavailable AI handled by lower-cost methods or manual correction. The system may need time: long-running work, retry and retention should be honest and recoverable. Exact privacy coverage and the full retention lifecycle need review. Financial records must not be transcribed by a model. This architecture is supporting context, not the protagonist.

## Evidence boundaries
Historical synthetic experiments and a dated test record exist. They are not customer research and were not rerun here. Keep exact results and private source references in authorized working notes pending publication review. The product was documented as commercially unvalidated. No claim of adoption, conversion, revenue, reduced churn or faster real customer onboarding is justified. An acceptance threshold for comprehension is not an observed success rate.

## Proposed exhibit
A synthetic workbook, deterministic transformation with inspectable source cells, a side-by-side comparison of decision burden, a resumable illustrative journey, and a derived next-step model. Label each as a reconstructed demonstration. Authentication is simulated and no account is created. Do not make a production security guarantee from a client-side demo. Keep the spreadsheet-to-insight path available without a sign-up or upload. Technical details optional, evidence links always accessible.

## Open questions
Whether migration is the dominant real-world barrier; whether early upload feels safe; whether early insights are meaningful; whether serial decisions actually reduce effort versus grouped review; how failures and interruptions affect comprehension; how far actual business operations can be completed. Verify remaining implementation details against source, then recruit operators with consent and synthetic or approved sanitized data.

# 2025 Mathematical Methods Exam 1 rubric reconciliation

WP01 T02 discovery · 12 December 2026

Four committed representations agree on 23 item IDs, each item maximum and 40 available marks. The default runtime bundle has populated checks for one part. The other routes below follow from the pinned import and scorer, assuming safe submissions, active imported questions and the default bundle.

| Inferred route | Items | Available marks |
| --- | ---: | ---: |
| Final-answer comparison | 19 | 33 |
| Explicit checks | 1 | 2 |
| Manual review | 3 | 5 |
| Total | 23 | 40 |

## How existing representations are used

| Representation | Consumer and review implication |
| --- | --- |
| Default runtime bundle | The student scorer selects by exam and rubric keys. Only one item has executable checks in the default bundle. For other markable imported items, the final-answer comparison can supply the score while guide components reflect the outcome as answer proxies. Those outcomes establish final-answer evidence. |
| Editorial aggregate and per-item files | The aggregate has no executable checks. The individual files add one expression check, on a different item from the runtime checks. The pinned scorer selects the runtime bundle. Guide components and annotations need item-specific interpretation before they can support executable rules. |
| Dataset exports and question QA | The import normalizes part keys and stores question data and QA rubric lines. Those lines balance to every item maximum and their check arrays are empty. Question QA can support readiness and feedback. Question activation and executable rule selection are separate flows. |
| Prisma rubric authoring | The schema defines question-linked rubric and criterion rows used by contributor and admin authoring. The inspected student path selects the runtime bundle. Actual Exam 1 row coverage, content and approval status require an authorized read-only inventory. |

Ten flat guide totals differ from their item maximum. Nine exceed the maximum and one falls short. A qualified Mathematical Methods teacher must resolve which components represent distinct awards, mutually exclusive routes, duplicate extraction or missing evidence. Equal totals in the other parts establish arithmetic consistency. The teacher must still verify what evidence earns each mark.

The current student path normalizes a single response string. A final-answer proxy can display apparent method credit and disagree with the capped total. Saved legacy outcomes have limited rubric and evidence provenance. The independent engineering trace also identified display risks for criterion denominators and verification labels. The proposed contract binds each award to the evidence, selected route and immutable rule revision. [Proposed criterion contract](criterion-contract.md)

## Verification and limits

- **PASS** — The Lead independently compared committed JSON with `git ls-tree`, `git show` and Python standard-library parsing. The comparison verified normalized IDs, maxima, QA totals, populated check types and conditional route counts. Selected importer, schema, scorer and artifact reads corroborated the independent developer trace. The documentation branch uses frontend base `c3707f31bc96e1d4adcff13148a8ceb1010fbda2`. [Frontend baseline](https://github.com/K2AITutor/frontend/commit/c3707f31bc96e1d4adcff13148a8ceb1010fbda2) · [WP00 draft review](https://github.com/K2AITutor/frontend/pull/64)
- **FAIL** — Ten guide totals diverge from item maxima and populated editorial and runtime checks differ. Proxy outcomes cannot establish that a student showed the working required for a method mark.
- **BLOCKED** — Source interpretation, educational approval and rights clearance for source-derived criteria are required before those criteria can be used in an approved scoring revision. Deployed selection and authoring rows require separate environment evidence. [Source and requirements register](source-requirements-register.md) · [Rights and release register](rights-register.md)
- **NOT RUN** — Application tests, synthetic endpoint replay, environment or database inventory, and independent teacher assessment.
- **N/A** — Schema changes, content changes, scoring changes, migrations and deployment are outside T02 discovery.

The controlled T02 evidence record retains the full 23-item inventory, private repository pins, source locators and independent developer trace.

# Proposed versioned criterion contract

WP01 T02 discovery · 12 December 2026

Use one canonical, version-controlled JSON record per item revision. Generate the scoring bundle, authoring view and permitted feedback from the same record. A release manifest selects the exact approved revision for an item and audience. The proposal addresses the gaps found in the Exam 1 reconciliation. [Exam 1 rubric reconciliation](exam-1-rubric-reconciliation.md)

## Record and evidence

| Field group | Required semantics |
| --- | --- |
| Identity | A stable exam and part `itemId`, an immutable `revisionId`, a `schemaVersion`, a canonical payload digest and an exact question revision or content digest. Record legacy identifiers as aliases. Keep the criterion ID through reorder or equivalent wording edits. Allocate a new ID for a material change in assessed evidence or credit, with replacement or split links. Every edited payload has a traceable revision. |
| Mark budget | An item maximum, shared and route-specific criteria, explicit eligibility and allowed combinations, and a route selection and tie rule. Use a shared `creditId` for the same award across alternatives. Every declared complete route or allowed combination accounts for the item maximum with each credit slot counted once. |
| Criterion | A stable `criterionId`, mark amount, credit slot, kind, display order and teacher-readable award conditions. Specify the required observation, evidence location, acceptable representations, dependencies and uncertainty handling. Split independently awardable steps into separate criteria. |
| Executable or manual rule | A typed predicate and evaluator version, or explicit instructions for teacher assessment. Specify the mathematical relation, variables, domain, exactness and applicable form or units. For approximation, state precision or tolerance, comparison method and boundary. Declare whether displayed working, approved inference or final-response evidence qualifies. |
| Follow-through | Name the prerequisite, eligible prior observation and error class, admissible domain, substitution, downstream relation and any cap or repeat-penalty rule. Record independent evidence of the later step and reject cyclic dependencies. |
| Provenance | Bind each criterion and material policy to a source ID, publisher, version, applicability and page, section or item locator. Identify interpretation and unresolved provenance explicitly. Attach original fixtures, teacher decision records and usage and visibility flags. [Source and requirements register](source-requirements-register.md) · [Rights and release register](rights-register.md) |

## Awards and saved outcomes

1. Assess each criterion as earned, unmet, outside the selected route or pending review. Record the authorized evidence origin and locator, the reason, and the approved rule for any inferred step. A final answer earns only the credit permitted by its evidence rule.
2. Evaluate eligible routes independently. Apply the approved selection and tie rules and count shared credit once. Include evidence from distinct routes together only when the item explicitly permits the combination. Refer novel plausible methods, contradictions and other material uncertainty to teacher review.
3. Sum the awards in the selected ledger. Keep a finalized score pending while an applicable uncertainty could affect the result. Confirmed partial evidence can be shown separately. Validate allocations before selection so the score reconciles with the displayed ledger.
4. Save the question and rubric revisions, payload digest, evaluator and normalizer versions, selected route, per-criterion awards and release channel with new attempts. Preserve historical artifacts and mark unknown provenance explicitly. A correction or teacher override appends a decision with a reason. Restrict answers and evidence locators to authorized views.

### Original synthetic illustration

Solve `3(x + 2) = 18` for `x` in exact form. The draft fixture assigns one method slot and one final-response slot. Dividing both sides to obtain `x + 2 = 6` or expanding to obtain `3x + 6 = 18` supplies the method evidence. The designated final response `x = 4` earns the final-response credit independently. Follow-through is disabled for this fixture.

| Observed evidence | Expected fixture outcome |
| --- | --- |
| Either displayed method and the correct final response | 2/2 |
| Correct final response alone | 1/2 |
| One accepted method step and an incorrect final response | 1/2 |
| Both accepted method steps and the correct final response | 2/2, with one method award |
| Contradictory active working or a plausible method outside the rule set that could change the award | Pending review |

These are expected outcomes under the proposed fixture rules. Scorer execution and educational review are pending.

## Review and publication

| State | Decision recorded |
| --- | --- |
| Draft | Candidate revision for authoring and synthetic review. |
| In review | Frozen payload submitted for independent educational, QA and rights checks as applicable. Changes produce a new candidate revision. |
| Approved | Qualified VCE Mathematical Methods teacher decision applies to the exact digest. Track QA and rights decisions separately. |
| Published | An owner-authorized manifest binds a validated, approved and rights-cleared revision to a specific item, audience and effective date. |
| Retired | A release decision withdraws the selection for new attempts. Retain provenance for authorized review of saved attempts, subject to applicable rights and access limits. |

Track educational approval on the revision and publication on its channel selection, independently of question activation, dataset QA and authoring status. A future enabled pilot uses exact item lookup and routes a missing or mismatched manifest selection to review. G1 is an evidence gate. G2 governs implementation and G3 governs teacher-reviewed pilot acceptance.

## Read-only migration questions

- Which source keys and version pins join eligible question, QA, runtime and authoring records? Count missing, duplicate and conflicting joins in an authorized isolated dataset. Inventory legacy aliases and composite submissions.
- Which legacy criteria map, split, duplicate, represent distinct routes or remain unresolved? Check exact locators, extraction exceptions and all ten discrepancies with Assessment and a qualified teacher.
- Which versions and overrides are selected in an authorized synthetic environment? Check exact lookup, missing configuration, stale selection and manual behavior.
- Can the student submission, saved artifact and teacher view support a reconciled evidence ledger? Use original fixtures covering partial work, valid alternatives, follow-through, exactness, ambiguous responses and pending review.
- Which historic attempts can be rendered with verified provenance? Inventory artifact versions, mark denominators and proxy labels while preserving existing records.
- What may be served to each audience and withdrawn later? Verify rights, visibility, version pinning, protected answer fields and reversible manifest selection before a pilot proposal advances.

- **PASS** — The discovery proposal defines item and criterion identities, revision bindings, evidence rules, independent review and channel publication, with a read-only migration question list.
- **FAIL** — Existing source and runtime representations lack a common executable criterion definition. [Exam 1 rubric reconciliation](exam-1-rubric-reconciliation.md)
- **BLOCKED** — Runtime use requires source reconciliation, qualified teacher approval, rights clearance, QA evidence and the applicable Product Owner gates.
- **NOT RUN** — Implementation, bundle generation, application or endpoint checks, database inventory and educational review.
- **N/A** — Scoring changes, migration execution and deployment are outside T02 discovery.

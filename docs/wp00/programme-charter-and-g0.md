# Mathematical Methods programme charter and proposed scope

WP00 establishes the controlled baseline for VCEAITutor. The product objective is VCAA-aligned teacher-style marking for Mathematical Methods. Each supported item should assess the evidence in the student's working and final response using approved, versioned, question-specific criteria. It should award justified partial marks and recognise valid alternative methods. Reuse the existing application, deterministic validators and attempt records where the evidence supports them. The Product Owner owns scope, expenditure, release claims and programme gate decisions. Qualified VCE teachers own independent educational approval. QA owns independent technical verification.

## Proposed discovery and first-release scope

| Stage | Proposed scope | Evidence to advance |
| --- | --- | --- |
| G0 discovery | Inspect current interfaces and define original question and response fixtures, draft scoring and review contracts, and map student journeys. Compare designs for working capture, criterion evidence and review states. Use the existing application and isolated synthetic data. | The Product Owner records scope and authorises WP01–WP03. Each workstream returns traceable findings and open decisions for WP04. |
| G3 pilot | One complete web journey on original, typed, Exam 1-style Mathematical Methods items. Begin with one multi-mark part that separates working from the final answer and exercise full, partial, zero and pending outcomes. Demonstrate an independently accepted alternative method and a correct final without evidence for method credit. | Versioned teacher-approved criteria, original fixtures, independent marks and adjudication, replay on the exact candidate, and Product Owner acceptance. |
| First release | A bounded web learning experience for an explicit catalogue of approved original items. Propose numeric answers with item-specific exactness and rounding, symbolic expressions with a defined domain, and typed short or multi-step working in selected algebra, functions or calculus parts. Permit exact equation or solution-set responses, additional contexts such as probability, and multipart totals after their own acceptance cases pass. A Practice entry point depends on verified mode eligibility and inventory. | Published support by item and response type, accessible entry and feedback, score reconciliation across supported journeys, held-out teacher evidence and required release approvals. |

Defer Exam 2 Sections A and B, graph sketch marking, image and handwriting capture, open-ended proof, unrestricted mathematical forms, native-app expansion and full timed exam simulation from the first-release proposal. Consider graph interpretation, disjoint intervals, integration-constant families and other domain-sensitive forms only with explicit item contracts and evidence. Keep past examination content, source diagrams, third-party rubrics, external AI retrieval or training on restricted material, and real student data outside WP00 and discovery fixtures. The Exam 2 candidate remains behind its release gate. Official endorsement and teacher-equivalent accuracy require separate substantiation and Product Owner approval.

## Marking and student experience acceptance

- Capture typed working and the final response as distinct evidence. Associate each awarded criterion with the item and rubric version and the evidence that earned it. Teachers decide accepted alternatives, dependencies, allowed follow-through, missing evidence and contradictory or withdrawn responses. Alternative routes can satisfy the same criterion once. Where follow-through is allowed, record the earlier value used and the downstream criterion it supports.
- Prefer deterministic checks for approved response types and enforce integer criterion, part and total limits. Reconcile criterion awards with persisted and displayed marks after caps, retry and reload. Route unsupported or ambiguous evidence to a review state. Pending work stays outside incorrect counts and graded denominators. An explicitly graded zero contributes to the graded denominator and incorrect count.
- Use the existing journey from eligible item to prompt, entry, submission and saved review. Use readable maths and visible, programmatically labelled controls. Align preview, submission and scoring for every supported representation. Verify light and dark contrast, errors and focus, keyboard and screen-reader use, narrow viewport layout and recovery. Show which criteria earned marks, which were missed and which are pending.
- QA should exercise the real API and disposable data store for the supported journey with synthetic accounts. Verify saved results, retries, empty versus unavailable reviews, account isolation, mode eligibility and accessible result states. Demonstrate regression coverage on the exact candidate.
- Use original questions and curated responses. Obtain independent rubric review and blinded marks from two qualified VCE Mathematical Methods teachers, with an agreed qualified adjudication process. Keep held-out question families with QA. Set agreement, uncertainty and feedback thresholds with teachers and the Product Owner before qualification. Require reconciled marks and an evidence trail for every award.

## Requirements and evidence

Requirement IDs follow the WP00 assessment traceability index. Applicability reflects the proposed scope.

| Requirements | Discovery and later qualification |
| --- | --- |
| REQ04–REQ10, REQ18–REQ19 | Item-specific final and method evidence, partial credit, alternatives, dependencies, show-that and probability. Establish the typed pilot envelope. Qualify show-that and probability before extending supported scope. |
| REQ11, REQ21–REQ22, REQ27–REQ28 | Ledger, review and feedback. Define sequential evidence, deterministic bounds and unsupported or ambiguous response handling. Require independent persistence and review verification. Provider-backed behaviour needs separate approval and verification if proposed. |
| REQ12–REQ17, REQ20, REQ24 | Numeric precision, notation, solution sets, visual responses, boundaries and equivalence. Verify the selected typed responses across input, storage and marking. Qualify visual capture and interpretation separately. |
| REQ01–REQ03, REQ23 | Mode, technology rules and exam coverage. Apply the relevant technology-free constraints to Exam 1-style pilot items. Qualify timed simulation and Exam 2 independently before claiming support. |
| REQ25–REQ26 | Content rights, public claims and independent teacher benchmark. Record permission by use and version, teacher decisions and held-out results. |

T01 establishes the [operating policy](programme-operating-policy.md) and [role register](agent-configuration-register.md). T02 records the [controlled baseline](controlled-baseline.md). T03 provides the independent QA baseline, archive index and requirements traceability. T04 is this charter and decision summary. The documentation base is [frontend main at c3707f31](https://github.com/K2AITutor/frontend/commit/c3707f31bc96e1d4adcff13148a8ceb1010fbda2). QA separately assessed the [Exam 1 review candidate at e9f32f34](https://github.com/K2AITutor/frontend/commit/e9f32f34533108c2cc94124fb97325f2dce926f8).

QA reproduced a saved-results display discrepancy on main and verified the review candidate against the same synthetic API fixture. Pending work counted as incorrect on both revisions. Independent backend probes also reproduced final-only method credit and disagreement between a capped part score and its criterion awards. These findings define pilot regressions. Qualification also requires persistence, accessibility, teacher evidence and supported mode checks.

## Risk register

| ID | Risk and effect | Owner | Treatment and gate evidence |
| --- | --- | --- | --- |
| R1 | Method credit can be inferred from a final answer, and valid alternatives can be missed. | Assessment and independent teachers | Version working evidence, dependencies and alternative routes by item. Prove final-only, incomplete, valid alternative and near-miss cases at G3. |
| R2 | A capped mark can disagree with criteria. Pending work can distort a learner's result and weak topics. | Developer and QA | Reconcile criterion, part, total and review values. Verify pending versus zero, actual persistence and retry through the G3 journey. |
| R3 | Unreadable prompts, inaccessible controls, preview or grading mismatches, and mixed mode inventory can invalidate the student journey. | UI/UX, Developer and QA | Define the input and state contract. Verify accessibility, notation, responsive entry and content eligibility before acceptance. |
| R4 | Insufficient independent review may produce unreliable awards or unsupported public claims. | Product Owner, teachers and QA | Confirm reviewer availability and adjudication. Hold release claims until held-out agreement and uncertainty support the intended wording. |
| R5 | Rights and Exam 2 activation are unresolved. | Product Owner | Use original materials and track rights by publication, retrieval and training use. Preserve gated and flagged content until separately approved. |
| R6 | Unverified automation could deploy the documentation branch or PR. | Lead and Product Owner | Verify effective no-deployment controls for both events before publication. Use one isolated, serial documentation review branch and leave merge with the Product Owner. |
| R7 | Specialist availability, unverified deployment parity and unqualified live integrations limit coverage. | Lead, QA and Product Owner | Confirm workstream owners. Verify disposable environments and deployment provenance before any release decision. |

## Dependencies and G0 decision

T01 controls and source locations enabled T02 inventory and independent T03 QA. T04 consolidates their evidence. After recorded G0 approval and assignment, run WP01–WP03 in parallel on draft interfaces. Assessment should produce source-mapped criteria and pilot items. UI/UX should specify the supported student journey and review states. Engineering and QA should establish the interface and verification plan. WP04 consolidates these into an architecture and implementation baseline for G2. G2 controls implementation and production work in WP05–WP08. WP05–WP07 converge on the teacher-reviewed G3 pilot. WP08–WP09 contribute broader qualification. WP10 commercial readiness and student beta, and WP11 production release and launch, follow their applicable approval gates.

The baseline supports a bounded discovery proposal. The Product Owner should confirm the discovery envelope, owners, rights boundary and independent teacher review path before recording G0. Carry the reproduced defects and evidence gaps into discovery. First-release scope remains proposed. WP00 publication, a GitHub merge, G0, G2, teacher approval and G3 each require their own recorded evidence or decision.

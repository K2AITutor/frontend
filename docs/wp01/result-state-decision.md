# WP01 scored-referral result-state decision v1.0

**Status** · Lead accepted for WP01 documentation and synthetic fixtures. This addendum specifies how the criterion contract records awards, referrals and adjudication for the candidate pack. Qualified VCE Mathematical Methods teacher acceptance remains pending for I01, I02, I03a, I03b, I04a and I04b. Product behavior and typed evidence capture remain unverified.

## Result record

Record the item and response identifiers, available marks, question and rubric revision pins, evaluator and normalizer versions when applicable, evidence references and the result revision. Track attempt disposition, route state, criterion decisions, finalized score and referrals independently. Evidence references identify the immutable response and the relevant working, active final, prior part or authorized review observation. The labels here define documentation semantics.

| Dimension | Decision |
| --- | --- |
| `attemptDisposition` | `attempted`, `wholly_withdrawn`, `not_attempted` or `undetermined`. Determine genuine attempt and withdrawal from the part's evidence. |
| `awardState` and `finalizedScore` | `finalized` has a whole-mark score from 0 through available marks, equal to the earned eligible ledger. `pending_review` has a null score and an explicit reason and evidence references. `not_applicable` has a null score and applies to `not_attempted`. |
| Route state | `selected` carries one declared working route ID. `common_only` means only the common criteria are evaluated. `unresolved` reserves route-dependent credit for review. `none` applies to an unattempted part. The last three states carry a null working route ID. |
| Criterion ledger | One row per evaluated immutable `criterionId`, bound to its declared `creditId`, outcome, reason and evidence where available. Selected-route and common criteria can carry `earned`, `not_earned` or `pending_review`. Explicitly excluded routes can be shown as `not_applicable`. Count each earned credit slot once within the part. |
| `pendingCredits` | With an unresolved route, store one reservation per impacted route-dependent `creditId`, each with status `pending_review`, reason and evidence references. Derive the associated existing criterion definitions from the pinned rubric. Unresolved route membership remains undecided. Credit reservations carry no criterion ID and contribute no marks. Clear or replace them with actual criterion decisions upon adjudication. |
| Confirmed marks | Sum earned slots in the applicable ledger for the current revision. Display this figure as confirmed evidence while the result is pending. The finalized score stays null. Consumers must preserve that distinction and treat any aggregate containing unresolved scoring as incomplete. |

R15 has no selected working route. Its ledger contains one earned row for `I01.common.F1` at `F1`, with the exact active terminal `23/3` as evidence. Its `M1` and `A2` reservations cite the split Simpson working and `uncovered_method`. The rubric's `I01.split.oriented.M1` and `I01.signed.M1` both map to `M1`. `I01.split.evaluated.A2` and `I01.signed.A2` both map to `A2`. These definitions provide lookup and carry no R15 criterion decisions. The candidate table's P/P/E is the slot-level presentation. The recorded outcome is pending, one confirmed mark and a null finalized score.

I04-R10(b) selects `bin`. The ledger records `I04b.bin.M1` earned from the visible model, `I04b.bin.parameter.A2` pending over the ambiguous carried parameter and `I04b.common.precision.F1` pending over the dependent rounded final. The selected route yields real criterion IDs for these pending rows and the reservation list is empty. The result again has one confirmed mark and a null finalized score. Alternative-route criteria provide no extra credit. When the attempt or route is undecidable and no particular slot can yet be identified, record the material reason and evidence at result level and keep the finalized score null.

## Referral and adjudication

1. A referral targets an immutable assessment revision and identifies its kind, reason, evidence and relevant ledger references, actor, opening time and its own open or resolved status. A resolution records its actor, time and reason. Opening or resolving a calibration referral leaves the referenced assessment, current score, route, ledger and disposition intact. The score can still be displayed alongside an open referral.
2. When an authorized reviewer determines that a scoring or award-rationale judgment is required, append a linked pending assessment revision for the same submitted response. Pin the applied rubric and question, link the previous assessment and referral or review reason, and record actor, time and affected evidence. Move the current assessment reference together with the new revision. Carry forward only explicitly reaffirmed unaffected awards. Mark unsettled applicable criteria or reserved slots pending, and clear the current finalized score. The previous finalized score remains available in authorized audit history.
3. Record adjudication as a further linked decision against the exact pending revision. Capture reviewer, rationale, evidence, selected route or common-only state, resolved criterion outcomes and effective rubric pin. Finalize only when every applicable decision is resolved and the ledger and budget reconcile. Reaffirming the old score also requires an adjudicated ledger. A valid uncovered method may require a newly reviewed rubric revision before it can earn route credit. Preserve prior records and record any rubric pin change explicitly.
4. Apply current-revision checks and identify each decision uniquely so a retry preserves its outcome and a concurrent decision cannot overwrite a newer one. If the evidence still leaves a material question, the current revision remains pending.

## Attempt fixtures and acceptance examples

| Control | Expected result |
| --- | --- |
| I01-R17 with the calibration referral absent, open or resolved | Same immutable split ledger, E/E/N, and finalized 2/3 throughout. The referral history is separate. |
| I01-R17 referred for possible scoring or rationale change | Opening the referral preserves 2/3. An authorized decision to revisit an award creates a linked current pending revision with a null score. The earlier 2/3 remains in audit history. A later authorized adjudication can reaffirm 2/3 by resolving all slots on the supported split ledger. These are synthetic transition expectations. |
| I01-R15, uncovered exact quadrature | Unresolved route and two reserved slots, one earned common criterion, null finalized score. Never assign this work to a named antiderivative route merely to store it. |
| I04-R10(b), selected route with an unresolved carry | Three canonical criterion rows for the selected bin route and the common final, two of them pending, empty reservation list and null finalized score. |
| I01-R08, clear wrong genuine attempt | Attempted, common-only X/X/N projection, finalized 0/3. |
| I01-R12, clearly and wholly withdrawn genuine attempt | Wholly withdrawn, common-only X/X/N projection, finalized 0/3. Keep an authorized evidence reference to the withdrawal. |
| I01-R13 and I04-R08(a), blank | Not attempted, no route, not applicable, null score. Clearly irrelevant text with no genuine attempt has the same disposition. |
| I01-R11, clear partial withdrawal | Attempted. Evaluate the active correction and preserve the withdrawn spans for authorized audit. A materially ambiguous withdrawal or uncertain genuine attempt leaves the result pending with an undetermined disposition. |

This discovery decision follows REQ21 and REQ27 for referral, blank and withdrawn examples. Typed withdrawal markers in the synthetic fixtures are annotations for review. Qualified teachers still decide item-specific thresholds, mark allocations, supported methods and withdrawal conventions. [Source and requirement register](source-requirements-register.md)

## Evidence and limits

Independent QA resolved the first four retest findings at documentation level and checked the scored-referral control. The Lead reproduced the 98 assertions and the script and output digests against the pinned candidate v0.3, original solutions v0.1 and accepted T02 contract. The decision above resolves the remaining result-state finding for the documentation draft. Qualified teacher acceptance for all six parts, product implementation and verification remain pending. Product Owner gates govern any future implementation and release. [Criterion contract](criterion-contract.md) · [Candidate rubrics](original-candidate-rubrics.md) · [Worked solutions](original-worked-solutions.md) · [Rights register](rights-register.md)

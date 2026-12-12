# Original Mathematical Methods candidate rubrics v0.3

**WP01 discovery · Documentation review draft · All six parts provisional**
**Author** VCE Assessment & Mathematics Engineer, 12 December 2026 Sydney. I01 is the first typed Exam 1-style candidate. I02 is the next option. I03 and I04 exercise proof, classification, precision and consequential error. The four prompts and worked solutions retain v0.1. I01 and I04b are revised at v0.3. I02, I03a, I03b and I04a retain their v0.2 item rules and allocations and share the v0.3 result-state proposal. The fixture table below gives the active revisions for the changed cases and the new QA controls. Read both documents together. [Original prompts, worked solutions and responses](original-worked-solutions.md)

## Sources and status

This redacted review copy preserves the v0.3 criteria and synthetic evidence. The worked solutions retain v0.1. The result-state addendum v1.0 governs interpretation of the ledger projections below. Qualified VCE Mathematical Methods teacher acceptance remains pending for I01, I02, I03a, I03b, I04a and I04b. [Criterion contract](criterion-contract.md) · [Result-state decision](result-state-decision.md) · [Worked solutions](original-worked-solutions.md) · [Source register](source-requirements-register.md) · [Rights register](rights-register.md)

The item IDs below are synthetic IDs. Append each row's suffix to the item ID for the stable criterion ID, for example `I01.split.oriented.M1`. Each row is worth one whole mark. Within an item the slots M1, M2, A1, A2 and F1 identify separate credit allocations as applicable. The common final row is used once and route rows with the same slot share the same mark. Every complete route plus its common rows sums to the stated maximum. Criterion rows appear in dependency and display order. A semantic change to the evidence requirement, assessed skill or credit purpose needs a new criterion ID with a replacement or split link. Any change requires a new rubric revision.

### Candidate rules and contract assumptions

| Assumption | Proposed interpretation and review impact |
| --- | --- |
| A1. Encoding and evidence | The Markdown rows specify intended evidence and evaluation modes. For QA, bind an observation to the raw submitted working, final response or prior part using its fixture revision, line and quoted span. The decisive expressions are identified in the ledger rationale. Allow manual judgement of labelled or ambiguous evidence. The draft supplies no approved schema version, predicate vocabulary, normalizer or evaluator version. A future executable record needs those values plus the canonical digest, source commit and pinned question revision. Review any changed types or capabilities against all six parts. |
| A2. Routes and shared credit | Select the eligible route with the most supported marks plus the common criteria. In a tie between fully supported paths with the same slot outcomes and no unresolved evidence, use the listed route order and retain both paths in the rationale. If a material dispute could change a score or rationale, use pending review. Route eligibility requires the relevant method observation, even if a later check fails. A response with a final only can use a common final criterion with route-specific results inapplicable. Distinct eligible routes are scored independently and cannot be mixed without an explicit compatibility rule. Plausible uncovered methods go to review. Recheck I01, I02, I03a and I04b on changes to route selection or credit identity. |
| A3. Ledger and attempt state | E = earned, N = not earned, X = not applicable, P = pending review. A material uncertainty about the ledger or its rationale leaves the finalized score null. Attempt disposition and a recorded-score referral are recorded independently. Use the [result-state decision](result-state-decision.md) and the paired controls below. |
| A4. Final evidence and withdrawal | Use the explicit active final choice or, where there is one clear active terminal result, that result. A visible correction must identify the superseded statement to withdraw it. Ignore clearly withdrawn spans for credit and retain them for authorised review. Refer an unresolved active contradiction or ambiguous parse if material. A traced arithmetic, precision or copying slip with a clear terminal result is a wrong award condition. This keeps the reasoning ledger usable. The new withdrawal fixtures contain explicit typed labels for manual review. No app-level syntax or support is assumed. |
| A5. Exactness and precision | Compare exact values or sets in their stated domains and retain surface form. Bare decimal approximations cannot satisfy exactness. Allow exact terminating decimals where mathematically equivalent and the prompt leaves representation open. If stated precision requires three decimal places, check the visible decimal places and the correctly rounded value. Recheck I01-F1, I02-F1, I04a-F1 and I04b-F1 with Lead and QA if final extraction or form semantics change. |
| A6. Consequential error | Enabled only for I04b, from the exact response in I04a under the specified isolated-count rule. Each later award needs independent evidence. Keep the upstream error and the actual substituted value in the ledger. Recheck I04-R03–R06, R08–R10 and the two QA symmetry controls if dependencies, admissibility or final-state rules change. |
| A7. Review, feedback and publication | Use evidence-linked descriptions such as “the signed integral cancels area below the axis” or “the final line includes the excluded endpoint” when the decisive span is verified. Show pending as pending and keep confirmed observations separate from the final score. Restrict solution material and expected answers to authorised review. Evidence-span transport, final selection, withdrawals, precision retention and learner/teacher rendering require entry-point QA. All candidates remain DRAFT. The independent QA retest and Lead result-state review are complete at documentation level. Qualified teacher decisions remain pending. Product release requires separate Product Owner gates. |

## Batch 1 — I01, exact area, 3 marks

**Context.** Units 3–4 Calculus, Outcome 1. For `y = x^2 - 4` on `[0,3]`, the signed portions are `-16/3` and `7/3`. The total area is `23/3`. Use the original worked split and signed-total correction. Source REQ04–REQ11, REQ14, REQ21 and REQ27, including G25E1/G25E2 Working Out, Crossing Out and Consistency of Marking and G26E1 Q1(b) for an alternative-route example. [Source register](source-requirements-register.md)

| Criterion suffix | Slot and kind | Minimum evidence and dependency | Review mode |
| --- | --- | --- | --- |
| split.oriented.M1 | M1 method | Route `split` is eligible when working attempts two lobe contributions using an interval, sign, or boundary-to-term link. Earn for the break at 2 and a negative-side reversal and positive-side orientation. Either show the oriented differences or integrals explicitly, or use the break at 2 with `below then above` (or an equivalent ordered sign label) and an explicit sum of two nonnegative area terms in the same left-to-right order. An explicitly interval-labelled negative signed integral with its sign reversed and a positive signed integral also supplies the orientation. The root alone and an unlabelled two-term sum alone supply insufficient evidence. | Bind the break and orientation to the displayed intervals or the compact ordered sign labels and their sum. |
| split.evaluated.A2 | A2 accuracy | Requires split.oriented.M1 earned. Evaluate both oriented magnitudes 16/3 and 7/3 using displayed endpoint substitutions, a displayed table of primitive values connected to both terms, or other explicit antiderivative-based evaluation of the same piecewise integrals. A primitive followed only by asserted magnitudes leaves the evaluation unshown. The two lobe evaluations can be correct if the final sum is wrong. | Bind each magnitude to the demonstrated evaluation of its own lobe. |
| signed.M1 | M1 method | Route `signed` is eligible if work attempts a signed-total correction. Earn from the signed whole interval, identification of the negative contribution over `[0,2]`, and addition of twice its magnitude or its mathematical equivalent. A lone absolute value of the whole integral fails the method. | Check signed-total correction and the subinterval. |
| signed.A2 | A2 accuracy | Requires signed.M1 earned. Show a valid evaluation yielding signed total `-3` and signed negative contribution `-16/3`, or magnitudes identified with those quantities and correct orientation. | Check exact values used in the correction. |
| common.F1 | F1 final response | Independent. One clear exact value equal to 23/3 earns the slot. Accept rational equivalents and exact expressions with a unique value, including 46/6. Units are implicit as square units and may be omitted. An explicitly chosen rounded decimal fails the requested form. An unresolved contradictory computation can make this criterion pending. | Exact value and active final selection. |

Route order is `split`, then `signed`. An explicitly split absolute integral evaluated by antiderivatives fits `split`. A bare absolute integral supplies neither orientation nor evaluations. Exact piecewise Simpson quadrature is a valid mathematical solution for these quadratic lobes. Its sampled evaluations are outside the two named candidate routes, so an otherwise uncovered, plausible quadrature solution goes to review. Preserve its confirmed exact final and leave the route and finalized score unset. Consequential error is disabled. Ask the teacher to confirm the compact orientation inference, the visible evaluation threshold, the quadrature referral and the one-mark allowance for a correct final alone.

| Case | Route and ledger M1/A2/F1 | Proposed result and decisive evidence |
| --- | --- | --- |
| I01-R01 | split E/E/E | 3. The oriented primitive differences and correct magnitudes lead to 23/3. |
| I01-R02 | signed E/E/E | 3. Whole and negative-interval integrals support the correction and 46/6. |
| I01-R03 v0.1 | split E/N/N | 1. `x=2. Below then above` and the ordered positive sum establish orientation. The primitive and listed magnitudes leave both endpoint evaluations unshown. The selected sum 20/3 is wrong. |
| I01-R04 | common X/X/E | 1. The sole 23/3 supplies final-response evidence. |
| I01-R05 | common X/X/P | Pending. The absolute signed integral gives 3 while the active final says 23/3. |
| I01-R06 v0.1 | split E/N/N | 1. The compact sign labels and ordered sum establish orientation. Endpoint evaluations are unshown. The explicit final is 7.667. |
| I01-R07 | unset P/P/P | Pending. Symbols and numbers lack a unique relation or terminal expression. |
| I01-R08 | common X/X/N | 0. The rectangle model is clearly inapplicable and 6 is the final. |
| I01-R09 | split E/E/E | 3. The ordered F differences supply the allowed sign inference. |
| I01-R10 v0.2 | split E/E/E | 3. Line 1 explicitly evaluates both oriented differences. Line 2 evaluates the signed whole and negative part and applies the correction. Both routes independently earn all three marks. The tie selects split, with one award per slot. |
| I01-R11 | split E/E/E | 3. The only active area derivation is the corrected split. |
| I01-R12 | common X/X/N | 0, wholly withdrawn genuine attempt. The full submission is explicitly withdrawn. |
| I01-R13 | none X/X/X | Not attempted, finalized score null. The fixture is blank. |
| I01-R14 | split E/N/N | 1. A correct oriented split is followed by one wrong lobe and a wrong final. |
| I01-R15 v0.1 | unset P/P/E | Pending, confirmed evidence 1. The Simpson expression and exactness explanation identify a plausible uncovered method. The final span `23/3` meets F1. No route or finalized score is selected. |
| I01-R16 v0.1 | common X/X/N | 0. The root, primitive and unlabelled sum have no interval, orientation or sign link for a split route. The selected 20/3 is wrong. Contrast the paired sign evidence in R03. |
| I01-R17 v0.1 | split E/E/N | 2. Both oriented evaluations are correct and the terminal sum is 20/3. |

## Batch 2 — I02, complete trigonometric solution set, 3 marks

**Context.** Units 3–4 Functions, relations and graphs and Algebra, number and structure, Outcome 1. The original sine and cosine solutions give `{-π/8,5π/8}`. Source REQ08, REQ12, REQ15, REQ20 and REQ24, especially G25E1/R25E1 Q3(b) and T24E2 Section B Q5 for restricted sets and boundaries. [Source register](source-requirements-register.md)

| Criterion suffix | Slot and kind | Minimum evidence and dependency | Review mode |
| --- | --- | --- | --- |
| sine.M1 | M1 method | Route `sine` is eligible when the work develops sine candidate angles. Earn from both correct residue classes in the doubled angle or a correct pair of reference-angle candidates representing both classes. The working can use a labelled unit circle in text. Paired working and final values can establish the doubling relation where each pairing is uniquely evident to the displayed precision. | Check angle transform and candidate classes modulo 2π. |
| sine.A2 | A2 accuracy | Requires sine.M1 earned. Show the transformed half-open interval and restrict to both admissible angles, or show equivalent range reasoning that includes the left endpoint and excludes the right. An explicit correct transformed interval with its two candidates permits inference of the endpoint check. | Check the half-open domain and completeness evidence. |
| cosine.M1 | M1 method | Route `cosine` is eligible when a cosine transformation is attempted. Earn from the correct phase shift and both cosine classes, or an equivalent explicit correct pair of reference angles for the transformed domain. | Check the phase identity and candidate classes. |
| cosine.A2 | A2 accuracy | Requires cosine.M1 earned. Show the transformed half-open domain and its two admissible candidates, or equivalent range reasoning. The explicit domain and correct candidate pair permit inference of the endpoint check. | Check the shifted domain, completeness and inverse map. |
| common.F1 | F1 final response | Independent. Exact set `{-π/8,5π/8}` with both values and no extras. Accept either order, equivalent exact multiples of π and an unambiguous disjunction or list. Repeating the same solution is harmless if the underlying set is clear. Rounded angles fail exactness. | Compare set, preserve exact form and inspect final selection. |

Route order is `sine`, then `cosine`. Standard `+2kπ` family notation permits inference that k is an integer. A direct periodic argument in t can fit sine if the work explicitly identifies both families or their class representatives and restricts t. Consequential error is disabled for a wrong interval, phase or angle. Ask the teacher to confirm the candidate-class credit when one or both endpoints are mishandled, and the allowed doubling inference.

| Case | Route and ledger M1/A2/F1 | Proposed result and decisive evidence |
| --- | --- | --- |
| I02-R01 | sine E/E/E | 3. Correct families, doubled interval and exact set. |
| I02-R02 | cosine E/E/E | 3. Correct identity, transformed interval and reordered exact set. |
| I02-R03 | sine E/N/N | 1. Both classes are evidenced by the angle list and paired values. The right endpoint is included. |
| I02-R04 | sine E/N/N | 1. Two reference angles and the unique surviving angle-to-t mapping evidence the method. The included left endpoint is missed. |
| I02-R05 | sine E/N/N | 1. The exact angles and paired rounded t values evidence doubling and both classes. No transformed interval or equivalent boundary check is shown. The final values are approximate. |
| I02-R06 | sine E/E/N | 2. The working explicitly restricts to both correct doubled angles. The chosen terminal set omits one value. |

## Batch 2 — I03a, show a derivative identity, 2 marks

**Context.** Units 3–4 Calculus, Outcome 1. Termwise differentiation gives `3x^3-9x-6`; division after taking out 3 yields `(x-2)(x+1)^2`. Expansion can establish the same polynomial identity. Source REQ05–REQ08, REQ14 and REQ18, especially G25E1/R25E1 Q4(a) and R25E2 Q4(f)(i) for observable show-that reasoning. [Source register](source-requirements-register.md)

| Criterion suffix | Slot and kind | Minimum evidence and dependency | Review mode |
| --- | --- | --- | --- |
| common.M1 | M1 method | Show the independently derived `3x^3-9x-6` as the derivative of the original function. An equation explicitly labelling this derivative or termwise working is enough. | Check originating expression, derivative and notation. |
| factor.A2 | A2 reasoning | Route `factor` attempts factorisation. Requires common.M1 earned. Show a valid intermediate factor or exact quotient and connect it to the supplied form. | Check factorisation chain. |
| expand.A2 | A2 reasoning | Route `expand` attempts expansion of the supplied form. Requires common.M1 earned. Expand to the independently derived expression and show their equality. A list of roots is insufficient to establish polynomial identity. | Check expansion and relation to the independently derived polynomial. |

Route order is `factor`, then `expand`. No answer-only credit for reproducing the supplied conclusion. No consequential error. Ask the teacher to confirm how much factoring evidence is sufficient for the second credit.

| Case | Route and ledger M1/A2 | Proposed result and decisive evidence |
| --- | --- | --- |
| I03a-R01 | expand E/E | 2. Independently derived cubic and its explicit equality to the expanded target. |
| I03a-R02 | common N/X | 0. Related genuine attempt repeats the target alone. |
| I03a-R03 | common N/X | 0. Checks zeros of the target. The identity remains unproved. |
| I03a-R04 | common E/X | 1. Correct independent derivative and no factorisation or verified expansion. |
| I03a-R05 | factor E/E | 2. Correct independent derivative and exact quadratic quotient linked to the target. |

## Batch 2 — I03b, classify stationary points, 3 marks

**Context.** Same Calculus curriculum and source context as I03a. The derivative supplied in the question may be used directly, independently of any marked or attempted result in I03a. Its zeros are `-1,2`. The first derivative switches from negative to positive at 2. Since `h''(x)=9(x^2-1)` changes from positive to negative at −1, the stationary point at −1 is an inflection. No consequential error from I03a. [Original worked solution](original-worked-solutions.md)

| Criterion suffix | Slot and kind | Minimum evidence and dependency | Review mode |
| --- | --- | --- | --- |
| common.M1 | M1 method | Identify both and only `-1,2` as solutions of `h'(x)=0`, or explicitly give them as stationary values from the supplied factorisation. The latter permits inference of the factor-zero step. | Check stationary roots against the supplied derivative. |
| common.A1 | A1 reasoning | Classify −1 as a stationary point of inflection and show a concavity change, using signs of h'' or equivalent valid local reasoning. Requires common.M1 earned or separate displayed evidence of stationarity at −1. A zero of h'' alone is insufficient. A same-sign pattern in h' alone gives evidence against an extremum and leaves the concavity change unproved. | Inspect exact local stationarity and concavity evidence. |
| common.A2 | A2 reasoning | Classify 2 as a local minimum and justify with h' switching from negative to positive or with `h''(2)=27>0`. Requires common.M1 earned or separate displayed evidence that `h'(2)=0`. | Inspect exact local stationarity and classification test. |

A sorted pair of stationary values followed by three derivative signs in order can establish the relevant intervals when the correspondence is clear. Labels must state the classification or make it unambiguous. Contradictory labels require review when the selected classification is unclear. Teacher decision required on the two local stationarity prerequisites and whether any compact local argument establishes inflection.

| Case | Ledger M1/A1/A2 | Proposed result and decisive evidence |
| --- | --- | --- |
| I03b-R01 | E/E/E | 3. Both stationary locations, concavity change at −1 and h' sign change at 2. I03a may be blank. |
| I03b-R02 | N/N/N | 0 under the proposed prerequisites. No stationarity evidence is displayed. The h''=0 argument fails; the positive second derivative at 2 needs independent evidence of stationarity there. |
| I03b-R03 | E/N/E | 2. Both roots are explicit. Zero second derivative at −1 is inconclusive and the positive second derivative justifies the minimum at 2. |
| I03b-R04 | N/N/E | 1. Local stationarity and h' sign change at 2 suffice. The set of stationary values is incomplete. |

## Batch 2 — I04a and I04b, probability, 2 + 3 marks

**Context.** Units 3–4 Data analysis, probability and statistics, Outcome 1. The exact single-trial p is `3/8`. The binomial event is `6p^2(1-p)^2=675/2048≈0.330` to three decimal places. Source REQ07–REQ09, REQ12–REQ13, REQ19 and REQ24, especially G25E2 Consequential Errors, P25E2 Q4(f–g), R25E2 Q3(a)(ii), Q3(b)(ii) and Q4(g)(ii). These support reviewing distinct model, form and error issues. The specific precision and follow-through rules below are original proposals. [Source register](source-requirements-register.md)

| Item and suffix | Slot and kind | Minimum evidence and dependency | Review mode |
| --- | --- | --- | --- |
| I04a common.M1 | M1 method | Establish favourable teal count over eight equally likely outcomes. Permit inference from a literal contextual integer ratio `n/8`, where n is 0 through 8. An isolated miscount can meet the method condition. | Check denominator, plausible count and interpretation. |
| I04a common.F1 | F1 final response | Independent. Exact 3/8, including equivalent fraction or exact terminating decimal 0.375. A percent is acceptable only if it denotes the exact probability. | Check exact value and unambiguous presentation. |
| I04b bin.M1 | M1 method | Route `bin` is eligible when a binomial event is attempted. Earn from an identifiable four-trial, exactly-two-success model and a valid probability parameter with its complement, evidenced by a distribution and event statement or a recognisable binomial term. A wrong coefficient or premature rounding can leave this method credit intact. | Check event, trial count, exponents and probability domain. |
| I04b bin.parameter.A2 | A2 accuracy | Requires bin.M1 earned. Show C(4,2) with the exact event expression and the true p in the teal role, or the correctly applied evidenced carried p. Identify the parameter from the model statement or factor-to-outcome mapping. With no contrary active cue, this candidate treats the first squared probability in the standard binomial form `C(4,2)p^2(1-p)^2` as teal p. The explicit model parameter or colour labels take precedence. Refer a material conflict between active cues for the parameter role. Numerical equivalence under swapping the factors supplies no parameter provenance. | Check exact relation, factor roles and any prior-part evidence. |
| I04b orders.M1 | M1 method | Route `orders` is eligible when the work constructs ordered outcomes. Earn from an identified arrangement with two teal and two grey draws and the corresponding product with admissible probabilities. | Check one identified order and independent trial factors. |
| I04b orders.parameter.A2 | A2 accuracy | Requires orders.M1 earned. Show six correct disjoint arrangements or a valid count applied to an exact product using the true or eligible carried teal p. In an ordered-outcome derivation use its mapping of factors to colours. Listing and summing all disjoint orders also suffices. | Check the count, the exact event expression and any prior-part evidence. |
| I04b common.precision.F1 | F1 final response | Award once. First check the independent true final `0.330`. If it qualifies, record the selected span with origin `final_response` and award basis `true_result` even when the carried path also produces it. Otherwise award carried F1 only when the selected route's A2 is earned via that carry and the selected final matches its correctly rounded value. Require fixed-point decimal form with three visible digits after the point, including trailing zeros. A leading zero, a plus sign and a ‘3 d.p.’ label are optional. Round the exact nonnegative value half up at a tie. | Check the active final span, decimal form and whichever single award rule supplies the credit. |

Route order for I04b is `bin`, then `orders`. An identifiable combinatorial factor with the two squared trial factors is binomial evidence even without a distribution name. A product with only one described arrangement counts as ordered-outcome working.

**Proposed consequential error for I04b.** Require one active literal `n/8` in I04a, assigned to p explicitly or given as the sole selected answer to the part asking for p. The numerator is an integer from 0 to 8 other than 3. A reduced fraction alone supplies a value without the required wrong-count evidence. I04b must visibly use the same exact teal p and its complement. Keep the upstream error visible and cite the active prior text, numerator, exact p, complement and the downstream model span. Use the actual teal parameter for A2. When that parameter is a valid carry and the relation is correct, label A2 as follow-through even if symmetry gives the true numerical result. When F1 independently matches the true final at the requested precision, cite only the active final for that ordinary F1 award. The carry remains visible on A2. Use award basis `follow_through` on an earned carried criterion and link to the prior-part span and downstream work. A carried F1 also references the selected A2 and the final response span. Up to two I04b marks can come from follow-through. M1 credits the valid model independently.

If the required count evidence is clearly absent, withdrawn, or out of range, the carry is ineligible. Mark the active model and final independently. A clearly out-of-range model parameter fails M1. If active prior or downstream evidence leaves the applied parameter or count ambiguous and deciding it could change A2, F1 or their provenance, mark the affected applicable criterion pending. Preserve an independently demonstrated M1 or true F1. A second independent counting error loses A2 and any F1 that depends on that carry. Premature rounding of true p supplies no eligible carry. No carry crosses fixture or attempt boundaries.

| Case | I04a M1/F1 | I04b route and ledger M1/A2/F1 | Proposed result and decisive evidence |
| --- | --- | --- | --- |
| I04-R01 | E/E | bin E/E/E | 2 and 3. Counts, exact event expression and 0.330. |
| I04-R02 | E/E | orders E/E/N | 2 and 2. Exact 0.375 is admissible in (a). Six arrangements and correct fraction in (b), where the requested rounded final is missing. |
| I04-R03 v0.2 | E/N | bin E/E/E | 1 and 3. Part (a) now visibly assigns p to 2/8 = 1/4. A2 cites that ratio and the exact supported event expression 27/128. F1 cites the selected A2 carry and the rounded 0.211. |
| I04-R04 v0.1 | E/N | bin E/N/N | 1 and 1. The sole part (a) answer `2/8=1/4` identifies the same carry. Five instead of six is a second error and 0.176 fails the dependent F1. |
| I04-R05 | N/N | bin N/N/N | 0 and 0. Both 5/4 and its negative complement invalidate the model parameter. |
| I04-R06 | E/E | bin E/N/N | 2 and 1. The model form is valid, but 0.38 is premature rounding and gives an incorrect event result. |
| I04-R07 | E/E | bin E/E/N | 2 and 2. Exact event expression earns A2. Two displayed places at 0.33 fail F1. |
| I04-R08 | X/X | common X/X/E | Not attempted in (a) and 1 in (b). The bare 0.330 supplies true final-response evidence. |
| QA-I04-SYM v0.1 | E/N | bin E/E/E | 1 and 3. A2 records follow-through from p=5/8 and the visible ordered factors using prior p. F1 is ordinary true final credit from `0.330` and is counted once. |
| QA-I04-SYM-FINAL v0.1 | E/N | common X/X/E | 1 and 1. The same prior 5/8 and the final alone earn ordinary F1. Part (b) provides no carry award or selected working route. |
| I04-R09 v0.1 | E/N | bin E/N/N | 1 and 1. The same verbal count and reduced p from old R03 meet I04a method and lack the literal numerator-over-eight evidence for carry. The identifiable binomial form earns M1. |
| I04-R10 v0.1 | E/P | bin E/P/P | Both parts pending. Part (a) visibly models teal over eight and gives incompatible active choices for p. Part (b) evidences the model and uses 1/4. Eligibility to carry that p and award 0.211 remains unresolved. |

Ask the teacher to confirm a contextual literal count ratio as method evidence, the limit on follow-through, the supported error class, treatment of p=0 or 1, strict written precision, and the separation of model form and erroneous rounding. Ask QA to replay tie-boundary precision cases and preserve the final numeral through parsers.

## QA retest cases and result-state proposal

### V47-05 outcome records

The table gives the fixture projections. The [result-state decision v1.0](result-state-decision.md) specifies the canonical distinction between criterion rows and pending credit reservations, as well as referral and adjudication transitions. The REQ27 source locators are in the [source register](source-requirements-register.md).

| Case and scope | Attempt disposition | Award state and finalized score | Selected route and ledger | Referral |
| --- | --- | --- | --- | --- |
| I01-R17 v0.1 control | `attempted` | `finalized`, 2 | `split`, E/E/N | None |
| I01-R17-REF v0.1, same R17 text plus an independent QA referral for calibration | `attempted` | `finalized`, 2 | `split`, E/E/N | Open, `qa_calibration`, refs to the finalized ledger and R17 spans |
| I01-R15 v0.1, correct final and uncovered method | `attempted` | `pending_review`, null | Unset, P/P/E | Pending reason `uncovered_method`. Confirmed evidence is 1. |
| I01-R08 v0.1, clear wrong genuine attempt | `attempted` | `finalized`, 0 | Common only, X/X/N | None |
| I01-R12 v0.1, explicitly and wholly withdrawn genuine attempt | `wholly_withdrawn` | `finalized`, 0 | Common only, X/X/N | None. Keep an authorized reference to the withdrawn text. |
| I01-R13 v0.1 and I04-R08(a), blank | `not_attempted` | `not_applicable`, null | Unset, X/X/X | None |

### Active submitted text and fixture revisions

The line-break glyph `↵` represents a typed line break. A square-bracket withdrawal marker is a manual fixture annotation. I01-R10 shows both complete routes. The original design and v0.2 candidate remain available for historical replay. Use the text below for revised fixture IDs and the pinned earlier text for inherited fixtures.

| Case | Retest text or linkage |
| --- | --- |
| I01-R03 and R06 v0.1 | Use pinned design-pack text. For M1 bind `x=2`, `below then above` and the ordered two-term area sum. The separate primitive line supplies no endpoint evaluations. |
| I01-R10 v0.2 | Use the full two-route response below. Inspect the split evaluation on line 1 and the negative-interval and whole-interval evaluations on line 2. |
| I01-R15 v0.1 | Use the Simpson response below. Cite its quadrature line for the pending reason and its exact terminal expression for confirmed F1. |
| I01-R16 v0.1 | `x=2. F=x^3/3-4x. ↵ A=16/3+7/3=20/3.` |
| I01-R17 v0.1 | `F=x^3/3-4x. A=(F(0)-F(2))+(F(3)-F(2))=16/3+7/3=20/3.` |
| I01-R17-REF v0.1 | Same R17 v0.1 submission and ledger. Attach an independent `qa_calibration` referral addressed to a reviewer, external to the submitted text. |
| I04-R03 v0.2 | `a: counted 2 teal out of 8, p=2/8=1/4. ↵ b: X~Bin(4,1/4). P(X=2)=6(1/4)^2(3/4)^2=27/128≈0.211.` |
| I04-R04 v0.1 | Use pinned design-pack text. This second-error control retains its original text and ledgers. |
| QA-I04-SYM v0.1 | `a: p=5/8, five teal out of eight. ↵ b: P(X=2)=6(5/8)^2(3/8)^2=675/2048≈0.330.` |
| QA-I04-SYM-FINAL v0.1 | `a: p=5/8, five teal out of eight. ↵ b: 0.330`. |
| I04-R09 v0.1 | Exact submitted text of old I04-R03 v0.1, relabelled as the missing-literal-ratio control. |
| I04-R10 v0.1 | `a: p=2/8=1/4 or p=3/8. Both are my answers. ↵ b: X~Bin(4,1/4). P(X=2)=6(1/4)^2(3/4)^2=27/128≈0.211.` |

The two QA-I04 fixtures preserve the QA-authored responses from V47-04. Assessment authored the remaining additions and edits on 12 December 2026, Sydney.

### Supplementary typed fixtures

The following fixtures retain v0.1 except for I01-R10 v0.2.

| Case | Original submitted text |
| --- | --- |
| I01-R09 | `F=x^3/3-4x. A=(F(0)-F(2))+(F(3)-F(2))=16/3+7/3=23/3.` |
| I01-R10 v0.2 | `F=x^3/3-4x. Split at x=2. A=(F(0)-F(2))+(F(3)-F(2))=16/3+7/3. ↵ Check: ∫[0,3] y dx=F(3)-F(0)=-3. On [0,2] the curve is below the axis, ∫[0,2] y dx=F(2)-F(0)=-16/3. A=-3+2(16/3). ↵ Final: 23/3.` |
| I01-R11 | `[Withdraw this line: A=abs(-3)=3.] ↵ x=2, below then above. F=x^3/3-4x. A=(F(0)-F(2))+(F(3)-F(2))=16/3+7/3=23/3.` |
| I01-R12 | `[Withdraw all my working and answer: x=2; below then above. F=x^3/3-4x. A=16/3+7/3=23/3.]` |
| I01-R13 | Empty submitted text. |
| I01-R14 | `x=2. Below then above. F=x^3/3-4x. A=(F(0)-F(2))+(F(3)-F(2))=16/3+6/3=22/3.` |
| I01-R15 | `At 2 the sign changes. Apply Simpson's rule to each positive lobe: exact since both integrands are quadratic. ↵ (4+4*3+0)/3+(0+4*(9/4)+5)/6=23/3.` |
| I02-R06 | `u=2t, -pi/4 <= u < 7pi/4. u=5pi/4+2kpi or 7pi/4+2kpi. Hence u=-pi/4 or 5pi/4 on this interval. ↵ Final: t={5pi/8}.` |
| I03a-R04 | `Power rule gives h'(x)=(3/4)*4x^3-(9/2)*2x-6=3x^3-9x-6.` |
| I03a-R05 | `h'=3(x^3-3x-2). x=2 is a root of the cubic. Dividing by x-2 gives x^2+2x+1=(x+1)^2, so h'=3(x-2)(x+1)^2.` |
| I03b-R03 | `h'=0 for x=-1 and 2. h''(-1)=0 so x=-1 is a stationary inflection. h''(2)=27>0 so x=2 is a local minimum.` |
| I03b-R04 | `h'(2)=0. For x just below and above 2, (x+1)^2 is positive and x-2 goes from negative to positive. So x=2 is a local minimum.` |
| I04-R08 | `b: 0.330` with part (a) blank. |

## Independent review and revision record

| Retest finding | Criteria and evidence change |
| --- | --- |
| V47-01 | I04-R03 v0.2 supplies the literal ratio and preserves its proposed carried ledger. I04-R09 retains the prior text as a negative control. I04-R04 still isolates the independent counting error. I04-R10 tests ambiguous prior evidence. |
| V47-02–03 | `I01.split.oriented.M1` replaces `I01.split.M1` and `I01.split.evaluated.A2` replaces `I01.split.A2`. I01-R03/R06 now earn orientation only. Retest the full two-route R10 v0.2, the unlabelled R16 and the exact quadrature R15. |
| V47-04 | I04b `bin.parameter.A2` and `orders.parameter.A2` replace the previous route A2 IDs. I04b `common.precision.F1` replaces `common.F1`. QA-I04-SYM and its final-only pair specify each awarded span and the single F1 rule. |
| V47-05 | The result proposal adds I01-R17-REF, paired with finalized R17 and pending R15. Clear wrong, wholly withdrawn and blank controls retain distinct dispositions. The versioned result-state decision records the Lead disposition. |

1. QA checks mathematical solutions, criterion testability, every slot and cap, positive and near-miss cases, equivalent routes, the second independent error in I04-R04, and each pending or attempt disposition. Record the independent judgement and actual runtime or UI evidence separately if that work is later authorised.
2. Ask each qualified VCE Mathematical Methods teacher to solve and mark the items and fixtures independently before comparing their responses with the draft ledgers. Collect qualification, date, item, prompt and rubric revision, case and evidence span, per-criterion judgement and reason, and proposed total or unresolved state. Record agreement, adjudication and remaining differences for each of the six parts. Current decision and reviewer fields are pending for all parts.
3. When the Lead or QA revises a contract assumption, compare the exact new source revision against the pin and use A1–A7 to locate affected rows. Record before/after criteria, fixture results, version and review impact. Reissue affected rubric revisions with updated source pins and get fresh QA and qualified teacher review for changed material. Leave the older revisions available for audit.
4. The Lead receives the draft for review and the eventual documentation handoff. The Product Owner retains gate and release decisions.

### Verification of v0.3

Independent QA made 41 fresh manual part-ledger comparisons and reconciled 56 draft part ledgers across 44 submissions. The Lead reproduced the 98 assertions and the script and output digests from the independent review. These results cover synthetic documentation and a structural and arithmetic replay. Product scoring, typed capture, persistence, display and independent teacher marking remain unverified. [Result-state decision](result-state-decision.md)

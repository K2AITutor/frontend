# Original Mathematical Methods pilot design and review pack

**Version 0.1 · 12 December 2026 (Australia/Sydney) · WP01 discovery · Documentation review draft**

**First pilot candidate for review** — I01, a typed, technology-free, Exam 1-style calculus part. It supports two distinct paths to an exact area and has response probes for partial working, missing working, contradictions and review. I02 is a second core option. I03 and I04 are separate qualification probes for show-that and probability, respectively. These choices are proposals for review. All four questions have worked solutions, and their response fixtures have mathematical annotations. The companion rubrics specify draft criteria and expected fixture ledgers. Qualified teacher acceptance remains pending for all six parts. [Candidate rubrics](original-candidate-rubrics.md)

## Provenance and coverage

The VCE Assessment & Mathematics Engineer authored the prompts, constants, solutions and synthetic working on 12 December 2026. The identifiers below refer to revision 0.1 of each source question, its solution and its listed synthetic cases. For example, I01-R03 refers to the third response for I01 v0.1. Each original asset inherits the same author and date. A substantive edit requires a new revision of the affected asset and a record of which prior approvals need rechecking. VCAA publications supply assessment and curriculum references. The pack uses original text and contains no assessment facsimiles, third-party student examples or real student data. Rights review and the product publication decision retain their separate controls. [Source register v1.0](source-requirements-register.md) · [Rights register v1](rights-register.md)

| Question revision | Proposed curriculum mapping, Units 3–4 | What this design probes | Source register locators |
| --- | --- | --- | --- |
| I01 v0.1 | Area of Study 3, Calculus. Definite integrals and areas. Outcome 1, applying techniques. | Method and final evidence, alternative routes, exact form, contradictory or absent working. | REQ04–REQ11, REQ14, REQ21 and REQ27. G25E1/G25E2, Working Out and Consistency of Marking. G26E1, Q1(b), alternative method structure. |
| I02 v0.1 | Areas of Study 1–2, Functions, relations and graphs and Algebra, number and structure. Circular functions and solving on a domain. Outcome 1. | Periodicity, exact complete sets, open and closed endpoints, symbolic and unit-circle reasoning. | REQ08, REQ12, REQ15, REQ20 and REQ24. G25E1 and R25E1, Q3(b). T24E2, Section B Q5. |
| I03a–b v0.1 | Area of Study 3, Calculus. Polynomial differentiation, stationary points and sign of the derivative. Outcome 1. | Observable show-that derivation, using a supplied result in the next part, distinguishing stationary points. | REQ05–REQ09, REQ14 and REQ18. G25E1 and R25E1, Q4(a). R25E2, Q4(f)(i). |
| I04a–b v0.1 | Area of Study 4, Data analysis, probability and statistics. Bernoulli trials and binomial probability. Outcome 1. | Exact response followed by a rounded response, model and parameters, a coherent carried error and an out-of-range value. | REQ07–REQ09, REQ12–REQ13, REQ19 and REQ24. G25E2, Consequential Errors. P25E2, Q4(f–g), pp. 25–26. R25E2, Q3(a)(ii), Q3(b)(ii) and Q4(g)(ii). |

Curriculum scope uses the Mathematical Methods Units 3–4 section of the VCAA 2023 study design v1.1, pp. 98–108. The March 2025 specifications provide the Exam 1 conditions. The item locators explain why a behaviour is worth reviewing. Mark allocations for these original items require their own evidence and teacher approval. [VCAA Study Design](source-requirements-register.md) · [VCAA curriculum](https://www.vcaa.vic.edu.au/curriculum/vce-curriculum/vce-study-designs/mathematical-methods/vce-mathematical-methods) · [VCAA examination archive](https://www.vcaa.vic.edu.au/assessment/vce/examination-specifications-past-examinations-and-examination-reports/mathematical-methods)

## I01 v0.1 — Area across the horizontal axis

**Prompt.** Find the exact total area between the curve `y = x^2 - 4` and the horizontal axis over `0 ≤ x ≤ 3`. Show your working.

**Worked solution.** The curve meets the axis at `x = 2` in this interval. It lies below the axis on `[0,2)` and above on `(2,3]`. An antiderivative is `F(x)=x^3/3 - 4x`. Evaluating gives `F(0)=0`, `F(2)=-16/3` and `F(3)=-3`. The two areas are `F(0)-F(2)=16/3` and `F(3)-F(2)=7/3`, so the total is `23/3` square units.

**Alternative solution.** The signed integral over the whole interval is `-3`. The subinterval below the axis is from 0 to 2, and its signed integral is `-16/3`. Add twice the magnitude of this negative contribution to the signed total, giving `-3 + 2(16/3) = 23/3`.

In the fixture tables, `↵` represents a typed line break. The observations describe the submitted mathematics. Response dispositions and awards will be decided against a versioned rubric.

| Case | Synthetic typed response | Observation for review |
| --- | --- | --- |
| I01-R01 | `Crosses at x=2, negative then positive. F=x^3/3-4x. ↵ A=(F(0)-F(2))+(F(3)-F(2))=16/3+7/3=23/3.` | Explicit sign-based split and exact result. |
| I01-R02 | `F=x^3/3-4x. ∫[0,3] y dx=-3. y<0 on [0,2), where ∫[0,2] y dx=-16/3. ↵ A=-3+2(16/3)=46/6.` | Signed-total correction; equivalent exact result. |
| I01-R03 | `x=2. Below then above. F=x^3/3-4x. ↵ A=16/3+7/3=20/3.` | Correct lobes and erroneous addition. |
| I01-R04 | `23/3` | Correct exact value. No observable working. |
| I01-R05 | `A=abs(∫[0,3](x^2-4) dx)=abs(-3)=3. ↵ Final: 23/3.` | The integral evaluated is signed; the displayed computation conflicts with the stated final. |
| I01-R06 | `x=2; below then above. F=x^3/3-4x. ↵ A=16/3+7/3, so my exact answer is 7.667.` | The working contains an exact expression. The explicitly selected final is rounded and differs from the exact value. |
| I01-R07 | `2 ↵ minus plus? ↵ 16 7 / 3` | Ambiguous relationship between the terms and uncertain final. |
| I01-R08 | `The area is 6 because the curve is a rectangle of height 2.` | Genuine attempt using a mathematically inapplicable model. |

Pair I01-R01 with I01-R04 to isolate working evidence and with I01-R03 to isolate the final arithmetic error. For minimum-evidence review, derive a response from R01 by removing the explicit sign sentence while keeping the split and endpoints. For route overlap, join the valid working in R01 and R02 under a single final answer. Ask the teacher whether the interval split demonstrates the sign reasoning, how to interpret R06's explicit final selection, and how contradictions constrain credit. Allocate new response IDs and record provenance when these variants are authored.

## I02 v0.1 — Complete solution set on a half-open domain

**Prompt.** Solve `sin(2t) = -sqrt(2)/2` for exact `t` in `[-π/8, 7π/8)`. Angles are in radians. Show how you obtain the complete set.

**Worked solution.** Put `u=2t` so `-π/4 ≤ u < 7π/4`. The reference angle is `π/4`. The two solution families for `u` are `5π/4 + 2kπ` and `7π/4 + 2kπ` for integers `k`. In the given interval they contribute `5π/4` and `-π/4`, respectively. The endpoint `7π/4` is excluded. Halving gives the set `{-π/8, 5π/8}`.

**Alternative solution.** Use `sin(2t) = cos(2t-π/2)`. Write `w=2t-π/2` so `w∈[-3π/4,5π/4)`. The reference values with cosine `-sqrt(2)/2` are congruent to `±3π/4` modulo `2π`. In the interval these are `-3π/4` and `3π/4`. Solving for `t` gives the same two roots.

| Case | Synthetic typed response | Observation for review |
| --- | --- | --- |
| I02-R01 | `u=2t in [-pi/4,7pi/4). sin u=-sqrt(2)/2 at u=5pi/4+2kpi or 7pi/4+2kpi. In range u=-pi/4 or 5pi/4. ↵ t={-pi/8,5pi/8}.` | Complete exact set and interval check. |
| I02-R02 | `cos(2t-pi/2)=-sqrt(2)/2. w=2t-pi/2 lies in [-3pi/4,5pi/4). Only w=-3pi/4,3pi/4. ↵ t in {5pi/8,-pi/8}.` | Cosine route with a reordered exact set. |
| I02-R03 | `u=-pi/4,5pi/4,7pi/4. t={-pi/8,5pi/8,7pi/8}.` | The extra root satisfies the unrestricted equation and violates the stated domain. |
| I02-R04 | `One revolution gives u=5pi/4,7pi/4. Drop the upper endpoint. t=5pi/8.` | Omits the included left endpoint. |
| I02-R05 | `u=-pi/4 or 5pi/4 in range; t=-0.393 or 1.963.` | Correct transformed angles with rounded final values. |

Ask the teacher which evidence establishes completeness in a compressed reference-angle or unit-circle argument, and how to treat scope-aware working when the submitted set is incomplete.

## I03 v0.1 — Show a derivative and classify stationary points

**Prompt.** Let `h(x)=(3/4)x^4-(9/2)x^2-6x+5` for real `x`.

- **I03a.** Show that `h'(x)=3(x-2)(x+1)^2`.
- **I03b.** Use the displayed derivative to identify the stationary values of `x` and classify each stationary point. Justify the classification.

**Worked solution.** For (a), termwise differentiation gives `h'(x)=3x^3-9x-6=3(x^3-3x-2)`. Since `x=2` is a zero of the cubic factor, division by `x-2` gives `x^2+2x+1=(x+1)^2`. An alternative is to derive `3x^3-9x-6` independently and expand the supplied factorisation to establish the identity. For (b), the only zeros are `-1` and `2`. Away from those points, `(x+1)^2>0`, so the sign is the sign of `x-2`. It stays negative across `-1` and changes from negative to positive at `2`. Furthermore, `h''(x)=9(x^2-1)` changes sign at `-1`. Thus `x=-1` is a stationary point of inflection and `x=2` is a local minimum. A classification route can also use the sign change of `h''` at `-1` and `h''(2)=27>0`.

| Case | Synthetic typed response | Observation for review |
| --- | --- | --- |
| I03a-R01 | `differentiate: 3x^3-9x-6. Expanding 3(x-2)(x+1)^2 gives 3x^3-9x-6, so they are equal.` | Verifies the identity from an independently derived expression. |
| I03a-R02 | `h'(x)=3(x-2)(x+1)^2, as stated.` | Repeats the supplied expression without a derivation. |
| I03a-R03 | `The factored expression gives zero at x=-1 and x=2. Thus it is h'(x).` | Checking zeros of the supplied expression is insufficient to establish the derivative identity. |
| I03b-R01 | `Using the given derivative: stationary at -1 and 2. h' signs are -,-,+ and h'' switches + to - at -1. ↵ -1 stationary inflection; 2 local min.` | Uses the supplied expression and states the signs and classifications. |
| I03b-R02 | `h''(-1)=0, so -1 is an inflection. h''(2)=27>0, so 2 is a local min.` | The first classification is correct, but the zero of the second derivative alone does not justify it. |

Pair a blank I03a with I03b-R01 to review the independent use of the supplied derivative. Ask the teacher whether the stated sign evidence is sufficient, and what evidence of concavity is required for the inflection classification.

## I04 v0.1 — Exact single-trial probability, then rounded repeated-trial probability

**Prompt.** An opaque box contains eight equally likely tiles, of which three are teal and five are grey. Each draw is random. The drawn tile is replaced and the box is mixed before the next draw. Successive draws are independent.

- **I04a.** Give the exact probability of teal on one draw. Show how you obtained it.
- **I04b.** Find the probability of exactly two teal tiles in four draws. Show your working and give your answer to three decimal places.

**Worked solution.** For (a) the probability is `3/8`, from three successful outcomes among eight equally likely tiles. For (b) the number of teal draws has a binomial distribution with `n=4` and `p=3/8`. Its probability at two is `C(4,2)(3/8)^2(5/8)^2=675/2048=0.32958984375`, which rounds to `0.330` to three decimal places. An alternative is to compute the probability of a specified order, `(3/8)(3/8)(5/8)(5/8)`, and multiply by the six arrangements of two teal and two grey draws.

| Case | Synthetic typed response | Observation for review |
| --- | --- | --- |
| I04-R01 | `a: 3 teal out of 8, p=3/8. ↵ b: X~Bin(4,3/8). P(X=2)=C(4,2)(3/8)^2(5/8)^2=675/2048≈0.330 (3 d.p.).` | Correct model and final rounded form. |
| I04-R02 | `a: 3 out of 8. p=0.375 exactly. ↵ b: TTGG has probability (3/8)^2(5/8)^2. Six positions for the two T's, so 675/2048.` | Exact terminating decimal in (a) with an exact result in (b), which requests a rounded result. |
| I04-R03 | `a: counted 2 teal out of 8, p=1/4. ↵ b: X~Bin(4,1/4). P(X=2)=6(1/4)^2(3/4)^2=27/128≈0.211.` | Admissible isolated miscount explicitly carried into an otherwise coherent calculation. |
| I04-R04 | `a: 2/8=1/4. ↵ b: P(X=2)=5(1/4)^2(3/4)^2≈0.176.` | The carried value is used, with a second, independent counting error. |
| I04-R05 | `a: p=5/4. ↵ b: P(X=2)=6(5/4)^2(-1/4)^2≈0.586.` | The alleged parameter and complement are outside the probability domain even though the algebra produces a value between zero and one. |
| I04-R06 | `a: p=3/8. ↵ b: p≈0.38. P(X=2)=6(0.38)^2(0.62)^2≈0.333.` | Premature rounding changes the requested result. |
| I04-R07 | `a: p=3/8. ↵ b: P(X=2)=6(3/8)^2(5/8)^2≈0.33.` | Same numeric value as `0.330`. Only two decimal places are displayed. |

Ask the teacher to state which later achievements may use an eligible carried probability, the prerequisite evidence for that eligibility, and the effect of a second error or an inadmissible parameter. Confirm whether written precision is graded separately and how exact terminating decimals, intermediate equality signs and display formatting are handled on these parts. The true original probability remains independently checkable. QA's separate positive tie-boundary probes supply below, at and above cases with an explicit tie rule.

## Common criterion template

Repeat the following record for each question, part and criterion after verifying the draft contract. This is a human review template. Field names and storage mapping await T02.

| Record section | What the reviewer needs |
| --- | --- |
| Item identity and provenance | Stable item and part IDs, prompt/solution/rubric revisions, curriculum and exam-style context, author and change record, requirements and exact source locators, rights/publication scope and status. |
| Criterion and whole marks | Stable criterion ID, achievement assessed, type where applicable, whole-mark value and part maximum. Record applicable source evidence and the teacher's allocation rationale. |
| Minimum observable evidence | Identify evidence from raw typed working or a final response, with a decisive example and near miss. Specify each allowed inference from explicitly identified evidence, any required notation, and the outcome for a bare final answer or unsupported assertion. |
| Alternatives | Name mathematically valid routes and minimum evidence for each. Map each route to the achievement it supports, record shared credit and exclusions, and specify handling of plausible uncovered routes. |
| Accuracy and form | Specify quantities, domain, complete set, endpoint inclusion, units and labels where required. State acceptable equivalent exact forms, permissions for decimals, precision, tie rule and intermediate rounding when relevant. |
| Dependencies and consequential errors | Record required preconditions and whether they require observed evidence or an awarded criterion. Identify the eligible upstream value or operation, acceptable domain, which downstream check uses it, standalone checks against the true result, and any explicit disqualifiers. Refer to the exact part or criterion revision. |
| Conflicts, withdrawal and review | State which original evidence remains visible, which part has a genuine attempt, how explicit selections and withdrawals are evidenced, and when to record a mark or refer unresolved evidence. Keep pending without a mark distinct from scored and flagged and from marked zero. |
| Fixtures and feedback | Link each response variant and expected outcome only after it has been independently labelled. Capture per-criterion evidence excerpts and reviewed feedback that can point to the relevant step, result or unresolved issue. |
| Review and status | Record separate math verification, QA result, independent teacher decisions, adjudication if needed, version affected, publication eligibility and any unresolved limitation. |

## Verification and teacher review

The original arithmetic replay checked 17 exact arithmetic and rounding assertions. The companion rubric records the later independent documentation review. All answers and working in this file are synthetic. Qualified teachers must review each part independently before educational acceptance. Capture of typed working and evidence spans, selection and withdrawal of a response, score persistence and presentation require product verification. [Candidate rubrics](original-candidate-rubrics.md) · [Result-state decision](result-state-decision.md)

### Reproduce the arithmetic checks

Save the following as `check_pilot_math.py` in a scratch directory and run `python3 check_pilot_math.py`. The run exited 0 with 17 PASS checks. The script SHA-256 was `eaf446f46b4649aa133071951728d6bd8284b95a266b4cae2f8e5e8786a490aa`. These assertions verify mathematical values and examples. Criterion awards require a separate oracle.

```python
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
from math import comb, factorial

checks = 0


def check(label, actual, expected):
    global checks
    if actual != expected:
        raise AssertionError(f"{label}: got {actual!r}, expected {expected!r}")
    checks += 1
    print(f"PASS {label}")


def antiderivative(x):
    return Fraction(x**3, 3) - 4 * x


below = antiderivative(0) - antiderivative(2)
above = antiderivative(3) - antiderivative(2)
signed_total = antiderivative(3) - antiderivative(0)
check("I01 magnitudes of the two lobes", (below, above), (Fraction(16, 3), Fraction(7, 3)))
check("I01 split area and signed-integral alternative", (below + above, signed_total + 2 * below), (Fraction(23, 3),) * 2)
check("I01 absolute signed integral loses area", abs(signed_total), 3)
check("I01 arithmetic-slip fixture", Fraction(16, 3) + Fraction(7, 3) - 1, Fraction(20, 3))
check("I01 decimal near miss", Fraction("7.667") - Fraction(23, 3), Fraction(1, 3000))

# Angle units are multiples of pi. In this interval both reference-angle
# families can appear, but the right-hand endpoint must be excluded.
angles = sorted(
    base + 2 * period
    for base in (Fraction(5, 4), Fraction(7, 4))
    for period in range(-2, 3)
    if Fraction(-1, 4) <= base + 2 * period < Fraction(7, 4)
)
check("I02 complete restricted solution set", tuple(angle / 2 for angle in angles), (Fraction(-1, 8), Fraction(5, 8)))
check("I02 opposite endpoint inclusion", (Fraction(7, 4) - 2 in angles, Fraction(7, 4) in angles), (True, False))

# Coefficients in ascending powers, computed by polynomial multiplication.
linear, square = (-2, 1), (1, 2, 1)
product = [0] * 4
for i, left in enumerate(linear):
    for j, right in enumerate(square):
        product[i + j] += 3 * left * right
check("I03a factored derivative expanded", product, [-6, -9, 0, 3])
check("I03a derivative via termwise differentiation", [power * c for power, c in enumerate((5, -6, Fraction(-9, 2), 0, Fraction(3, 4))) if power], product)
check("I03b signs around stationary points", tuple(3 * (x - 2) * (x + 1) ** 2 for x in (-2, 0, 3)), (-12, -6, 48))
check("I03b second derivative test is inconclusive at -1", 9 * (-1) ** 2 - 9, 0)

p = Fraction(3, 8)
probability = comb(4, 2) * p**2 * (1 - p)**2
ordered_probability = factorial(4) // (factorial(2) * factorial(2)) * (p * (1 - p)) ** 2
check("I04b exact binomial and arrangement calculations", (probability, ordered_probability), (Fraction(675, 2048),) * 2)
check("I04b correct three-place rounded form", (Decimal(probability.numerator) / Decimal(probability.denominator)).quantize(Decimal("0.001"), rounding=ROUND_HALF_UP), Decimal("0.330"))
carried = Fraction(1, 4)
check("I04b admissible erroneous carried value", comb(4, 2) * carried**2 * (1 - carried)**2, Fraction(27, 128))
check("I04b isolated downstream counting error", p**2 * (1 - p)**2, Fraction(225, 4096))
check("I04b inadmissible complement", 1 - Fraction(5, 4), Fraction(-1, 4))
early = Decimal("0.38")
check("I04b early rounding changes final result", (6 * early**2 * (1 - early)**2).quantize(Decimal("0.001"), rounding=ROUND_HALF_UP), Decimal("0.333"))
print(f"{checks} PASS checks")
```

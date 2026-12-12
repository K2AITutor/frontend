# WP00 independent QA baseline

## WP00 review evidence index

**Independent QA inventory, 12 December 2026 (Sydney).** The three archives were supplied via the controlled Desktop intake. Review files are identified by relative archive member name. Source archives, screenshots and recordings, original response and request data, selected source excerpts, and candidate examination materials stay in approved internal storage. The named SHA-256 fingerprints identify the received files. They do not establish author identity, educational approval, release permission, or production parity.

| Evidence | Received archive | Package version as stated | Bytes / members | SHA-256 |
| --- | --- | --- | --- | --- |
| A1 | `VCEAITutor_Marking_Framework_Review.zip` | Frozen 12 Dec 2026 engineering baseline | 33,935 / 25 | `665287067d849a2e6498a09908b661b24884154bcb8cc3fe0347b43b807f5991` |
| A2 | `VCEAITutor_VCAA_Assessment_Review.zip` | Companion assessment of the same frozen baseline | 31,343 / 23 | `731e180ea8d6ce479c891f06b43d12a7ab434ead69a811c345fab0daa3a310de` |
| A3 | `VCEAITutor_UI_UX_Review.zip` | Consultant evidence package dated 12 Dec 2026 | 11,846,723 / 164 | `c649197e7a759a0384dcb2ae46e94d98705b2c349e4cd264220c3c9c58857667` |

**PASS** for ZIP CRC and all 209 manifest-listed member hashes across the three archives. A1 lists 24, A2 lists 22, and A3 lists 163. The checksum file itself is the only unlisted member in each archive. The Desktop modification times in Sydney were 12:01:17 for A1 and A2 and 09:24:46 for A3 on 12 December. These identify intake metadata. Package dates and scope come from their own readmes and environment documents. No independent authorship signature or semantic version was supplied.

### Revision map

A1 `REPOSITORY_AND_BASELINE.md` and A3 `TEST_ENVIRONMENT.md` state the four refs below. All four local archive-era tag objects resolved to the reported commits. A2's `README.md` and `evidence/SOURCE_SCOPE.md` identify A1 as the runtime evidence companion. Those statements establish the package scope. T02 subsequently verified the four controlled checkout locations and refs and confirmed the matching archive copies and separate Exam 2 candidate content pin.

| Component | Archive-era branch | Archive-era commit |
| --- | --- | --- |
| Frontend | `fix/exam-1-review-results` | `e9f32f34533108c2cc94124fb97325f2dce926f8` |
| Backend | `main` | the reconciled backend commit in the controlled inventory |
| Dataset builder | `master` | the reconciled dataset-builder commit in the controlled inventory |
| Infrastructure | `main` | the reconciled infrastructure commit in the controlled inventory |

The programme operating policy records frontend main at `c3707f31bc96e1d4adcff13148a8ceb1010fbda2` as its documentation base. The archived frontend is one commit ahead and changes four Exam 1 review files. The 8 December workspace baseline reported a saved mark appearing as 0/0 at Finish & Review on the main SHA. The 10 December frontend QA note reports that same-tab finish and reload, latest attempts, fresh context fallback and account isolation passed on the later SHA. These notes are retained historical observations. The independent Chromium replay with a synthetic API reproduced 0/0 on main and 1/1 on the review revision. The deployed revision and examined environments' production parity remain unverified.

### Where to find evidence

| Evidence | Source pointers | Recorded coverage and limits |
| --- | --- | --- |
| A1 framework and defects | `KNOWN_MARKING_DEFECTS.md`, `MARKING_TEST_RESULTS.csv`, `MARKING_CAPABILITY_MATRIX.csv`, `SOURCE_FILE_INDEX.csv`, `evidence/TEST_RUN_SUMMARY.json` | 33 capability rows, 25 source pointers, 45 test rows. The 486 executed checks comprise 415 backend tests across 22 suites, 32 web input cases, one static MCQ check, two dataset validations and 36 diagnostic probes. 470 passed and 16 probes mismatched engineering or mathematical expectations. Four additional assessment scenarios were blocked. Row counts and execution counts use different units. |
| A2 educational and rights comparison | `VCAA_SOURCE_REGISTER.md`, `VCAA_REQUIREMENTS_TRACEABILITY_MATRIX.csv`, `MARKING_CAPABILITY_GAP_MATRIX.csv`, `PROPOSED_IMPROVEMENT_REGISTER.csv`, `TEACHER_MARKING_BENCHMARK_PLAN.md`, `COPYRIGHT_AND_CONTENT_RIGHTS_REGISTER.md` | 23 cited sources reported, 28 traceable requirements and 26 improvement rows. The 486 checks repeat A1 and contribute zero additional runs. The benchmark and thresholds are proposals. No independent teacher labels or permission for restricted uses are evidenced in the review. |
| A3 browser evidence | `TEST_ENVIRONMENT.md`, `USABILITY_ISSUE_REGISTER.csv`, `MATH_INPUT_TEST_RESULTS.csv`, `SCREENSHOT_INDEX.csv`, `technical/REVIEW_COUNTS.json` | Historical Node 20.20.2, Next.js 15.5.20, local PostgreSQL 18.1 and headless Chromium under WSL. 33 assessed screen states, 145 screenshot index rows, two recordings and five emulated viewport classes. The 31 math rows cover 22 primary forms, seven alternatives and two Practice inputs. The primary outcomes were 16 expected full marks, three unexpected wrong marks, one blocked submission and two manual-working receipts. The issue register has one critical, ten high and two medium findings. |

A3 browser evidence overlaps A1 findings, and its captures are excluded from A1's execution count. The archive-local Exam 2 candidate validation reported 55 records and 11 warnings. This is historical structural validation with flagged content. Assessment release status, rights, active seed counts and runtime marking require separate evidence.

### Defect and coverage index

The baseline report records independent replays for the Exam 1 review regression, pending-review counts, proxy method credit, and the capped mark ledger discrepancy. The other defects below come from the retained evidence. Preserve the original severity, case and status in the source registers. Educational interpretation and acceptance criteria require independent qualified teacher review.

| Area | Archived evidence | Coverage gap or proposed verification |
| --- | --- | --- |
| Exam 1 readability and accessible controls | A3 UX-01 (critical archived contrast), UX-09 (answer field below first viewport), UX-10 (login recovery), UX-11 (missing answer labels), UX-13 (progress name and contrast) | Replay light/dark contrast, name and error announcement, focus, keyboard and responsive entry. Exercise screen readers, browser diversity and physical devices. |
| Typed input and math rendering | A1 D01–D04 and D06. A3 UX-02–UX-06. A1 E01/E03–E09/E23 and H01–H04. | Confirm UI, API and engine agree on equations, unions, unordered sets and integration constants. Test valid alternatives and invalid near misses, typed working, and prompt rendering. |
| Partial marking, method and score conservation | A1 D08–D10. E14–E19 expose format sensitivity, E21 reports final-answer proxy method credit and E22 reports a 2-point overall award against a reported 5-point criterion. The synthetic backend probes reproduced both E21 and E22 behaviour. | Validate explicit working criteria, item-specific alternate methods and allowed follow-through, integer criterion and part bounds, and persistence/display reconciliation. |
| Pending marks and Exam 1 review | A1 D05, H06/H09. A3 UX-12 records manual working in incorrect totals on the later revision. The WP00 synthetic summarizer probe reproduced this count and denominator defect on both frontend refs. Workspace baseline and follow-up track the separate Finish & Review consistency defect. | Assert distinct pending, marked-zero and graded states, then compare result with the persisted ledger. Repeat same-tab, reload, fresh context, retries, empty session and account isolation on reconciled refs. |
| Topic inventory | A3 UX-07 reports mixed Practice and exam-mode records. The workspace baseline reports no active Mathematical Methods Practice or Exam 1 records on a fresh seed. | Check mode eligibility, dashboard/session counts, and non-vacuous publish readiness using approved synthetic fixtures. |
| Exam 2 and graph evidence | A1 D07 and B01/B04. A3 UX-08 records a gated client and a hydration disagreement in the alternate fixture run. | Qualify the gate on synthetic questions with Sections A and B, graph evidence and multipart totals. Real candidate activation depends on separate rights and approval. The exact gate mechanism remains to be established. |
| Independent educational qualification and external integrations | A1 B02/B03. A2 benchmark and rights registers. A3 `KNOWN_UI_LIMITATIONS.md`. | Obtain independent teacher-labelled reference scores and adjudication. Lifecycle gaps include auth and mail, AI, billing, timers and recovery. Performance, live configuration and release confidence have no independent evidence here. |

An archive mismatch is evidence about its expectation and fixture. For example, E22 establishes a ledger discrepancy even though it is outside the archive's 16 scored probe mismatches. Package dates, ZIP fingerprints and pinned commits support reproducibility. They convey no approval to activate examination material or release the product.

## WP00 independent baseline test report

**Run date** 12 December 2026 (Sydney). **Scope** Controlled frontend and backend baseline, synthetic browser journeys and archive integrity. Results below are independent of the retained 486 checks and earlier browser runs. The branch snapshot is tested separately from the programme base.

| Snapshot | Pinned frontend SHA | Role |
| --- | --- | --- |
| main | `c3707f31bc96e1d4adcff13148a8ceb1010fbda2` | Programme policy documentation base and local `origin/main` |
| review | `e9f32f34533108c2cc94124fb97325f2dce926f8` | Archive frontend tag and local Exam 1 review branch |

The backend replay used the commit verified by T02 in the controlled inventory.

### Independent frontend and archive results

| Check | main | review | Evidence scope |
| --- | --- | --- | --- |
| ZIP integrity and file fingerprints | PASS | PASS | Single archive-level check across both refs. All three ZIPs passed CRC and all 209 manifest members matched. |
| Frontend answer-input normalization | PASS, 32 | PASS, 32 | Existing script assertions against frontend normalization. |
| Exam MCQ UI | PASS | PASS | Existing static source assertions. |
| Web build | PASS | PASS | Production-mode compile and 70/70 generated static pages using local font fixtures. Build configuration skips lint and type validation. |
| Standalone web typecheck | PASS | PASS | TypeScript completed after each build. |
| Standalone web lint | PASS, 8 warnings | PASS, 8 warnings | Same five hook warnings and three image warnings on both refs. Next lint also reports its deprecation. |
| Mobile Jest suite | PASS, 6 tests in 3 suites | PASS, 6 tests in 3 suites | Component/unit checks for MathView, Button and styling. |
| Exam review summarizer, graded control | PASS | PASS | The one-point graded answer stayed one correct attempt with 1/1. |
| Exam review summarizer, pending-work separation | FAIL | FAIL | One explicitly graded zero plus one unmarked result should contribute only one incorrect item and one mark to the graded denominator. Actual incorrect count and denominator were both two. |
| Exam review snapshot helper | N/A | PASS, 3 tests | Same-storage reload, scope isolation across user/exam/review and fresh storage, and empty versus unavailable snapshots passed in a Node storage double. The helper is introduced by the review commit. |
| Chromium Finish & Review and reload | FAIL | PASS | A synthetic loopback API returned HTTP 201 with 1/1. Main showed zero attempts and 0/0 immediately and on reload. The review branch showed one correct attempt and 1/1 in both cases. |
| Chromium retry, empty session, fresh context and same-tab account isolation | N/A | PASS, 4 scenarios | On the review branch, latest attempt and original review survived, empty session showed 0/0, fresh context showed My Submissions fallback, and a second account could not load the first account's review. These scenarios target the snapshot behavior introduced by the review branch. |

The pending-work test independently reproduces the calculation behind archived A1 D05 and A3 UX-12. It exercises `summarizeAttempts` in `apps/web/src/lib/examAttemptStore.ts` using one `score: 0` graded attempt and one `score: null` attempt carrying the same skill tag. The expectation distinguishes pending work from marked-zero work. The test does not change reference scores. Keep the finding open for browser, API, and data verification.

### Independent backend results

| Check | Status | Evidence scope |
| --- | --- | --- |
| Backend compile | PASS | Isolated Nest build from the reconciled backend pin. |
| Existing selected synthetic and mocked suites | PASS | 264 tests in 11 suites, zero failures or skips. Covers input normalization, deterministic marking, MCQ, marking policy, structured-note criteria, marking artifacts, submit contract and transaction mocks, dataset publish validation, question and schema contracts. |
| Method marks require working | FAIL | A synthetic note-only rubric awards 2/2, including a method mark, to a final-only correct response. Engineering expectation 1/2 with zero method marks. This reproduces the behaviour described by A1 E21. |
| Criterion awards reconcile to the capped total | FAIL | A synthetic overweight rule reports a criterion award and diagnostic total of 5 while the part result is capped at 2. The diagnostic and final totals must agree. This reproduces the A1 E22 ledger discrepancy. |

The direct probes instantiate the actual compiled `MarkingService` with a synthetic rubric provider. The 264 existing assertions are reported independently because they encode existing behaviour, including final-answer proxy criteria. They neither supersede the invariant failures nor supply a teacher oracle.

#### Pending and out-of-scope checks

| Status | Checks | Prerequisite or reason |
| --- | --- | --- |
| NOT RUN | Coordinated Exam 1 Finish & Review with the actual API/database, live marking persistence and clean-seed/activation verification | T02 verified source identity. These checks require a separate disposable backend/database fixture stack and verified activation state. The browser run used an API fixture and the existing backend transaction suite used mocks. |
| BLOCKED | Exam 2 browser marking and visual response coverage | Historical release gate prevented the synthetic route. Retained candidate material also requires rights and activation decisions. |
| BLOCKED | Held-out teacher agreement and teacher-equivalent claims | No independent qualified-teacher labels, adjudication records or approved thresholds are available. |
| BLOCKED | Provider-backed AI scoring/feedback verification | An authorised provider sandbox and agreed scoring authority are required. |
| NOT RUN | Browser accessibility, performance, recovery, integration security, native device coverage, remaining backend suites and external auth/mail/billing lifecycle | Deferred independent qualification. Historical accessibility and browser observations are indexed separately. |
| NOT RUN | Fresh dependency install, external font service, production deployment parity | This run used preinstalled dependencies, local font fixtures and pinned source snapshots. |
| N/A | Production deployment, merge and real-student data tests | Outside the WP00 baseline assignment. |

### Reproduction

WSL2 Linux `6.6.87.2-microsoft-standard-WSL2`, x86_64. Existing Node 20.20.2 and npm 10.8.2 were used instead of the shell's default Node. Loaded Next.js 15.5.20, React 19.1.0, TypeScript 5.8.2 and Jest 29.7.0. Both snapshots had lockfile SHA-256 `4c401e65a80bd2b977bf934bfbd3593b65285aaba257e9dff4a7ee46d921c575`. The installed npm metadata matched the checked-in lock for version, resolved location, integrity and link fields wherever installed. Ninety-eight absent package entries were optional and the hidden lock omits the root workspace entry. This verifies metadata consistency and preserves the distinction from a fresh install.

From the frontend checkout, set `QA_RUN` to a new private directory and `NODE20_BIN` to the existing Node 20.20.2 bin directory. `FONT_FIXTURES` and `REVIEW_TEST` are the QA harness files retained with the command logs. Materialize each ref independently and copy the existing installation with relative workspace links intact.

```bash
mkdir -p "$QA_RUN"/{main,review,scratch-home/main,scratch-home/review}
for snapshot in main review; do
  case "$snapshot" in
    main) sha=c3707f31bc96e1d4adcff13148a8ceb1010fbda2 ;;
    review) sha=e9f32f34533108c2cc94124fb97325f2dce926f8 ;;
  esac
  git archive "$sha" | tar -x -C "$QA_RUN/$snapshot" \
    --exclude='*/.env' --exclude='*/.env.*' \
    --exclude='*/tsconfig.tsbuildinfo' --exclude='.turbo' --exclude='.expo'
  cp -a --reflink=auto node_modules "$QA_RUN/$snapshot/"
  cp -a --reflink=auto apps/web/node_modules "$QA_RUN/$snapshot/apps/web/"
  cp -a --reflink=auto apps/mobile/node_modules "$QA_RUN/$snapshot/apps/mobile/"
done
```

Run from each extracted root. `CPU_LIST` was `0-3` for main and `4-7` for review. The Next font fixture resolves the snapshot's tracked DM Sans and Instrument Serif TTFs through `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`. The environment was rebuilt from an empty environment and backend variables pointed at loopback port 9. The preceding build and script checks used no accounts, service credentials, database, or configured API provider.

```bash
cd "$QA_RUN/$snapshot"
qa_env=(env -i "HOME=$QA_RUN/scratch-home/$snapshot"
  "PATH=$NODE20_BIN:/usr/bin:/bin" CI=1 TZ=Australia/Sydney LC_ALL=C.UTF-8
  NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:9
  INTERNAL_API_BASE_URL=http://127.0.0.1:9 BACKEND_URL=http://127.0.0.1:9)
"${qa_env[@]}" npm run test:answer-input-normalizer
"${qa_env[@]}" npm run test:exam-mcq-ui
"${qa_env[@]}" "NEXT_FONT_GOOGLE_MOCKED_RESPONSES=$FONT_FIXTURES" \
  taskset -c "$CPU_LIST" timeout 120s npm run build -w @aitutor/web
"${qa_env[@]}" node node_modules/typescript/bin/tsc \
  --project apps/web/tsconfig.json --noEmit --incremental false
"${qa_env[@]}" timeout 25s npm run lint -w @aitutor/web
"${qa_env[@]}" timeout 60s npm run test -w @aitutor/mobile -- --runInBand --ci
env -i "HOME=$QA_RUN/scratch-home/$snapshot" "PATH=$NODE20_BIN:/usr/bin:/bin" \
  CI=1 TZ=Australia/Sydney LC_ALL=C.UTF-8 node --test "$REVIEW_TEST"
```

For the backend, extract the exact pin from its checkout using `git archive`, excluding `.env*` and `*.tsbuildinfo`. Copy its installed `node_modules` into the extracted directory and run these commands there under the same empty environment with a distinct scratch home. The installed backend metadata check matched 769 entries, with 23 optional package entries absent and the root omitted.

```bash
qa_backend_env=(env -i "HOME=$QA_RUN/scratch-home/backend"
  "PATH=$NODE20_BIN:/usr/bin:/bin" CI=1 TZ=Australia/Sydney LC_ALL=C.UTF-8)
"${qa_backend_env[@]}" taskset -c 0-3 timeout 120s npm run build
"${qa_backend_env[@]}" taskset -c 0-3 timeout 120s npm run test:marking -- --runTestsByPath \
  test/answer-input-normalizer.spec.ts test/attempt-marking-artifact.spec.ts \
  test/marking-multiple-choice.spec.ts test/marking-policy.spec.ts \
  test/marking-regression.spec.ts test/rubric-note-structured-criteria.spec.ts \
  test/exam-submit-hardening.spec.ts test/submit-answer-transaction.spec.ts \
  test/dataset-publish-validation.spec.ts test/question-contract.spec.ts test/schema-integrity.spec.ts
"${qa_backend_env[@]}" node --test "$QA_RUN/marking-invariants.test.cjs"
```

For Chromium, provide paths to the existing Playwright module, Chromium executable and runtime libraries. The harness starts local Next.js dev and a small HTTP fixture for two synthetic users, a numeric item and predetermined marks. It uses real frontend sign-in and review routes with fixture responses, temporary local authentication material and browser requests restricted to the two loopback origins. Chromium was 159.0.8154.6. Main used web port 19441 and fixture port 19451. Review used 19442 and 19452.

```bash
env -i "HOME=$QA_RUN/scratch-home/$snapshot" "PATH=$NODE20_BIN:/usr/bin:/bin" \
  CI=1 TZ=Australia/Sydney LC_ALL=C.UTF-8 NEXT_TELEMETRY_DISABLED=1 \
  "QA_CHROMIUM=$QA_CHROMIUM" "QA_PLAYWRIGHT=$QA_PLAYWRIGHT" "LD_LIBRARY_PATH=$QA_BROWSER_LIBS" \
  timeout 150s node "$QA_RUN/exam-review-browser.cjs" "$QA_RUN" "$snapshot"
```

The Chromium process exited 1 for main's two product assertion failures and 0 on the review branch. This verifies the frontend behavior against the isolated fixture contract. Actual scoring, database persistence and provider integration remain separate checks.

The backend build and selected-suite run exited 0. The invariant run exited 1 with two failed assertions. Both probes use original synthetic fixtures and avoid the official-data and real-rubric suites.

All six existing frontend commands exited 0 on both refs. The new review module probe exited 1 on both refs with the pending-work assertion. Its three snapshot checks skipped on main and passed on review. The replay harness and logs, Python 3.12.3 archive check, and dependency metadata check are retained with the issue evidence. The shared frontend checkout stayed clean on the observed branch and head.

**QA disposition** Archive registration and the isolated frontend/backend checks can feed the G0 decision pack. The reproduced defects and the unresolved release checks preclude marking qualification from this evidence. The Product Owner retains the G0 decision.

## WP00 initial requirements traceability

**Independent QA draft, 12 December 2026.** IDs match the 28 rows in the VCAA Assessment archive's `VCAA_REQUIREMENTS_TRACEABILITY_MATRIX.csv`. That matrix provides source type, source IDs, official references and stable locators. Its companion `MARKING_CAPABILITY_GAP_MATRIX.csv` maps them to existing capability IDs. The evidence index identifies the three archives as A1 (Marking Framework), A2 (VCAA Assessment) and A3 (UI/UX). Source and expectation traces were indexed from the supplied archives. Acceptance requires approved question-specific criteria and, where applicable, independent qualified teacher review.

| ID | Requirement and evidence pointer | Independent WP00 status | Verification needed for acceptance / coordinating owner |
| --- | --- | --- | --- |
| REQ01 | Exam 1 mode, timing and mark ceiling. A1 CAP18/CAP27, E22, A3 Exam 1 journey. | NOT RUN for full qualification. Mocked Chromium Finish & Review FAIL on main and PASS on review. | Exercise profile, timer, end-of-session mark ceiling, no-CAS constraints and no hints in exam mode / QA. |
| REQ02 | Exam 2 Section A. A1 CAP01/CAP31 and B01, A3 UX-08. | BLOCKED for browser qualification. Static MCQ PASS on both frontend refs. | Qualify the feature gate and score-key selection, incorrect distractors, return/reload and section total on synthetic items / QA. |
| REQ03 | Exam 2 Section B. A1 CAP17/CAP19/CAP31 and B01, A3 UX-08. | BLOCKED | Once the synthetic gate works, submit multipart working, verify part and section ceilings, and reconcile review totals / QA. |
| REQ04 | Correct final response. A1 CAP02/CAP03/CAP05, H05/H07/E13. | NOT RUN for marking | Use approved item-specific positives and near misses for numeric and symbolic responses / Assessment. |
| REQ05 | Required working. A1 CAP17/CAP19/CAP20, H06/H09 and E21. | FAIL for the synthetic proxy-credit invariant. | Contrast complete working, insufficient working, and a correct final answer alone / Assessment. |
| REQ06 | Partial marks. A1 CAP19/CAP21, E14–E22 and existing rubric tests. | NOT RUN for teacher-labelled marks | Give zero, partial and full credit on a versioned item, and trace each award to evidence / Assessment. |
| REQ07 | Method and accuracy. A1 CAP19/CAP20/CAP22, E16/E21. | FAIL for the synthetic proxy-credit invariant. | Compare correct method with wrong final, final-only, and a dependent criterion lacking prior evidence / Assessment. |
| REQ08 | Alternative methods. A1 CAP23 and E18. | BLOCKED for educational acceptance | Blind-score teacher-approved equivalent approaches and include related invalid routes / Assessment. |
| REQ09 | Consequential error. A1 CAP22, A2 question-specific criteria. | BLOCKED on approved policy and examples | Compare error carry-through allowed by the item with disallowed dependencies and double-credit cases / Assessment. |
| REQ10 | Contradictions and multiple responses. A1 CAP17/CAP20/CAP25. | NOT RUN | Exercise coherent, contradictory, multiple and withdrawn claims using an approved item policy / Assessment. |
| REQ11 | Integer marks and ledger bounds. A1 CAP18/CAP19 and E22. | FAIL for the synthetic capped-total ledger invariant. | Assert criterion bounds, sum-to-total, part cap, and persisted/displayed equality on capped and retried scores / QA. |
| REQ12 | Exact forms and decimals. A1 CAP03/CAP04/CAP24 and E10/E13/H07. | NOT RUN for grade acceptance. Input normalization PASS on both frontend refs. | Verify exact-only and permitted decimals against an approved rubric, including a near miss / Assessment. |
| REQ13 | Rounding. A1 CAP04/CAP15/CAP24 and E12/E13. | NOT RUN for grade acceptance | Verify required precision, boundary ties and premature rounding / QA. |
| REQ14 | Mathematical notation. A1 CAP05/CAP06/CAP24 and H01, A3 UX-02–UX-06. | NOT RUN end to end. Input normalization PASS on both frontend refs. | Verify rendered prompt, preview, submitted representation and mark for accepted/rejected forms / UI/UX. |
| REQ15 | Complete solution sets. A1 CAP09/CAP12 and E05–E07/H03, A3 UX-04. | NOT RUN. Historical format-sensitive scores. | Compare reordered, duplicated, omitted and extra elements with typed set metadata / Developer. |
| REQ16 | Graph sketch. A1 CAP16/CAP17 and B04, A2 visual-part constraints. | BLOCKED | Establish authorised graph capture and teacher labels, then test key features, endpoints and partial evidence on synthetic sketches / UI/UX. |
| REQ17 | Graphical interpretation. A1 CAP12/CAP16 and E11, A2 question criteria. | BLOCKED for educational acceptance | Test feature readings, open/closed endpoints and invalid bracket choices using approved synthetic graphs / Assessment. |
| REQ18 | Show-that reasoning. A1 CAP17/CAP20 and E21. | FAIL for the synthetic proxy-credit invariant. | Compare the same conclusion with circular, absent, incomplete and valid justification / Assessment. |
| REQ19 | Probability model and correct quantity. A1 CAP15/CAP20, E12/E13. | NOT RUN | Validate the requested statistic and model, contrasting valid methods with superficially similar wrong quantities / Assessment. |
| REQ20 | Boundary and range representation. A1 CAP07/CAP11/CAP12, E03/E04/H02, A3 UX-02. | NOT RUN. Historical union rejection. | Cover boundary inclusivity, wrong domain and equivalent disjoint intervals through UI, API and engine / Developer. |
| REQ21 | Uncovered answers and review. A1 CAP25/CAP26, H06/H09, A3 UX-12. | FAIL in the independent review summarizer on both refs. NOT RUN end to end. | Follow pending submission through human decision, regrade and progress, including a true zero / QA. |
| REQ22 | Feedback tied to criteria. A1 CAP26/CAP27/CAP28 and E21, A3 feedback captures. | NOT RUN for criterion fidelity | Reconcile each feedback claim to awarded, missed or pending evidence with separate tests for visible diagnostics and model output / UI/UX. |
| REQ23 | Year-specific technology rules. A1 CAP18/CAP31, A2 source and year mapping. | NOT RUN | Verify mode and profile version against approved year-specific rules, with separate Exam 1 and Exam 2 cases / Lead. |
| REQ24 | Equivalence across the permitted domain. A1 CAP05/CAP06/CAP12/CAP14, E01/E23/E08/E09 and H04. | NOT RUN. Historical metadata-sensitive scores. | Test valid rearrangements, domain restrictions and poles, plus integration constant families / Developer. |
| REQ25 | Rights and qualified claims. A2 rights and source registers, A1 CAP30/CAP31/CAP33. | BLOCKED for restricted use or release claims | Require documented permissions by usage and independently substantiated wording before publication, retrieval or training / Product Owner. |
| REQ26 | Independent teacher benchmark. A2 benchmark plan, A1 B03/CAP33. | BLOCKED on independent labels and approval | Version the rubric, blind two qualified teachers, retain original and adjudicated marks, split by question family and evaluate held-out agreement and uncertainty / QA and teachers. |
| REQ27 | Missing, off-task and withdrawn responses. A1 CAP17/CAP25 and H06/H08/H09, A3 UX-12. | NOT RUN across review states | Test blank versus withdrawn, off-task and partially visible working, including ledger and progress results / UI/UX. |
| REQ28 | Model interpretation confined by approved scoring authority. A1 CAP19/CAP28/CAP29 and B02. | BLOCKED for provider verification | In an approved sandbox, feed malformed or unsupported model output, verify deterministic bounds and route ambiguity to human review / Lead. |

The frontend PASS results establish the behaviour asserted by the existing local scripts. Qualification will also require accessibility (A3 UX-01 and UX-09–UX-13), reproducible activation and mode isolation (A3 UX-07/08), and independent browser/API review consistency tied to the reconciled revisions. No teacher-equivalence or release verdict can be derived from source coverage, passing static tests, or synthetic engineering expectations.

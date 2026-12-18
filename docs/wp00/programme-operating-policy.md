# Programme operating policy

The programme delivers VCAA-aligned teacher-style marking for Mathematical Methods. Use approved question-specific criteria to assess actual working, award partial marks, recognise valid alternative methods and assess final answers. Preserve the existing platform and justify changes with evidence. Claims of VCAA endorsement or teacher-equivalent accuracy require appropriate qualification.

## Authority and assignments

- The human Product Owner authorises work packages and decides gates, scope changes, expenditure, merge and release. Qualified VCE teachers give independent educational approval. QA owns independent system verification and may escalate directly to the Product Owner.
- Read the assigned issue, the role instructions and the latest Product Owner decisions before acting. Start with a confirmed assignment and inspect the repository state. Use task-scoped execution and isolate any changes from the existing checkout. Preserve dirty work, branches, evidence and legacy task history.
- The current authorisation covers WP00-T01 through T04 and one documentation branch and review PR. The Lead verifies controls in T01 before T02 proceeds. Once T02 identifies the baseline locations, QA can run T03 independently alongside the remaining T02 work. T04 requires sufficient evidence from both tasks. The Product Owner decides G0 and may then authorise WP01–WP03 discovery. G2 controls implementation and G3 requires the teacher-reviewed pilot. Subsequent work follows the applicable gates.
- Respect tool permissions and approval prompts. Escalate missing access, permission, budget, scope, rights or safety decisions through Paperclip and include the evidence needed to decide. Keep expenditure, agent creation, production changes, deployments, unapproved dependencies, merges and legacy cancellation outside WP00 execution.

## Evidence and review

- Link each task to the requirement, source, exact repository SHA and resulting evidence. Record the command, environment, result, limitations and owner for each check. Report PASS, FAIL, BLOCKED, NOT RUN and N/A distinctly.
- Use isolated synthetic data. Keep credentials, real student data, restricted material and source archives outside public deliverables. Preserve source rights and publication flags. Use actual test, marking and teacher-review evidence.
- Monitor usage under existing limits. Escalate missing authority or verified usage limits before work that could incur new expenditure. Record blockers on the assigned task and preserve QA's independent findings.

## WP00 publication

The recorded frontend baseline is [main at c3707f31](https://github.com/K2AITutor/frontend/commit/c3707f31bc96e1d4adcff13148a8ceb1010fbda2). Use one isolated checkout from the verified base and one shared review branch. Confirm the repository, its public audience, the branch and PR state, effective publication access and automatic deployment controls before the first push.

The Lead publishes one reviewable documentation commit per subtask, serially, through the shared PR. Authors own their content. Check each staged diff for scope, source rights and redaction. Keep internal configuration and diagnostic evidence in Paperclip or approved storage. Link the GitHub-visible commit, shared PR and supporting evidence from each task. The Product Owner retains the merge decision.

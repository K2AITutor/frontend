# WP00 controlled baseline

Inventory verified on 12 December 2026. The December reviews and the WP00 documentation share the same application baseline except for the frontend Exam 1 review candidate.

| Component | Controlled reference | Verification |
| --- | --- | --- |
| Frontend documentation base | [`main` at `c3707f31bc96`](https://github.com/K2AITutor/frontend/commit/c3707f31bc96e1d4adcff13148a8ceb1010fbda2) | Matches the 8 December assessment and the GitHub default branch at inventory time. |
| Frontend review candidate | [`fix/exam-1-review-results` at `e9f32f3453310`](https://github.com/K2AITutor/frontend/commit/e9f32f34533108c2cc94124fb97325f2dce926f8) | Matches the 12 December review tag and [draft PR 63](https://github.com/K2AITutor/frontend/pull/63). QA can use this exact revision for review replay. |
| Backend | Controlled `main` snapshot | Matches the 8 December assessment and the Marking Framework and UI/UX review pins. |
| Dataset builder | Controlled `master` snapshot | Matches the same three sources. The Exam 2 working snapshot has a separate content manifest. |
| Infrastructure | Controlled `main` snapshot | Matches the same three sources. A historical documentation worktree is outside the controlled baseline. |

The four controlled checkouts each had one registered worktree and no staged, unstaged or non-ignored untracked files at inspection. They are shallow snapshots. The tag `engineering-baseline-2026-12-12` resolves to the reviewed commit in each checkout. The protected inventory records the exact component SHAs and checkout locations for independent replay.

GitHub listed two open frontend drafts at inspection. [PR 63](https://github.com/K2AITutor/frontend/pull/63) is the Exam 1 review candidate. [PR 62](https://github.com/K2AITutor/frontend/pull/62) is separate historical work on route access. Live refs and open PRs for the other origins were unavailable in this inventory. The deployed product revisions remain unverified.

## Backups and legacy dispositions

| Evidence | Disposition |
| --- | --- |
| Marking Framework, VCAA Assessment and UI/UX archives | Both preserved copies of each archive match by SHA-256. Replay uses the pinned source and synthetic fixtures. |
| Repository snapshots, historical worktrees and candidate backups | Preserve the Git metadata, bundles, worktree differences and evidence in controlled storage. Selected backup files passed checksum verification. |
| Exam 2 working candidate | The content manifest matches the preserved 55-file snapshot. The material remains subject to review, rights and release controls. |
| Former task board | Preserve the pre-reset backup and its evidence. The historical snapshot records 15 Done, eight Cancelled, nine Backlog and one Blocked. The Done entries provide historical evidence. The Cancelled entries retain their replacement history. The earlier Backlog and Blocked entries remain historical references pending Product Owner direction. |

The protected inventory contains the backup locators, checksums and issue-level disposition register. Product Owner approval governs any further legacy cancellation.

## WP00 publication

Use the shared `docs/wp00-review` branch from the pinned documentation base. Verify the publisher, remote branch, review PR and automatic deployment controls before publishing. The Product Owner retains the merge and G0 decisions.

# WP03 student journeys

Open `index.html` in a current browser or serve this directory on loopback, which gives draft storage a stable origin.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the local prototype](http://127.0.0.1:8080). The questions, responses and marks are original synthetic display fixtures. The bundle runs independently of the application. Use a fresh browser profile or private window for a clean rehearsal. Drafts and submissions are local to that browser and origin.

## Walkthrough

This is revision 3 of the G0 design prototype. Start each test with a fresh browser context so it uses the current fixtures.

- From **Student dashboard**, open **Browse practice**, **Open Mathematical Methods**, and **Start topic practice**. Check the empty Probability path, then start Functions and equations. For Question 1, submit final answer `8` to see 0/2. Use **Try another response** for each of the three working samples below, with typed final `7` every time. Open **Next question** and enter final answer `19` on its own for 1/2. Check **My submissions** for all five attempts.
- Open **Exam 1 practice** and **Start timed exam**. With a keyboard, Tab through **Working**, **Final answer**, **Maths symbols** and actions. Enter working on several lines and type `0.330` in the final field. Enter in the final field leaves the response in place. Move to the next part and reload. The part position and both inputs should survive. Back on the first part, select part of the working, withdraw it, then restore it. Try Leave blank and undo. Open Finish & review, cancel with Escape and check that focus returns. Inspect the session and confirmation for disclosure.
- To rehearse adjudication, go to **Student dashboard**, expand **Prototype replay scenarios** and choose **Load Exam 1 review scenario**. This replaces the current synthetic Exam 1 draft. Choose **Finish & review**, then **Submit attempt**. The first submission is a simulated failure. Reload, check the draft and retry. In the pending review, Part 3 shows `dy/dx = 2x` as working with an empty typed final and 1/2 for finding the derivative. Expand **Prototype replay controls** and choose **Simulate review resolution**. Use a criterion evidence link, simulate a result load failure and retry. Reopen the review through My submissions. The pending view shows 2 confirmed marks and a null final total. The resolved view shows 4 of 8 marks. The blank part retains its null score.
- Open **Exam 2 practice** from Mathematical Methods. Visit `#exam-2/session` directly and check for the same release-disabled heading and message. Use **Back to Mathematical Methods**. Open the fictional example from the dashboard replay scenarios. Select option B in A1. In B1, use the graph or its data table and enter working `(11 − 5)/(4 − 2) = 3` and final answer `3`. Navigate back to A1, then submit and check the fictional results.
- In a new Exam 1 attempt, enter working `The two values are −4 and 4.` and final answer `−1, 7`. Submit and check 1a. The disputed slot shows Pending with zero confirmed marks and links to both active fields. In a separate attempt, select the entire working conclusion and choose **Withdraw selected working** before submitting. Check 1/3 for 1a, a credit link to the active final, and the preserved withdrawn span after reload.
- The replay injects a browser storage error after saving `0.320` and then entering `0.330`. Check **Retry submission**, the exact value held in the tab and the absence of a receipt or feedback until storage recovers. At the cutoff, the same failure opens a read-only recovery screen with the last committed input. A reload after a failed write can recover only the last locally saved draft and requires an explicit retry.
- The `review-save-retry` browser check forces local storage writes to fail while Review 1 is current. **Simulate review resolution** shows a focused error and **Retry review save**. Another failed retry leaves Review 1, 2 confirmed marks and the null final visible. Reload also shows Review 1. Restore writes and retry to see one transition to Review 2 at 4/8, on the same receipt and exact responses after reload.
- **Replay topic load failure** presents Retry loading question. **Replay timed expiry** starts a 20-second synthetic timer, then records the last committed fields and locks editing. The regular exam timer is 12 minutes in this demo.

### Question 1 working samples

| Working | Expected feedback |
| --- | --- |
| `6x = 42` then `x = 7` on the next line | 1/2 with one evidence link to the active typed final. |
| `6x/6 = 42/6` then `x = 7` on the next line | 2/2 with working credit for the explicit division. |
| `6 × 7 = 42. Since 6x is strictly increasing, 7 is the only solution.` | 2/2 with working credit for verification and uniqueness. |

## Automated replay

Use installed Playwright and Chromium. Axe is optional for a repeat and was present in the recorded run. No installation is required to open the prototype. The automated replay intercepts requests at a reserved origin and uses only bundled files.

```sh
export PLAYWRIGHT_MODULE=/path/to/installed/playwright
export CHROMIUM=/path/to/chrome
export AXE_PATH=/path/to/axe.min.js
node replay.cjs
```

This writes the row outcomes and screenshots under `evidence/`. The included `evidence/independent.cjs` is QA’s original probe script, unchanged. The designer reran it on this revision with `node evidence/independent.cjs .`. Independent QA accepted revision 2. Assessment independently replayed revision 3 and approved it for the synthetic prototype handover. The recorded run used Node 24.23.0, Playwright 1.65.2, Chromium 159.0.8154.6 and Axe 4.12.1. If the browser requires a separately provisioned library directory, set `LD_LIBRARY_PATH` to that location.

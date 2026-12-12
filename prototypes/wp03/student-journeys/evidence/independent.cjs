const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const root = path.resolve(process.argv[2]);
const origin = "https://vce66-qa.test";
const storageKey = "wp03-student-journeys-v1";
const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/prototype.js", ["prototype.js", "text/javascript"]],
  ["/scenarios.js", ["scenarios.js", "text/javascript"]],
  ["/fixtures.js", ["fixtures.js", "text/javascript"]]
]);

const button = (p, name) => p.getByRole("button", { name, exact: true });
const heading = (p, name) => p.getByRole("heading", { name, exact: true });
const read = p => p.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
const state = (p, id) => p.locator(`[data-part="${id}"]`);
const records = [];
async function run(browser, id, test) {
  const context = await browser.newContext({ viewport: { width: 320, height: 780 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const requests = [];
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    const file = files.get(url.pathname);
    if (url.origin !== origin || !file) return route.abort();
    requests.push(url.pathname);
    return route.fulfill({ path: path.join(root, file[0]), contentType: file[1] });
  });
  const p = await context.newPage();
  p.setDefaultTimeout(5000);
  const recorded = { id };
  records.push(recorded);
  try {
    await test(p, requests, observations => { recorded.observed = observations; });
    recorded.status = "PASS";
  } catch (error) {
    recorded.status = error instanceof assert.AssertionError ? "FAIL" : "ERROR";
    recorded.reason = error.message;
  } finally {
    await context.close();
  }
}
async function startExam(p) {
  await p.goto(origin + "/#exam-1");
  await button(p, "Start timed exam").click();
}
async function submitExam(p) {
  await button(p, "Finish & review").click();
  await button(p, "Submit attempt").press("Enter");
  await heading(p, "Exam results").waitFor();
}
const report = (part) => part.evaluate(element => ({
  score: element.dataset.score,
  visible: element.innerText,
  criterionLinks: Array.from(element.querySelectorAll("[data-evidence-link]"), link => link.getAttribute("href")),
  response: Array.from(element.querySelectorAll("pre"), evidence => evidence.textContent)
}));

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] });
  try {
    await run(browser, "QA01 acknowledgement during persistent local write failure", async (p, requests, observe) => {
      await startExam(p);
      await p.locator("#final").fill("0.320");
      await p.evaluate(() => {
        window.qaWrite = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException("QA simulated full storage", "QuotaExceededError"); };
      });
      await p.locator("#final").fill("0.330");
      const warning = await p.locator("#save-state").innerText();
      await button(p, "Finish & review").click();
      await button(p, "Submit attempt").press("Enter");
      await p.waitForFunction(() => location.hash.startsWith("#review/") ||
        Array.from(document.querySelectorAll("button")).some(control => control.textContent === "Retry submission") ||
        document.querySelector("#submission-error:not([hidden])"));
      const resultUrl = p.url();
      if (resultUrl.includes("#review/")) {
        await heading(p, "Exam results").waitFor();
        const shownFinal = (await report(state(p, "a"))).response[1];
        const readback = await read(p);
        await p.reload();
        await heading(p, "No submitted result here").waitFor();
        const afterReload = await p.locator("main h1").innerText();
        await p.goto(origin + "/#session/exam1");
        const resumedFinal = await p.locator("#final").inputValue();
        observe({ warning, resultUrl, shownFinal, storedSubmissions: readback.submissions.length, afterReload, resumedFinal, requestedFeedback: requests.includes("/fixtures.js") });
        assert.fail("The prototype showed results without a successful save.");
      }
      assert(!requests.includes("/fixtures.js"));
      assert.equal(await p.locator("#final").inputValue(), "0.330");
      await p.evaluate(() => { Storage.prototype.setItem = window.qaWrite; });
      await button(p, "Retry submission").click();
      const confirm = button(p, "Submit attempt");
      if (await confirm.isVisible()) await confirm.press("Enter");
      await heading(p, "Exam results").waitFor();
      const receipts = (await read(p)).submissions;
      assert.equal(receipts.length, 1);
      assert.equal(receipts[0].submitted.a.final, "0.330");
      observe({ warning, resultUrl, storedSubmissionsAfterRetry: receipts.length, saved: receipts[0].submitted.a.final });
    });
    await run(browser, "QA02 disputed final linked while both active conclusions remain", async (p, _, observe) => {
      await startExam(p);
      await p.locator("#working").fill("The two values are −4 and 4.");
      await p.locator("#final").fill("−1, 7");
      await submitExam(p);
      const detail = await report(state(p, "a"));
      observe(detail);
      assert.equal(detail.score, "null");
      assert.match(detail.visible, /No marks confirmed yet/, "The only credited slot is the contested conclusion, so confirmed credit should stay at zero in this fixture.");
    });
    await run(browser, "QA03 exact conflict repaired by withdrawing the sole conflicting span", async (p, _, observe) => {
      await startExam(p);
      const working = p.locator("#working");
      await working.fill("The two values are −4 and 4.");
      await p.locator("#final").fill("−1, 7");
      await working.evaluate(input => input.select());
      await button(p, "Withdraw selected working").click();
      await submitExam(p);
      const detail = await report(state(p, "a"));
      observe(detail);
      assert.equal(detail.score, "1", "After complete withdrawal of the sole disputed working, the clean final should show its independent fixture mark.");
    });
    await run(browser, "QA04 independent final credit and absent-method criterion", async (p, _, observe) => {
      await p.goto(origin + "/#topics");
      await button(p, "Start practice").click();
      await p.locator("#final").fill("7");
      await button(p, "Submit response").click();
      await heading(p, "Practice feedback").waitFor();
      const detail = await report(state(p, "p1"));
      const records = (await read(p)).submissions;
      observe({ ...detail, snapshotWorking: records[0].submitted.p1.working });
      assert.equal(detail.score, "1");
      assert.equal(records[0].submitted.p1.working, "");
      assert.deepEqual(detail.criterionLinks, ["#evidence-p1-final"]);
    });
    await run(browser, "QA05 accepted snapshot and credit across revision, reload and history", async (p, _, observe) => {
      await p.goto(origin);
      await p.getByText("Prototype replay scenarios", { exact: true }).click();
      await button(p, "Load Exam 1 review scenario").click();
      await button(p, "Finish & review").click();
      await button(p, "Submit attempt").click();
      await button(p, "Retry submission").click();
      await button(p, "Submit attempt").click();
      await heading(p, "Exam results").waitFor();
      const initial = (await read(p)).submissions[0];
      const initialAggregate = await p.locator("[data-review-total]").getAttribute("data-review-total");
      const counts = () => p.locator(".counts dd").allTextContents();
      const initialCounts = await counts();
      await p.getByText("Prototype replay controls", { exact: true }).click();
      await button(p, "Simulate review resolution").click();
      await p.locator('[data-review-total="4"]').waitFor();
      await p.reload();
      await p.locator('[data-review-total="4"]').waitFor();
      const results = (await read(p)).submissions;
      await p.goto(origin + "/#submissions");
      await p.getByRole("link", { name: `Open attempt ${initial.id}`, exact: true }).click();
      await p.locator('[data-review-total="4"]').waitFor();
      const finalCounts = await counts();
      const blank = await state(p, "c").getAttribute("data-score");
      observe({ initialAggregate, initialCounts, finalCounts, blank, initialRevision: initial.revision, finalRevision: results[0].revision, receipts: results.length });
      assert.equal(initialAggregate, "null");
      assert.deepEqual(initialCounts, ["2", "1", "1", "1"]);
      assert.deepEqual(finalCounts, ["3", "1", "1", "0"]);
      assert.equal(blank, "null");
      assert.equal(results.length, 1);
      assert.equal(results[0].revision, 2);
      assert.equal(results[0].questionRevision, initial.questionRevision);
      assert.deepEqual(results[0].submitted, initial.submitted);
    });
    await run(browser, "QA06 release-disabled Exam 2 direct session example", async (p, requests, observe) => {
      await p.goto(origin + "/#exam-2/session");
      const direct = await p.locator("main h1").innerText();
      const directAssets = requests.slice();
      await p.goto(origin + "/#exam-2");
      const entry = await p.locator("main h1").innerText();
      observe({ direct, entry, directAssets });
      assert.equal(direct, entry, "The direct Exam 2 session example should show the same unavailable gate as the entry.");
    });
    await run(browser, "QA07 timed draft resume keeps original cutoff and no clean-session feedback request", async (p, requests, observe) => {
      await startExam(p);
      await p.locator("#working").fill("Trace\n1/3 + x²");
      await p.locator("#final").fill("0.330");
      await button(p, "Next part").click();
      const initial = (await read(p)).drafts.exam1;
      await button(p, "Save & exit").click();
      await button(p, "Resume timed exam").click();
      await p.reload();
      const resumed = (await read(p)).drafts.exam1;
      const directReview = await p.goto(origin + "/#review/" + initial.id);
      await heading(p, "No submitted result here").waitFor();
      observe({ routeStatus: directReview?.status(), sameDraft: initial.id === resumed.id, sameCutoff: initial.cutoff === resumed.cutoff, position: resumed.index, responses: resumed.responses.a, requests });
      assert.equal(initial.id, resumed.id);
      assert.equal(initial.cutoff, resumed.cutoff);
      assert.equal(resumed.index, 1);
      assert.equal(resumed.responses.a.final, "0.330");
      assert(!requests.includes("/fixtures.js"));
    });
  } finally {
    console.log(JSON.stringify({ chromium: browser.version(), node: process.version, records }, null, 2));
    await browser.close();
  }
  if (records.some(record => record.status === "ERROR")) process.exitCode = 2;
  else if (records.some(record => record.status === "FAIL")) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 2; });

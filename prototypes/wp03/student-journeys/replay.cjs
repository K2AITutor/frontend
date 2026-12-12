const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const origin = "https://wp03-prototype.test";
const evidenceDir = path.join(__dirname, "evidence");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const records = [];
const faults = [];
const fixtureKey = "wp03-student-journeys-v1";
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 780 }];

async function record(id, context, check) {
  try {
    const observed = await check();
    records.push({ id, context, status: "PASS", observed });
  } catch (error) {
    records.push({ id, context, status: "FAIL", observed: error.message });
    faults.push(id);
  }
  console.log(JSON.stringify(records.at(-1)));
}

async function open(browser, viewport, colorScheme = "light", mobile = viewport.width < 500) {
  const context = await browser.newContext({ viewport, colorScheme, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
  const requests = [];
  const errors = [];
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    requests.push(url.pathname);
    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (url.origin !== origin || !["index.html", "styles.css", "prototype.js", "fixtures.js", "scenarios.js"].includes(file)) {
      await route.abort();
      return;
    }
    await route.fulfill({ path: path.join(__dirname, file), contentType: types[path.extname(file)] });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin);
  return { context, page, requests, errors };
}

const role = (page, name, label, exact = true) => page.getByRole(name, { name: label, exact });
const button = (page, label) => role(page, "button", label);
const heading = (page, label) => role(page, "heading", label);
const visible = async locator => { await locator.waitFor({ state: "visible" }); };
const text = async (page, value) => visible(page.getByText(value, { exact: true }).first());
const click = async (page, label) => button(page, label).click();
const take = async (page, name) => page.screenshot({ path: path.join(evidenceDir, name + ".png"), fullPage: true });
const field = (page, label) => role(page, "textbox", label, false);
const storage = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), fixtureKey);
const storagePart = async (page, kind, id) => (await storage(page)).drafts[kind].responses[id];
const focusId = page => page.evaluate(() => document.activeElement.id);
const failWrites = page => page.evaluate(() => {
  window.savePrototypeDraft = Storage.prototype.setItem;
  Storage.prototype.setItem = () => { throw new DOMException("Simulated full storage", "QuotaExceededError"); };
});
const restoreWrites = page => page.evaluate(() => { Storage.prototype.setItem = window.savePrototypeDraft; });
const nav = (page, route) => page.goto(origin + "/#" + route);

async function methods(page, device) {
  const start = role(page, "link", "Browse practice");
  if (device === "keyboard") {
    await start.focus();
    await page.keyboard.press("Enter");
    const subject = role(page, "link", "Open Mathematical Methods");
    await subject.focus();
    await page.keyboard.press("Enter");
  } else {
    const action = device === "touch" ? "tap" : "click";
    await start[action]();
    await role(page, "link", "Open Mathematical Methods")[action]();
  }
  await visible(heading(page, "Mathematical Methods"));
}

async function openTimed(page) {
  await nav(page, "exam-1");
  await click(page, "Start timed exam");
  await visible(field(page, "Working"));
}

async function proofGeometry(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const fields = [document.querySelector("#working"), document.querySelector("#final")];
    const clipped = [];
    for (const item of document.querySelectorAll("main button, main input, main textarea, main .card, main nav")) {
      const r = item.getBoundingClientRect();
      if (r.width && (r.left < -1 || r.right > doc.clientWidth + 1)) clipped.push(item.textContent.trim() || item.id);
    }
    const scrollers = Array.from(document.querySelectorAll("main *")).filter(item => {
      if (fields.includes(item)) return false;
      const style = getComputedStyle(item);
      const overflowsX = /auto|scroll/.test(style.overflowX) && item.scrollWidth > item.clientWidth + 1;
      const overflowsY = /auto|scroll/.test(style.overflowY) && item.scrollHeight > item.clientHeight + 1;
      return overflowsX || overflowsY;
    }).map(item => item.tagName);
    return { vw: doc.clientWidth, scroll: doc.scrollWidth, clipped, scrollers, inputs: fields.map(item => item.getBoundingClientRect().width) };
  });
}

async function axe(page) {
  if (!process.env.AXE_PATH) return null;
  await page.addScriptTag({ path: process.env.AXE_PATH });
  return page.evaluate(async () => window.axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } })
    .then(result => ({ violations: result.violations.map(item => item.id), axe: result.testEngine.version })));
}

async function suites(browser) {
  for (const [index, viewport] of viewports.entries()) {
    const scheme = index === 1 ? "dark" : "light";
    const device = ["keyboard", "pointer", "touch"][index];
    const { page, context, errors } = await open(browser, viewport, scheme);
    await record(`nav-${viewport.width}`, `${viewport.width} × ${viewport.height} ${device}, dashboard → methods → topic selector → methods return`, async () => {
      await methods(page, device);
      await role(page, "link", "Start topic practice")[device === "touch" ? "tap" : "click"]();
      await visible(heading(page, "Choose a topic"));
      await page.goBack();
      await visible(heading(page, "Mathematical Methods"));
      await page.goForward();
      await visible(heading(page, "Choose a topic"));
      await role(page, "link", "Back to Mathematical Methods").click();
      await visible(heading(page, "Mathematical Methods"));
      if (index === 0) await take(page, "methods-desktop");
      return "Cold entry, browser back/forward and warm return reached the named destinations.";
    });
    if (index === 2) await record("drawer", "320 × 780, keyboard", async () => {
      await button(page, "Menu").focus();
      await page.keyboard.press("Enter");
      const menu = role(page, "dialog", "Student menu");
      await visible(menu);
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Dashboard");
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press("Tab");
        // Chromium can cycle through browser chrome, returning focus to the dialog on the next Tab.
        assert(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest("#student-menu"))));
      }
      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "hidden" });
      assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Menu");
      await click(page, "Menu");
      await role(menu, "link", "Practice").click();
      await menu.waitFor({ state: "hidden" });
      await visible(heading(page, "Practice"));
      assert.equal(await page.evaluate(() => document.activeElement.tagName), "H1");
      await take(page, "dashboard-mobile");
      return "Named native dialog contained page focus, Escape returned focus and Practice closed the menu.";
    });
    await record(`layout-${viewport.width}`, `${viewport.width} × ${viewport.height} ${scheme} · Exam 1`, async () => {
      await openTimed(page);
      await page.locator("#working").fill("Let x ≤ −2.\n" + "1/3 + x^2 = ".repeat(40));
      await page.locator("#final").fill("[0, 1) ∪ (3, ∞)");
      await page.getByText("Maths symbols", { exact: true }).click();
      await click(page, "Insert less than or equal to");
      assert.equal(await page.locator("#final").inputValue(), "[0, 1) ∪ (3, ∞)≤");
      assert.equal(await focusId(page), "final");
      assert.equal(await page.locator("#progress").getAttribute("max"), "5");
      const geometry = await proofGeometry(page);
      assert.equal(geometry.vw, geometry.scroll);
      assert.deepEqual(geometry.clipped, []);
      assert.deepEqual(geometry.scrollers, []);
      assert.equal(errors.length, 0);
      const scan = await axe(page);
      if (scan) assert.deepEqual(scan.violations, []);
      await take(page, `exam1-${viewport.width}-${scheme}`);
      return { ...geometry, scan, controls: "Named Working, Final answer and progress. Symbol inserted at the caret." };
    });
    if (index === 0 || index === 2) await record(`contrast-${viewport.width}`, `${viewport.width} × ${viewport.height} · Exam 1 · light and dark`, async () => {
      const ratios = {};
      for (const colorScheme of ["light", "dark"]) {
        await page.emulateMedia({ colorScheme });
        ratios[colorScheme] = await page.evaluate(() => {
          const channels = color => color.match(/[\d.]+/g).map(value => Number(value) / 255);
          const luminance = color => channels(color).slice(0, 3).map(value =>
            value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
            .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
          return [".prompt", ".math", "label[for='working']", "#final-help"].map(selector => {
            const element = document.querySelector(selector);
            let parent = element;
            while (getComputedStyle(parent).backgroundColor === "rgba(0, 0, 0, 0)") parent = parent.parentElement;
            const pair = [luminance(getComputedStyle(element).color), luminance(getComputedStyle(parent).backgroundColor)].sort((a,b) => b-a);
            return [selector, Number(((pair[0] + 0.05) / (pair[1] + 0.05)).toFixed(2))];
          });
        });
        assert(ratios[colorScheme].every(([, contrast]) => contrast >= 4.5));
      }
      return ratios;
    });
    await context.close();
  }

  const { page, context, requests, errors } = await open(browser, viewports[2], "dark");
  await record("entry-raw", "320 × 780 · keyboard, paste-like insertion, composition event", async () => {
    await openTimed(page);
    await field(page, "Working").focus();
    await page.keyboard.type("thinking");
    await page.keyboard.press("Enter");
    await page.keyboard.insertText(" x ≤ −2 ");
    await page.keyboard.press("Tab");
    assert.equal(await focusId(page), "final");
    const samples = [" 3/2 ", " 2X**2 ", "[0, 1) ∪ (3, ∞)", "x = −1", "7, −1", "x²/2 + C", "0.330"];
    for (const value of samples) {
      await page.locator("#final").fill(value);
      assert.equal((await storagePart(page, "exam1", "a")).final, value);
    }
    await page.keyboard.press("Enter");
    assert.equal((await storage(page)).submissions.length, 0);
    await page.locator("#final").evaluate(input => {
      input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      input.value = "変";
      input.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
    });
    assert.equal((await storagePart(page, "exam1", "a")).final, "0.330");
    await click(page, "Next part");
    assert.equal((await storage(page)).drafts.exam1.index, 0);
    await page.locator("#final").evaluate(input => input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true })));
    assert.equal((await storagePart(page, "exam1", "a")).final, "変");
    await page.locator("#final").fill("0.330");
    await click(page, "Next part");
    assert.equal(await focusId(page), "question-title");
    await page.reload();
    await visible(heading(page, "Evaluate the function"));
    await click(page, "Previous part");
    assert.equal(await page.locator("#working").inputValue(), "thinking\n x ≤ −2 ");
    assert.equal(await page.locator("#final").inputValue(), "0.330");
    return "Exact inputs, including notation, Unicode, whitespace and precision, survived. Simulated composition blocked navigation until commit. Part position resumed.";
  });
  await record("withdrawal-blank", "320 × 780 · pointer selection, keyboard and reload", async () => {
    await page.locator("#working").fill("keep\nwithdraw me");
    await page.locator("#working").evaluate(input => input.setSelectionRange(5, input.value.length));
    await click(page, "Withdraw selected working");
    assert.equal(await page.locator("#working").inputValue(), "keep\n");
    assert.equal((await storagePart(page, "exam1", "a")).withdrawn[0].text, "withdraw me");
    await page.reload();
    await click(page, "Restore withdrawn working");
    assert.equal(await page.locator("#working").inputValue(), "keep\nwithdraw me");
    await click(page, "Leave blank");
    await click(page, "Clear and leave blank");
    await text(page, "Left blank");
    await page.reload();
    await click(page, "Undo leave blank");
    assert.equal(await page.locator("#final").inputValue(), "0.330");
    assert.equal(await page.locator("#working").inputValue(), "keep\nwithdraw me");
    return "Only the selected span was withdrawn. Restore and explicit blank undo survived reload.";
  });
  await record("timed-guard", "320 × 780 · keyboard confirmation, direct review and timed payload", async () => {
    const prompts = /hint|worked solution|criterion feedback|marking pending/i;
    assert(!prompts.test(await page.locator("main").innerText()));
    await click(page, "Finish & review");
    const dialog = role(page, "dialog", "Submit timed attempt?");
    await visible(dialog);
    assert(!prompts.test(await dialog.innerText()));
    assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), "Keep editing");
    await page.keyboard.press("Escape");
    assert.equal(await focusId(page), "finish");
    const id = (await storage(page)).drafts.exam1.id;
    await nav(page, `review/${id}`);
    await visible(heading(page, "No submitted result here"));
    assert(!requests.includes("/fixtures.js"));
    assert(!requests.includes("/scenarios.js"));
    await nav(page, "session/exam1");
    assert.equal(await page.locator("#final").inputValue(), "0.330");
    return "No timed hints, criterion feedback or worked solutions in the visible flow. Unsubmitted review loaded no feedback script.";
  });
  await record("exam-retry", "320 × 780 · scenario, confirmation error, reload and retry", async () => {
    await nav(page, "dashboard");
    await text(page, "Prototype replay scenarios");
    await page.getByText("Prototype replay scenarios", { exact: true }).click();
    await click(page, "Load Exam 1 review scenario");
    await visible(field(page, "Working"));
    const snapshot = (await storage(page)).drafts.exam1;
    await click(page, "Finish & review");
    await click(page, "Submit attempt");
    await visible(role(page, "alert", "", false));
    assert.equal(await focusId(page), "submission-error");
    await page.reload();
    await visible(button(page, "Retry submission"));
    assert.equal(await page.locator("#final").inputValue(), "−1, 7");
    assert.deepEqual((await storage(page)).drafts.exam1.responses, snapshot.responses);
    await click(page, "Retry submission");
    const summary = await role(page, "dialog", "Submit timed attempt?").innerText();
    for (const state of ["Working and final answer", "Final answer only", "Left blank", "Response withdrawn", "Working only"]) assert(summary.includes(state));
    await click(page, "Submit attempt");
    await visible(heading(page, "Exam results"));
    assert.equal((await storage(page)).submissions.length, 1);
    return "First send failed before recording. Exact draft and response summary persisted. Retry created one accepted snapshot.";
  });
  await record("ledger", "320 × 780 · pending then resolved, results retry and saved review", async () => {
    assert.equal(await page.locator("[data-review-total]").getAttribute("data-review-total"), "null");
    await text(page, "2 confirmed marks so far");
    const scores = async () => page.locator("[data-score]").evaluateAll(nodes => nodes.map(node => [node.dataset.part, node.dataset.score]));
    assert.deepEqual(await scores(), [["a", "null"], ["b", "0"], ["c", "null"], ["d", "0"], ["e", "1"]]);
    const a = page.locator('[data-part="a"]');
    const part3 = page.locator('[data-part="e"]');
    const [receipt] = (await storage(page)).submissions;
    assert.equal(receipt.submitted.e.working, "dy/dx = 2x");
    assert.equal(receipt.submitted.e.final, "");
    assert.equal(await part3.locator("li").count(), 1);
    await text(part3, "Find the derivative");
    await role(part3, "link", "View working evidence").click();
    assert.equal(await focusId(page), "evidence-e-working");
    await text(part3, "dy/dx = 2x");
    assert.equal(await role(part3, "link", "View final answer evidence").count(), 0);
    await role(a, "link", "View final answer evidence").click();
    assert.equal(await focusId(page), "evidence-a-final");
    await take(page, "exam1-pending");
    await page.getByText("Prototype replay controls", { exact: true }).click();
    await click(page, "Simulate review resolution");
    await text(page, "4 of 8 marks");
    assert.deepEqual(await scores(), [["a", "3"], ["b", "0"], ["c", "null"], ["d", "0"], ["e", "1"]]);
    assert.equal(await a.locator("li").count(), 3);
    await text(a, "Interpret the absolute value as distance from 3");
    await page.getByText("Prototype replay controls", { exact: true }).click();
    await click(page, "Simulate result load failure");
    await visible(heading(page, "Results unavailable"));
    assert.equal(await page.locator("[data-review-total]").count(), 0);
    await click(page, "Retry loading results");
    await text(page, "4 of 8 marks");
    await page.reload();
    await text(page, "4 of 8 marks");
    await take(page, "exam1-resolved");
    const submissions = role(page.locator("main"), "link", "My submissions");
    await submissions.click();
    const [{ id, revision }] = (await storage(page)).submissions;
    assert.equal(revision, 2);
    await role(page, "link", `Open attempt ${id}`).click();
    await text(page, "4 of 8 marks");
    assert.deepEqual(errors, []);
    return "Initial total null with 2 confirmed. Part 3 earned derivative-only credit with an empty final field. Resolved total 4/8 and part/criterion values reconciled. Unavailable view displayed no result; retry and saved review retained revision 2.";
  });
  await context.close();

  const reviewSave = await open(browser, viewports[2]);
  await record("review-save-retry", "320 × 780 · continuing review write failure, reload and recovery", async () => {
    const p = reviewSave.page;
    const replayControls = p.getByText("Prototype replay controls", { exact: true });
    const saveError = p.locator("#review-save-error");
    const aggregate = p.locator("[data-review-total]");
    await p.getByText("Prototype replay scenarios", { exact: true }).click();
    await click(p, "Load Exam 1 review scenario");
    await click(p, "Finish & review");
    await click(p, "Submit attempt");
    await click(p, "Retry submission");
    await click(p, "Submit attempt");
    await text(p, "2 confirmed marks so far");
    const pending = await storage(p);
    const [receipt] = pending.submissions;
    const receiptUrl = p.url();
    const assertPending = async () => {
      await text(p, `Attempt ${receipt.id} · Review 1`);
      await text(p, "2 confirmed marks so far");
      assert.equal(await aggregate.getAttribute("data-review-total"), "null");
      assert.deepEqual(await storage(p), pending);
    };
    await replayControls.click();
    await failWrites(p);
    await click(p, "Simulate review resolution");
    await visible(saveError);
    assert.equal(await focusId(p), "review-save-error");
    await assertPending();
    await take(p, "exam1-review-save-error");
    await click(p, "Retry review save");
    await visible(saveError);
    await assertPending();
    await p.reload();
    await assertPending();
    await replayControls.click();
    await failWrites(p);
    await click(p, "Simulate review resolution");
    await visible(saveError);
    await restoreWrites(p);
    await click(p, "Retry review save");
    await text(p, "4 of 8 marks");
    await text(p, `Attempt ${receipt.id} · Review 2`);
    const resolved = { ...pending, submissions: [{ ...receipt, revision: 2, resolved: true }] };
    assert.deepEqual(await storage(p), resolved);
    assert.equal(p.url(), receiptUrl);
    await p.reload();
    await text(p, "4 of 8 marks");
    await text(p, `Attempt ${receipt.id} · Review 2`);
    assert.equal(p.url(), receiptUrl);
    assert.deepEqual(await storage(p), resolved);
    assert.equal(await saveError.count(), 0);
    await replayControls.click();
    assert.equal(await button(p, "Simulate review resolution").count(), 0);
    assert.deepEqual(reviewSave.errors, []);
    return "A continuing failed save preserved Review 1 and its null final in the tab and after reload. Recovery saved exactly Review 2 at 4/8 on the same receipt and unchanged response snapshot, stable after reload.";
  });
  await reviewSave.context.close();

  const practice = await open(browser, viewports[0]);
  await record("practice", "1440 × 900 · topic empty, load retry, zero, two methods, final-only controls and next", async () => {
    const p = practice.page;
    await nav(p, "topics");
    await role(p, "link", "View topic availability").click();
    await visible(heading(p, "No questions available"));
    await nav(p, "dashboard");
    await p.getByText("Prototype replay scenarios", { exact: true }).click();
    await click(p, "Replay topic load failure");
    await visible(heading(p, "Question unavailable"));
    await click(p, "Retry loading question");
    await p.locator("#final").fill("8");
    await click(p, "Submit response");
    await text(p, "0 of 2 marks");
    await p.getByText("Worked solution", { exact: true }).click();
    await text(p, "Divide both sides by 6 to obtain x = 7.");
    const submitQ1 = async working => {
      await click(p, "Try another response");
      await p.locator("#working").fill(working);
      await p.locator("#final").fill("7");
      await click(p, "Submit response");
    };
    const q1 = p.locator('[data-part="p1"]');
    await submitQ1("6x = 42\nx = 7");
    await text(p, "1 of 2 marks");
    assert.equal(await q1.locator("li").count(), 1);
    assert.equal(await role(q1, "link", "View working evidence").count(), 0);
    await role(q1, "link", "View final answer evidence").click();
    assert.equal(await focusId(p), "evidence-p1-final");
    await text(q1, "7");
    await submitQ1("6x/6 = 42/6\nx = 7");
    await text(p, "2 of 2 marks");
    await text(q1, "Divide both sides by 6");
    await submitQ1("6 × 7 = 42. Since 6x is strictly increasing, 7 is the only solution.");
    await text(p, "2 of 2 marks");
    assert.equal(await q1.locator("li").count(), 2);
    await text(q1, "Verify the solution and show uniqueness");
    await role(q1, "link", "View working evidence").click();
    assert.equal(await focusId(p), "evidence-p1-working");
    await take(p, "topic-alternative");
    await click(p, "Next question");
    await visible(heading(p, "Evaluate a function"));
    await p.locator("#final").fill("19");
    await click(p, "Submit response");
    await text(p, "1 of 2 marks");
    assert.equal(await p.locator("article li").count(), 1);
    assert.equal((await storage(p)).submissions.length, 5);
    await take(p, "topic-feedback");
    await nav(p, "review/9999");
    await visible(heading(p, "No submitted result here"));
    return "Empty topic and unavailable state recovered. Q1 wrong final earned 0/2. Repeating the prompt and giving the conclusion earned only 1/2 from the active typed final. Explicit division and verification with uniqueness each earned 2/2. Q2 final-only earned 1/2. All five submissions persisted as separate attempts.";
  });
  await practice.context.close();

  const future = await open(browser, viewports[1], "light");
  await record("exam2", "390 × 844 · emulated touch, released gate and fictional A/B", async () => {
    const p = future.page;
    await nav(p, "methods");
    await role(p, "link", "Exam 2 practice").tap();
    await text(p, "Exam 2 practice is still being validated and is not enabled for this release.");
    assert.equal(await role(p, "button", /start/i, false).count(), 0);
    await take(p, "exam2-release");
    await nav(p, "exam-2/session");
    await visible(heading(p, "Examination 2 practice"));
    await text(p, "Exam 2 practice is still being validated and is not enabled for this release.");
    assert.equal(await p.locator("main input, main textarea, main canvas").count(), 0);
    assert(!future.requests.includes("/fixtures.js") && !future.requests.includes("/scenarios.js"));
    await role(p, "link", "Back to Mathematical Methods").tap();
    await visible(heading(p, "Mathematical Methods"));
    await nav(p, "future-brief");
    await click(p, "Start fictional flow");
    await visible(heading(p, "Fictional Exam 2 · Future flow"));
    await role(p, "radio", "B. 5").check();
    await click(p, "Next part");
    await visible(role(p, "table", "Input and output data"));
    assert.equal(await p.locator("canvas").count(), 1);
    await p.locator("#working").fill("(11 − 5)/(4 − 2) = 3");
    await p.locator("#final").fill("3");
    await click(p, "Previous part");
    assert(await role(p, "radio", "B. 5").isChecked());
    await click(p, "Next part");
    await take(p, "exam2-fictional");
    await click(p, "Finish & review");
    await click(p, "Submit attempt");
    await visible(heading(p, "Fictional Exam 2 · Exam results"));
    await text(p, "3 of 3 marks");
    return "Both the entry and direct session showed the release gate and the direct session returned to Methods. The separate fictional A/B flow saved selection and typed evidence and showed synthetic 3/3.";
  });
  await future.context.close();

  const expiry = await open(browser, viewports[0]);
  await record("expiry", "1440 × 900 · controlled browser clock and unfinished composition", async () => {
    const p = expiry.page;
    await p.clock.install();
    await p.getByText("Prototype replay scenarios", { exact: true }).click();
    await click(p, "Replay timed expiry");
    await p.locator("#final").fill("0.330");
    await p.locator("#final").evaluate(input => {
      input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      input.value = "unfinished";
      input.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
    });
    await p.clock.fastForward(21000);
    await visible(heading(p, "Exam results"));
    const { submissions: [result], drafts } = await storage(p);
    assert(result.expired);
    assert.equal(result.submitted.a.final, "0.330");
    assert.equal(drafts.exam1, undefined);
    await nav(p, "session/exam1");
    await visible(heading(p, "No draft to resume"));
    return "Expiry submitted last committed text, left out the simulated unfinished composition and locked the attempt.";
  });
  await expiry.context.close();
  const boundary = await open(browser, viewports[2], "dark");
  await record("evidence-boundaries", "320 × 780 · active conflict, unknown notation, irrelevance and untouched", async () => {
    const p = boundary.page;
    await openTimed(p);
    await p.locator("#working").fill("The two values are −4 and 4.");
    await p.locator("#final").fill("−1, 7");
    await click(p, "Next part");
    await p.locator("#final").fill("x=1±(");
    await click(p, "Next part");
    await p.locator("#working").fill("I like tea");
    await click(p, "Finish & review");
    await click(p, "Submit attempt");
    await visible(heading(p, "Exam results"));
    const a = p.locator('[data-part="a"]');
    const b = p.locator('[data-part="b"]');
    const c = p.locator('[data-part="c"]');
    const d = p.locator('[data-part="d"]');
    await visible(a.getByText("The working and typed final give different conclusions.", { exact: false }));
    await visible(a.getByText("No marks confirmed yet", { exact: true }));
    await visible(a.getByText("Give both solutions", { exact: true }));
    await visible(a.getByText("Pending", { exact: true }));
    await visible(p.locator('[data-review-total="null"]'));
    await role(a, "link", "View working evidence").click();
    assert.equal(await focusId(p), "evidence-a-working");
    await visible(a.getByText("The two values are −4 and 4.", { exact: true }));
    await role(a, "link", "View final answer evidence").click();
    assert.equal(await focusId(p), "evidence-a-final");
    await visible(a.getByText("−1, 7", { exact: true }));
    await take(p, "exam1-conflict");
    await visible(b.getByText("No marks confirmed yet", { exact: true }));
    await visible(c.getByText("No assessable attempt recorded", { exact: true }));
    await visible(d.getByText("No response", { exact: true }));
    for (const part of [a, b, c, d]) assert.equal(await part.getAttribute("data-score"), "null");
    return "The disputed slot was pending with both evidence links, zero confirmed marks and null part and paper scores. Unfinished notation stayed pending. Irrelevant and untouched inputs had distinct labels.";
  });
  await boundary.context.close();

  const repaired = await open(browser, viewports[2]);
  await record("conflict-withdrawal", "320 × 780 · exact repair and reload", async () => {
    const p = repaired.page;
    await openTimed(p);
    const working = "The two values are −4 and 4.";
    await p.locator("#working").fill(working);
    await p.locator("#final").fill("−1, 7");
    await p.locator("#working").evaluate(input => input.select());
    await click(p, "Withdraw selected working");
    await click(p, "Finish & review");
    await click(p, "Submit attempt");
    await visible(heading(p, "Exam results"));
    const [receipt] = (await storage(p)).submissions;
    assert.equal(receipt.submitted.a.working, "");
    assert.equal(receipt.submitted.a.final, "−1, 7");
    assert.equal(receipt.submitted.a.withdrawn.length, 1);
    const [span] = receipt.submitted.a.withdrawn;
    assert(span.id);
    assert.deepEqual([span.field, span.text, span.start], ["working", working, 0]);
    await p.reload();
    const part = p.locator('[data-part="a"][data-score="1"]');
    await visible(part.getByText("1 of 3 marks", { exact: true }));
    assert.deepEqual(await part.locator("[data-evidence-link]").evaluateAll(links => links.map(link => link.hash)),
      ["#evidence-a-final"]);
    await role(part, "link", "View final answer evidence").click();
    assert.equal(await focusId(p), "evidence-a-final");
    await visible(part.getByText(working, { exact: true }));
    await visible(part.getByText("Withdrawn working", { exact: true }));
    await visible(p.locator('[data-review-total="1"]'));
    assert.deepEqual((await storage(p)).submissions, [receipt]);
    await take(p, "exam1-conflict-repaired");
    return "Explicit withdrawal resolved 1a to 1/3 with only active final credit. The withdrawn span, its ID, the review and the receipt survived reload.";
  });
  await repaired.context.close();

  const failedSave = await open(browser, viewports[2]);
  await record("local-save-error", "320 × 780 · interrupted browser storage", async () => {
    const p = failedSave.page;
    await openTimed(p);
    await failWrites(p);
    await p.locator("#final").fill("0.330");
    await visible(p.locator("#save-state").getByText("Draft changes are held in this tab only.", { exact: false }));
    assert.equal(await p.locator("#final").inputValue(), "0.330");
    await restoreWrites(p);
    await click(p, "Next part");
    await p.reload();
    await click(p, "Previous part");
    assert.equal(await p.locator("#final").inputValue(), "0.330");
    return "Storage failure stayed visible with text intact. A subsequent safe navigation committed it; reload recovered the value.";
  });
  await failedSave.context.close();

  const failedDelivery = await open(browser, viewports[2]);
  await record("submission-storage-retry", "320 × 780 · timed confirmation with continuing storage failure", async () => {
    const p = failedDelivery.page;
    await openTimed(p);
    await p.locator("#final").fill("0.320");
    const original = (await storage(p)).drafts.exam1;
    await failWrites(p);
    await p.locator("#final").fill("0.330");
    await click(p, "Finish & review");
    await click(p, "Submit attempt");
    await visible(p.locator("#submission-error"));
    assert.equal(await focusId(p), "submission-error");
    assert.equal(await p.locator("#final").inputValue(), "0.330");
    assert.deepEqual((await storage(p)).submissions, []);
    assert.equal((await storage(p)).drafts.exam1.responses.a.final, "0.320");
    await nav(p, "review/" + original.id);
    await visible(heading(p, "No submitted result here"));
    assert(!failedDelivery.requests.includes("/fixtures.js"));
    await nav(p, "session/exam1");
    assert.equal(await p.locator("#final").inputValue(), "0.330");
    await restoreWrites(p);
    await click(p, "Retry submission");
    await click(p, "Submit attempt");
    await visible(heading(p, "Exam results"));
    const [receipt] = (await storage(p)).submissions;
    assert.equal(receipt.id, original.id);
    assert.equal(receipt.draftRevision, original.revision + 1);
    assert.equal(receipt.submitted.a.final, "0.330");
    await p.reload();
    await visible(heading(p, "Exam results"));
    assert.deepEqual((await storage(p)).submissions, [receipt]);
    return "An ongoing write failure retained 0.330 in the tab, kept review and feedback gated and created no receipt. Retry saved the exact revision once and reload returned that receipt.";
  });
  await failedDelivery.context.close();

  const failedExpiry = await open(browser, viewports[2]);
  await record("expiry-storage-retry", "320 × 780 · cutoff during continuing storage failure", async () => {
    const p = failedExpiry.page;
    await p.clock.install();
    await p.getByText("Prototype replay scenarios", { exact: true }).click();
    await click(p, "Replay timed expiry");
    await p.locator("#final").fill("0.320");
    const original = (await storage(p)).drafts.exam1;
    await failWrites(p);
    await p.locator("#final").fill("0.330");
    await p.locator("#final").evaluate(input => {
      input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      input.value = "unfinished";
      input.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
    });
    await p.clock.fastForward(21000);
    await visible(heading(p, "Exam 1 · Timed · Time expired"));
    await visible(p.locator("#submission-error"));
    assert.equal(await focusId(p), "submission-error");
    assert.equal(await p.locator("#final, #working").count(), 0);
    assert.equal(await p.locator("#evidence-a-final pre").textContent(), "0.330");
    await click(p, "Retry submission");
    await visible(p.locator("#submission-error"));
    await nav(p, "review/" + original.id);
    await visible(heading(p, "No submitted result here"));
    assert.deepEqual((await storage(p)).submissions, []);
    assert(!failedExpiry.requests.includes("/fixtures.js"));
    await nav(p, "session/exam1");
    await take(p, "exam1-cutoff-recovery");
    await restoreWrites(p);
    await click(p, "Retry submission");
    await visible(heading(p, "Exam results"));
    const [receipt] = (await storage(p)).submissions;
    assert.equal(receipt.id, original.id);
    assert.equal(receipt.expired, true);
    assert.equal(receipt.submitted.a.final, "0.330");
    await p.reload();
    await visible(heading(p, "Exam results"));
    assert.deepEqual((await storage(p)).submissions, [receipt]);
    return "Cutoff locked the last committed value and excluded unfinished composition. Failed retry kept review and feedback gated. Recovery recorded one expired receipt with 0.330, stable after reload.";
  });
  await failedExpiry.context.close();

  const overdueResume = await open(browser, viewports[2]);
  await record("expiry-resume-review", "320 × 780 · reopen an overdue saved draft", async () => {
    const p = overdueResume.page;
    await p.clock.install();
    await p.getByText("Prototype replay scenarios", { exact: true }).click();
    await click(p, "Replay timed expiry");
    await p.locator("#final").fill("0.320");
    await failWrites(p);
    await p.locator("#final").fill("0.330");
    await p.clock.fastForward(21000);
    await visible(heading(p, "Exam 1 · Timed · Time expired"));
    await p.reload();
    await visible(heading(p, "Exam 1 · Timed · Time expired"));
    await text(p, "The last draft saved in this browser is available below.");
    assert.equal(await p.locator("#evidence-a-final pre").textContent(), "0.320");
    assert.deepEqual((await storage(p)).submissions, []);
    assert(!overdueResume.requests.includes("/fixtures.js"));
    await click(p, "Retry submission");
    await visible(heading(p, "Exam results"));
    const receipts = (await storage(p)).submissions;
    assert.equal(receipts.length, 1);
    assert.equal(receipts[0].submitted.a.final, "0.320");
    return "Reload exposed the last browser-saved draft for explicit retry. The earlier value was visible and no automatic receipt or feedback appeared.";
  });
  await overdueResume.context.close();

  const clean = await open(browser, viewports[0]);
  await record("isolation", "1440 × 900 · fresh browser context", async () => {
    await nav(clean.page, "review/1");
    await visible(heading(clean.page, "No submitted result here"));
    assert(!clean.requests.includes("/fixtures.js"));
    return "Fresh context had no attempt and loaded no feedback.";
  });
  await clean.context.close();
}

(async () => {
  fs.mkdirSync(evidenceDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ["--no-sandbox"] });
  try {
    await suites(browser);
  } finally {
    fs.writeFileSync(path.join(evidenceDir, "results.json"), JSON.stringify({ chromium: browser.version(), node: process.version, records }, null, 2));
    await browser.close();
  }
  if (faults.length) {
    console.error("Failed replay rows:", faults);
    process.exitCode = 1;
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

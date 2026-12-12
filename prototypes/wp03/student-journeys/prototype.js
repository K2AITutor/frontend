"use strict";

const main = document.querySelector("main");
const dialog = document.querySelector("#confirmation");
const menu = document.querySelector("#student-menu");
const menuButton = document.querySelector(".menu-button");
menuButton.addEventListener("click", () => {
  if (!preventDuringComposition()) menu.showModal();
});
menu.addEventListener("click", event => {
  if (!event.target.closest("[data-close-menu], a")) return;
  menu.close();
});
const storageKey = "wp03-student-journeys-v1";
const empty = () => ({ working: "", final: "", choice: "", withdrawn: [], blank: false });
const question = (id, part, title, ask, math, cap, extra = {}) => ({ id, part, title, ask, math, cap, ...extra });
const papers = {
  practice: { title: "Topic practice", parts: [
    question("p1", "Question 1", "Solve a linear equation", "Find the value of x.", "6x = 42", 2),
    question("p2", "Question 2", "Evaluate a function", "Find f(5).", "f(x) = 3x + 4", 2)
  ] },
  exam1: { title: "Exam 1 · Timed", minutes: 12, parts: [
    question("a", "1a", "Find the solutions", "Find both real values of x.", "|x − 3| = 4", 3),
    question("b", "1b", "Evaluate the function", "Find g(2).", "g(x) = x² + 2", 1),
    question("c", "2a", "Describe the domain", "Give the real domain of h in interval notation.", "h(x) = √(x + 5)", 1),
    question("d", "2b", "Evaluate the function", "Find h(4), using the definition in Part 2a.", "h(x) = √(x + 5)", 1),
    question("e", "3", "Find the gradient", "Find the gradient at x = 3.", "y = x²", 2)
  ] },
  future: { title: "Fictional Exam 2 · Future flow", minutes: 8, parts: [
    question("mcq", "A1", "Read a function value", "Select the value of f(2).", "f(x) = 2x + 1", 1,
      { options: ["3", "5", "7", "9"] }),
    question("table", "B1", "Find the rate of change", "The plotted points lie on a straight line. Use the graph or data table to find its gradient.", "", 2,
      { table: true })
  ] }
};

const fresh = () => ({ drafts: {}, submissions: [], next: 1 });
let db = fresh();
let storageMessage = "";
try {
  const prior = localStorage.getItem(storageKey);
  if (prior) db = JSON.parse(prior);
} catch {
  storageMessage = "Saved data is unavailable here. Keep this tab open to retain your current draft.";
}
const save = (nextDb = db, reportDraftError = true) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(nextDb));
    storageMessage = "";
    return true;
  } catch {
    if (reportDraftError) storageMessage = "Draft changes are held in this tab only. Reloading may lose them.";
    return false;
  }
};
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const url = () => location.hash.slice(1) || "dashboard";
const go = route => {
  if (url() === route) render();
  else location.hash = route;
};
const link = (route, label, primary = false) =>
  `<a class="button ${primary ? "primary" : ""}" href="#${route}">${label}</a>`;
const button = (action, label, extra = "") =>
  `<button type="button" data-do="${action}" ${extra}>${label}</button>`;
const intro = (title, description, eyebrow = "") => `<div class="stack tight intro">
  ${eyebrow ? `<p class="muted">${eyebrow}</p>` : ""}<h1 tabindex="-1">${title}</h1>
  ${description ? `<p class="muted">${description}</p>` : ""}</div>`;
const card = (title, description, action, extra = "") =>
  `<section class="card stack ${extra}"><h2>${title}</h2><p class="muted">${description}</p>${action}</section>`;
const announce = value => { document.querySelector("#announcer").textContent = value; };
const copy = value => structuredClone(value);
const submissionLink = id => `review/${id}`;

let composing = null;
let toolTarget = null;
let dialogSource = null;
let dialogAction = null;
let readFailure = null;
let reviewSaveFailure = null;
let practiceLoadFailure = false;
let feedbackPromise;
let lastSessionRoute = "";
let renderGeneration = 0;

function makeDraft(kind, config = {}) {
  const paper = papers[kind];
  const id = db.next++;
  return {
    id, kind, questionRevision: `${kind}-synthetic-v1`, revision: 0, index: 0,
    cutoff: paper.minutes ? Date.now() + paper.minutes * 60000 : null,
    responses: Object.fromEntries(paper.parts.map(part => [part.id, empty()])),
    ...config
  };
}

function enter(kind, config) {
  if (config || !db.drafts[kind]) {
    db.drafts[kind] = makeDraft(kind, config);
    save();
  }
  go(`session/${kind}`);
}

async function replay(config, target) {
  target.disabled = true;
  try {
    await loadScript("scenarios.js");
    if (!target.isConnected) return;
    const draft = makeDraft("exam1", { failOnce: true, ...config });
    for (const [id, values] of Object.entries(window.syntheticExamScenario)) {
      Object.assign(draft.responses[id], copy(values));
    }
    draft.revision = 1;
    db.drafts.exam1 = draft;
    save();
    go("session/exam1");
  } catch {
    announce("The prototype scenario did not load. Try opening it again.");
  } finally {
    target.disabled = false;
  }
}

const hasText = text => text.trim().length > 0;
const isActive = response => hasText(response.working) || hasText(response.final) || response.choice !== "";
function responseStatus(response) {
  if (response.choice) return "Option selected";
  if (hasText(response.working) && hasText(response.final)) return "Working and final answer";
  if (hasText(response.working)) return "Working only";
  if (hasText(response.final)) return "Final answer only";
  if (response.withdrawn.length) return "Response withdrawn";
  return response.blank ? "Left blank" : "No response";
}

function submission(draft, parts) {
  const existing = db.submissions.find(entry => entry.id === draft.id);
  if (existing) return existing;
  const record = {
    id: draft.id, kind: draft.kind, revision: 1, draftRevision: draft.revision,
    questionRevision: draft.questionRevision, savedParts: parts.map(part => part.id),
    submitted: Object.fromEntries(Object.entries(draft.responses).map(([id, response]) => {
      const snapshot = copy(response);
      delete snapshot.beforeBlank;
      return [id, snapshot];
    })), expired: Boolean(draft.expired), resolved: false
  };
  const drafts = { ...db.drafts };
  if (draft.kind === "practice") {
    drafts.practice = { ...draft, latestReview: record.id, index: papers.practice.parts.indexOf(parts[0]) };
    delete drafts.practice.sendError;
  } else {
    delete drafts[draft.kind];
  }
  const nextDb = { ...db, drafts, submissions: [record, ...db.submissions] };
  if (!save(nextDb)) return null;
  db = nextDb;
  return record;
}

function updateNavigation() {
  document.querySelectorAll(".site nav a").forEach(anchor => {
    const active = (url() === "submissions" && anchor.hash === "#submissions") ||
      (["subjects", "methods", "topics", "exam-1", "exam-2"].includes(url()) && anchor.hash === "#subjects");
    if (active) anchor.setAttribute("aria-current", "page");
    else anchor.removeAttribute("aria-current");
  });
}

function dashboard() {
  return intro("Student dashboard", "Continue practising Mathematical Methods or review a submitted attempt.") +
    `<div class="cards">
      ${card("Practice", "Choose a subject, then work through a topic or exam.", link("subjects", "Browse practice", true))}
      ${card("Recent work", "Resume an available draft or reopen a submitted result.",
        `<div class="flow">${Object.keys(db.drafts).map(kind =>
          link(`session/${kind}`, `Resume ${papers[kind].title}`)).join("")}${link("submissions", "My submissions")}</div>`)}
    </div>
    <details class="card">
      <summary>Prototype replay scenarios</summary>
      <div class="stack tight">
        <p>These controls prepare disposable synthetic drafts and can replace an existing synthetic draft.</p>
        <div class="flow">
          ${button("setup-replay", "Load Exam 1 review scenario")}
          ${button("setup-expiry", "Replay timed expiry")}
          ${button("setup-practice-error", "Replay topic load failure")}
          ${link("future-brief", "Fictional Exam 2 future flow")}
        </div>
      </div>
    </details>`;
}

function examGate() {
  return `${link("methods", "Back to Mathematical Methods")}
    <div class="paper card stack">${intro("Examination 2 practice",
      "Exam 2 practice is still being validated and is not enabled for this release.", "VCE Mathematical Methods")}</div>`;
}

function listSubmissions() {
  return intro("My submissions", "Open a saved synthetic submission.") +
    (db.submissions.length ? `<ul class="stack result-list">${db.submissions.map(entry =>
      `<li class="card flow between"><span>${papers[entry.kind].title} · Attempt ${entry.id}</span>
      ${link(submissionLink(entry.id), `Open attempt ${entry.id}`)}</li>`).join("")}</ul>`
      : card("No submissions yet", "Submitted attempts will appear here.", link("subjects", "Browse practice")));
}

const screens = {
  dashboard,
  subjects: () => intro("Practice", "Choose a subject.") + `<div class="cards">${card("Mathematical Methods",
    "Topic questions and exam practice.", link("methods", "Open Mathematical Methods", true))}</div>`,
  methods: () => link("subjects", "Back to subjects") + intro("Mathematical Methods", "Choose a practice activity.") +
    `<div class="cards">${card("Topic practice", "Work at your own pace and review the marks for each attempt.",
      link("topics", "Start topic practice", true))}
      ${card("Examination 1", "Enter working and a final answer for each part in a timed session.", link("exam-1", "Exam 1 practice"))}
      ${card("Examination 2", "Check availability for the technology-active paper.", link("exam-2", "Exam 2 practice"))}
    </div>`,
  topics: () => link("methods", "Back to Mathematical Methods") +
    intro("Choose a topic", "Availability reflects the typed questions in this synthetic set.") + `<div class="cards">
    ${card("Functions and equations", "2 typed questions available.", button("start-practice", db.drafts.practice ? "Resume practice" : "Start practice", 'class="primary"'))}
    ${card("Probability", "0 typed questions available.", link("topic-empty", "View topic availability"))}
    </div>`,
  "topic-empty": () => intro("No questions available", "There are no typed questions for Probability in this set.") + link("topics", "Choose another topic"),
  "exam-1": () => link("methods", "Back to Mathematical Methods") +
    intro("Examination 1 practice", "Timed, technology-free practice using original synthetic questions.", "VCE Mathematical Methods") +
    card("Before you start", "You have 12 minutes for 5 parts. You can move between parts and review your responses before submitting.",
      button("start-exam1", db.drafts.exam1 ? "Resume timed exam" : "Start timed exam", 'class="primary"'), "paper"),
  "exam-2": examGate,
  "exam-2/session": examGate,
  "future-brief": () => link("dashboard", "Back to dashboard") +
    intro("Fictional Exam 2 future flow", "A design example with one selection question and one typed part. The release Exam 2 practice remains unavailable.") +
    card("Section A and Section B", "You have 8 minutes. Section A uses a single choice. Section B uses working and a typed final answer.",
      button("start-future", db.drafts.future ? "Resume fictional flow" : "Start fictional flow", 'class="primary"'), "paper"),
  submissions: listSubmissions
};

function prompt(part) {
  const stem = part.table ? `<figure class="stack tight"><canvas id="question-graph" width="310" height="174" aria-hidden="true"></canvas>
    <table><caption class="sr-only">Input and output data</caption>
    <thead><tr><th scope="col">x</th><th scope="col">y</th></tr></thead>
    <tbody><tr><td>0</td><td>−1</td></tr><tr><td>2</td><td>5</td></tr><tr><td>4</td><td>11</td></tr></tbody>
    </table></figure>` : `<p class="math">${part.math}</p>`;
  return `<section class="card stack" aria-labelledby="question-title">
    <div class="flow between"><p class="muted small">${part.part}</p><p class="pill">${part.cap} ${part.cap === 1 ? "mark" : "marks"}</p></div>
    <h2 id="question-title" tabindex="-1">${part.title}</h2>
    <p class="prompt">${part.ask}</p>${stem}
  </section>`;
}

function editor(part, response) {
  if (part.options) return `<fieldset class="stack tight"><legend>Choose one option · ${part.part}</legend>
    ${part.options.map((label, index) => {
      const value = "ABCD"[index];
      return `<label class="choice"><input type="radio" name="choice" value="${value}" ${response.choice === value ? "checked" : ""}> ${value}. ${label}</label>`;
    }).join("")}</fieldset>`;
  return `<div class="stack tight">
    <label for="working">Working <span class="sr-only">· ${part.part}</span></label>
    <p id="working-help" class="muted small">Enter calculations and written reasoning. Use a new line for a new step.</p>
    <textarea id="working" data-field="working" aria-describedby="working-help" spellcheck="false" autocapitalize="off"></textarea>
  </div>
  <div class="stack tight">
    <label for="final">Final answer <span class="sr-only">· ${part.part}</span></label>
    <p id="final-help" class="muted small">Enter the answer you want marked as final.</p>
    <input id="final" data-field="final" aria-describedby="final-help" inputmode="text" type="text" spellcheck="false" autocapitalize="off" autocomplete="off">
  </div>
  <details>
    <summary>Maths symbols</summary>
    <p class="muted small" id="tool-help">Insert a symbol at the cursor in the last field you used.</p>
    <div class="flow" role="group" aria-label="Insert maths symbols" aria-describedby="tool-help">
      ${[["/", "division slash"], ["^", "power"], ["(", "open bracket"], [")", "close bracket"], ["[", "open square bracket"], ["]", "close square bracket"],
        ["−", "minus"], ["≤", "less than or equal to"], ["≥", "greater than or equal to"], ["√", "square root"], ["∪", "union"]]
        .map(([symbol, name]) => button("symbol", symbol, `data-symbol="${symbol}" aria-label="Insert ${name}"`)).join("")}
    </div>
  </details>`;
}

function drawGraph() {
  const canvas = main.querySelector("#question-graph");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ink = getComputedStyle(canvas).color;
  const plot = (x, y) => [40 + 49 * x, 135 - 9 * y];
  const segment = (start, end) => {
    ctx.beginPath();
    ctx.moveTo(...start);
    ctx.lineTo(...end);
    ctx.stroke();
  };
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.font = "13px system-ui";
  segment(plot(0, -2), plot(0, 13));
  segment(plot(-0.2, 0), plot(5, 0));
  ctx.fillText("x", 288, 130);
  ctx.fillText("y", 48, 21);
  ctx.fillText("0", 21, 139);
  for (const x of [2, 4]) ctx.fillText(String(x), plot(x, 0)[0] - 4, 155);
  for (const y of [-1, 5, 11]) ctx.fillText(String(y).replace("-", "−"), 15, plot(0, y)[1] + 5);
  ctx.lineWidth = 2;
  segment(plot(0, -1), plot(4, 11));
  for (const point of [[0, -1], [2, 5], [4, 11]]) {
    ctx.beginPath();
    ctx.arc(...plot(...point), 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function withdrawalControls(part, response) {
  const controls = part.options
    ? button("clear-choice", "Clear selection", response.choice ? "" : "disabled")
    : [
      button("withdraw-working", "Withdraw selected working", hasText(response.working) ? "" : "disabled"),
      button("withdraw-final", "Withdraw final answer", hasText(response.final) ? "" : "disabled")
    ].join("");
  return `<div class="flow">${controls}${button("blank", response.blank ? "Undo leave blank" : "Leave blank",
    response.withdrawn.length ? 'disabled aria-describedby="withdrawal-help"' : "")}</div>
    ${response.withdrawn.length ? `<p id="withdrawal-help" class="muted small">Withdrawn text is kept with this response. Restore it to include it in your active answer.</p>
      <ul class="stack tight result-list">${response.withdrawn.map((span, index) =>
        `<li class="evidence stack tight"><p>Withdrawn ${span.field === "final" ? "final answer" : "working"}</p>
        <pre>${escapeHTML(span.text)}</pre>${button(`restore-${index}`, `Restore withdrawn ${span.field === "final" ? "final answer" : "working"}`)}</li>`).join("")}</ul>` : ""}`;
}

function expiredRecovery(draft, paper) {
  const responses = paper.parts.filter(part => isActive(draft.responses[part.id]) ||
    draft.responses[part.id].withdrawn.length || draft.responses[part.id].blank);
  return intro(`${paper.title} · Time expired`, "Editing has closed. Review the available draft and retry submission.") +
    `<div id="submission-error" tabindex="-1" role="alert" class="card error">
      <p>Submission has yet to be recorded.</p>
      ${storageMessage ? `<p>${storageMessage}</p>` : "<p>The last draft saved in this browser is available below.</p>"}
    </div>
    ${responses.map(part => `<section class="card stack tight"><h2>Part ${part.part}</h2>
      <p>${responseStatus(draft.responses[part.id])}</p>
      ${responseEvidence(part, draft.responses[part.id])}</section>`).join("")}
    ${button("retry-submit", "Retry submission", 'class="primary"')}`;
}

function session(kind) {
  const draft = db.drafts[kind];
  const paper = papers[kind];
  if (!draft || !paper) return intro("No draft to resume", "Open the activity to start a new attempt.") + link("methods", "Back to Mathematical Methods");
  if (draft.latestReview) return intro("Response submitted", "Open the saved result to continue.") + link(submissionLink(draft.latestReview), "Open saved result", true);
  if (draft.expired) return expiredRecovery(draft, paper);
  const part = paper.parts[draft.index];
  const response = draft.responses[part.id];
  const isExam = Boolean(paper.minutes);
  const answered = Object.values(draft.responses).filter(isActive).length;
  const previous = draft.index > 0 ? button("previous-part", "Previous part") : "";
  const next = draft.index < paper.parts.length - 1 && isExam ? button("next-part", "Next part") : "";
  const leave = isExam ? "save-exit" : "save-exit-practice";
  if (!isExam && practiceLoadFailure) return intro("Question unavailable", "The topic question did not load. Your draft is still available.") +
    `<div class="flow">${button("retry-topic", "Retry loading question", 'class="primary"')}${link("topics", "Back to topics")}</div>`;
  return `<div class="flow between">${intro(paper.title, isExam ? "" : "Functions and equations")}
    ${isExam ? `<p class="pill" id="time-left" aria-label="Time remaining"></p>` : ""}</div>
    ${isExam ? `<nav class="flow" aria-label="Question parts">${paper.parts.map((item, index) =>
      button(`part-${index}`, item.part, `aria-label="Part ${item.part}" aria-describedby="part-state-${item.id}" ${index === draft.index ? 'aria-current="step"' : ""}`) +
      `<span class="sr-only" id="part-state-${item.id}">${responseStatus(draft.responses[item.id])}</span>`).join("")}</nav>` : ""}
    <div class="stack tight">
      <label class="small muted" for="progress" id="completion"></label>
      <progress id="progress" value="${isExam ? answered : draft.index + 1}" max="${paper.parts.length}"></progress>
    </div>
    <div class="${isExam ? "columns" : "paper stack"}">
      ${prompt(part)}
      <section class="card stack" aria-labelledby="response-title">
        <div class="flow between"><h2 id="response-title">Your response</h2><p id="save-state" class="muted small"></p></div>
        ${editor(part, response)}
        <div id="response-controls" class="stack tight">${withdrawalControls(part, response)}</div>
        <p id="response-state" class="muted small">${responseStatus(response)}</p>
      </section>
    </div>
    <div id="submission-error" tabindex="-1" role="alert" class="card error" ${draft.sendError ? "" : "hidden"}>Submission failed before it was recorded. Your draft is intact. Use Retry submission when ready.</div>
    <div class="flow">${isExam ? previous : ""}${next}
      ${button(draft.sendError ? "retry-submit" : "finish", draft.sendError ? "Retry submission" : isExam ? "Finish & review" : "Submit response",
        'class="primary" id="finish"')}
      ${button(leave, "Save & exit")}
    </div>`;
}

function matchFeedback(part, response, record) {
  const fixture = window.syntheticFeedback[part.id] || {};
  const submittedFinal = response.choice || response.final;
  const noAttempt = response.working === "I like tea" && !submittedFinal && response.withdrawn.length === 0;
  if (noAttempt) return { label: "No assessable attempt recorded", awarded: null, score: null, bucket: "blank", criteria: [] };
  if (!isActive(response) && response.withdrawn.length === 0) {
    return { label: responseStatus(response), awarded: null, score: null, bucket: "blank", criteria: [] };
  }
  if (!isActive(response) && fixture.withdrawn && response.withdrawn.length === 1 &&
      response.withdrawn[0].field === "final" && response.withdrawn[0].text === fixture.withdrawn) {
    return { label: "Response withdrawn", awarded: 0, score: 0, bucket: "withdrawn", criteria: [] };
  }
  let marks = [];
  let label = "Marking pending";
  let bucket = "pending";
  let reason = "This response needs interpretation before credit can be finalized.";
  const pending = fixture.pending;
  const conflict = fixture.conflict;
  const standard = fixture.standard;
  const method = fixture.alternative?.working.includes(response.working) ? fixture.alternative : standard;
  if (pending && response.working === pending.working && submittedFinal === pending.final) {
    marks = record.resolved ? [...pending.initial, ...pending.remaining] : pending.initial;
    label = record.resolved ? "Marking complete" : label;
    bucket = record.resolved ? "resolved" : bucket;
    reason = "The typed answer is confirmed. Credit for the approach is awaiting review.";
  } else if (conflict && response.working === conflict.working && submittedFinal === conflict.final) {
    return { label, awarded: 0, score: null, bucket, criteria: [conflict.pendingCriterion] };
  } else if (conflict && !hasText(response.working) && submittedFinal === conflict.final &&
      response.withdrawn.length === 1 && response.withdrawn[0].field === "working" &&
      response.withdrawn[0].text === conflict.working && response.withdrawn[0].start === 0) {
    marks = conflict.repaired;
    label = "Marking complete";
    bucket = "resolved";
  } else if (fixture.zero && !response.working && submittedFinal === fixture.zero) {
    label = "Marking complete";
    bucket = "resolved";
    return { label, awarded: 0, score: 0, bucket, solution: standard?.solution, criteria: [{
      title: "State the requested value", field: "final", reason: "The submitted value does not match the required result.", mark: 0
    }] };
  } else if (method) {
    const working = method.working?.includes(response.working) ?? false;
    const final = submittedFinal === method.final;
    const finalOnly = final && (!hasText(response.working) || response.working === method.finalOnlyWorking);
    if (finalOnly || (working && (final || !hasText(submittedFinal)))) {
      marks = method.criteria.filter(([, field]) => field === "working" ? working : final);
      label = "Marking complete";
      bucket = "resolved";
    }
  }
  return {
    label, awarded: marks.length, score: bucket === "resolved" ? marks.length : null, bucket, reason,
    criteria: marks.map(([title, field, why]) => ({ title, field, reason: why, mark: 1 })),
    solution: standard?.solution
  };
}

function responseEvidence(part, response) {
  const evidence = (field, text) => `<div id="evidence-${part.id}-${field}" tabindex="-1" class="evidence stack tight">
    <h3>${field === "working" ? "Working" : part.options ? "Selected option" : "Final answer"}</h3>
    <pre>${escapeHTML(text) || "—"}</pre></div>`;
  return `${part.options ? "" : evidence("working", response.working)}
    ${evidence("final", response.choice || response.final)}
    ${response.withdrawn.map(span => `<div class="evidence stack tight"><h3>Withdrawn ${span.field === "final" ? "final answer" : "working"}</h3>
      <pre>${escapeHTML(span.text)}</pre></div>`).join("")}`;
}

function reviewPart(part, response, result) {
  const status = result.score === null
    ? result.awarded === null ? "" : result.awarded === 0 ? "No marks confirmed yet" : `${result.awarded} confirmed ${result.awarded === 1 ? "mark" : "marks"} so far`
    : `${result.score} of ${part.cap} marks`;
  return `<article class="card stack" data-part="${part.id}" data-score="${result.score === null ? "null" : result.score}">
    <div class="flow between"><h2>${part.part} · ${part.title}</h2><span class="pill">${result.label}</span></div>
    ${status ? `<p class="large">${status}</p>` : ""}
    ${result.bucket === "pending" && result.reason ? `<p class="muted">${result.reason}</p>` : ""}
    <details data-evidence><summary>Submitted response</summary><div class="stack tight">
      ${responseEvidence(part, response)}
    </div></details>
    ${result.criteria.length ? `<section class="stack tight" aria-label="Criterion feedback for ${part.part}">
      <h3>Criterion feedback</h3><ul class="result-list stack tight">${result.criteria.map(criterion =>
        `<li class="stack tight"><p><strong>${criterion.title}</strong> · <span>${criterion.mark === null ? "Pending" : `${criterion.mark} of 1 mark`}</span></p><p>${criterion.reason}</p>
        <div class="flow">${(criterion.fields ?? [criterion.field]).map(field =>
          `<a data-evidence-link href="#evidence-${part.id}-${field}">View ${field === "working" ? "working" : "final answer"} evidence</a>`).join("")}</div></li>`).join("")}</ul>
    </section>` : ""}
    ${result.solution && result.bucket === "resolved" ? `<details><summary>Worked solution</summary><p>${result.solution}</p></details>` : ""}
  </article>`;
}

function loadScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = path;
    script.onload = () => { script.remove(); resolve(); };
    script.onerror = () => { script.remove(); reject(new Error("Prototype resource unavailable")); };
    document.head.append(script);
  });
}

function loadFeedback() {
  if (!feedbackPromise) feedbackPromise = loadScript("fixtures.js").catch(error => {
    feedbackPromise = null;
    throw error;
  });
  return feedbackPromise;
}

function canResolveReview(record) {
  const pending = window.syntheticFeedback.a.pending;
  return record.kind === "exam1" && !record.resolved &&
    record.submitted.a.working === pending.working && record.submitted.a.final === pending.final;
}

function resultView(record) {
  const parts = papers[record.kind].parts.filter(part => record.savedParts.includes(part.id));
  const assessed = parts.map(part => [part, matchFeedback(part, record.submitted[part.id], record)]);
  const confirmed = assessed.reduce((sum, [, result]) => sum + (result.awarded ?? 0), 0);
  const cap = parts.reduce((sum, part) => sum + part.cap, 0);
  const counts = { resolved: 0, withdrawn: 0, blank: 0, pending: 0 };
  for (const [, result] of assessed) counts[result.bucket]++;
  const labels = { resolved: "Resolved attempts", withdrawn: "Withdrawn", blank: "No assessable attempt", pending: "Pending" };
  const topicContinue = db.drafts.practice?.latestReview === record.id;
  const currentPracticeIndex = papers.practice.parts.findIndex(part => part.id === parts[0].id);
  const actions = record.kind === "practice" && topicContinue
    ? `${button("retry-practice", "Try another response")}${currentPracticeIndex + 1 < papers.practice.parts.length
      ? button("next-practice", "Next question", 'class="primary"') : link("topics", "Back to topics", true)}`
    : "";
  const canResolve = canResolveReview(record);
  const saveFailed = canResolve && reviewSaveFailure === record.id;
  return intro(`${record.kind === "future" ? "Fictional Exam 2 · " : ""}${record.kind === "practice" ? "Practice feedback" : "Exam results"}`,
    `Attempt ${record.id} · Review ${record.revision}${record.expired ? " · Time expired" : ""}`) +
    (storageMessage ? `<p class="card callout">${storageMessage}</p>` : "") +
    (saveFailed ? `<section class="card stack">
      <p class="callout" id="review-save-error" tabindex="-1" role="alert">The revised review could not be saved. Review ${record.revision} is still current.</p>
      <div>${button("resolve", "Retry review save")}</div>
    </section>` : "") +
    `<section class="card stack" aria-labelledby="result-heading">
      <h2 id="result-heading">${counts.pending ? "Marking pending" : "Marking complete"}</h2>
      <p class="large" data-review-total="${counts.pending ? "null" : confirmed}">${counts.pending
        ? confirmed === 0 ? "No marks confirmed yet" : `${confirmed} confirmed ${confirmed === 1 ? "mark" : "marks"} so far`
        : `${confirmed} of ${cap} marks`}</p>
      ${counts.pending ? `<p class="muted">${cap} marks available · ${counts.pending} ${counts.pending === 1 ? "part" : "parts"} awaiting review</p>` : ""}
      <dl class="flow counts">${Object.entries(counts).map(([key, value]) => `<div><dt>${labels[key]}</dt><dd>${value}</dd></div>`).join("")}</dl>
    </section>
    ${assessed.map(([part, result]) => reviewPart(part, record.submitted[part.id], result)).join("")}
    <div class="flow">${actions}${link("submissions", "My submissions")}</div>
    <details class="card">
      <summary>Prototype replay controls</summary>
      <div class="flow">
        ${canResolve && !saveFailed ? button("resolve", "Simulate review resolution") : ""}
        ${button("review-failure", "Simulate result load failure")}
      </div>
    </details>`;
}

async function render(options = {}) {
  const currentRender = ++renderGeneration;
  const route = url();
  const [view, key] = route.split("/");
  const changed = route !== lastSessionRoute;
  if (changed && composing) {
    // Hash/browser navigation abandons the unfinished candidate. Committed text is already saved.
    composing = null;
  }
  if (changed) toolTarget = null;
  lastSessionRoute = route;
  updateNavigation();
  main.className = "stack";
  if (Object.hasOwn(screens, route)) {
    main.innerHTML = screens[route]();
  } else if (view === "session" && Object.hasOwn(papers, key)) {
    const draft = db.drafts[key];
    if (draft?.cutoff && Date.now() >= draft.cutoff && !draft.expired) {
      if (changed) draft.expired = true;
      else { expire(draft); return; }
    }
    main.innerHTML = session(key);
    drawGraph();
    const response = draft && papers[key].parts[draft.index] && draft.responses[papers[key].parts[draft.index].id];
    if (response) {
      main.querySelectorAll("[data-field]").forEach(field => { field.value = response[field.dataset.field]; });
      updateSessionStatus(draft);
    }
  } else if (view === "review" && /^\d+$/.test(key ?? "")) {
    const record = db.submissions.find(entry => entry.id === Number(key));
    if (!record) {
      main.innerHTML = intro("No submitted result here", "Open a submitted attempt from My submissions. This browser holds its own synthetic records.") + link("submissions", "My submissions");
    } else {
      main.innerHTML = intro("Loading results", "");
      try {
        if (readFailure === record.id) throw new Error("Simulated result load failure");
        await loadFeedback();
        if (currentRender !== renderGeneration) return;
        main.innerHTML = resultView(record);
      } catch {
        if (currentRender !== renderGeneration) return;
        main.innerHTML = intro("Results unavailable", "The saved result could not be loaded. The submitted response is still recorded.") +
          button("retry-result", "Retry loading results", 'class="primary"');
      }
    }
  } else {
    main.innerHTML = intro("Page unavailable", "") + link("dashboard", "Back to dashboard");
  }
  const focusTarget = options.target ?? "h1";
  main.querySelector(focusTarget)?.focus();
  if (options.announcement) announce(options.announcement);
}

function updateSessionStatus(draft) {
  const paper = papers[draft.kind];
  const part = paper.parts[draft.index];
  const response = draft.responses[part.id];
  const progress = main.querySelector("#progress");
  if (!progress) return;
  const answered = Object.values(draft.responses).filter(isActive).length;
  progress.value = paper.minutes ? answered : draft.index + 1;
  main.querySelector("#completion").textContent = paper.minutes
    ? `${answered} of ${paper.parts.length} parts with active responses`
    : `Question ${draft.index + 1} of ${paper.parts.length}`;
  main.querySelector("#save-state").textContent = storageMessage || "Saved in this browser";
  main.querySelector("#response-state").textContent = responseStatus(response);
  const partStatus = main.querySelector(`#part-state-${part.id}`);
  if (partStatus) partStatus.textContent = responseStatus(response);
  const activeControls = {
    "withdraw-working": hasText(response.working),
    "withdraw-final": hasText(response.final),
    "clear-choice": Boolean(response.choice)
  };
  for (const [action, enabled] of Object.entries(activeControls)) {
    const control = main.querySelector(`[data-do="${action}"]`);
    if (control) control.disabled = !enabled;
  }
  const blank = main.querySelector('[data-do="blank"]');
  if (blank) blank.textContent = response.blank ? "Undo leave blank" : "Leave blank";
  tick();
}

function update(draft, response, field, value) {
  if (response[field] === value) return;
  response[field] = value;
  response.blank = false;
  delete response.beforeBlank;
  draft.revision++;
  const previousMessage = storageMessage;
  save();
  if (storageMessage !== previousMessage) announce(storageMessage || "Draft saved in this browser.");
  updateSessionStatus(draft);
}

function openDialog(title, body, acceptLabel, source, action) {
  dialogSource = source;
  dialogAction = action;
  dialog.innerHTML = `<div class="stack">
    <h2 id="dialog-title">${title}</h2>${body}
    <div class="flow"><button type="button" data-cancel autofocus>Keep editing</button>
    <button type="button" class="primary" data-confirm>${acceptLabel}</button></div></div>`;
  dialog.showModal();
}

dialog.addEventListener("click", event => {
  if (event.target.closest("[data-cancel]")) dialog.close();
  if (event.target.closest("[data-confirm]")) {
    const action = dialogAction;
    dialog.close();
    if (action) action();
  }
});

dialog.addEventListener("close", () => {
  if (dialogSource?.isConnected) dialogSource.focus();
  dialogSource = null;
  dialogAction = null;
});

function submit(draft, parts) {
  const record = submission(draft, parts);
  if (!record) {
    draft.sendError = true;
    render({ target: "#submission-error" });
    return;
  }
  if (draft.expired) announce("Time has expired. Your last committed response was recorded in this prototype.");
  go(submissionLink(record.id));
}

function expire(draft) {
  if (draft.expired) return;
  draft.expired = true;
  composing = null;
  if (dialog.open) dialog.close();
  submit(draft, papers[draft.kind].parts);
}

let warned = null;
function tick() {
  const [view, kind] = url().split("/");
  if (view !== "session" || !Object.hasOwn(papers, kind)) return;
  const draft = db.drafts[kind];
  if (!draft?.cutoff || draft.expired) return;
  const seconds = Math.max(0, Math.ceil((draft.cutoff - Date.now()) / 1000));
  if (!seconds) { expire(draft); return; }
  if (seconds <= 60 && warned !== draft.id) {
    warned = draft.id;
    announce("Less than one minute remaining.");
  }
  const time = main.querySelector("#time-left");
  if (time) time.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} remaining`;
}

function choosePart(draft, index) {
  if (index < 0 || index >= papers[draft.kind].parts.length || draft.index === index) return;
  draft.index = index;
  toolTarget = null;
  save();
  render({ target: "#question-title" });
}

function confirmSubmit(draft, source) {
  const paper = papers[draft.kind];
  const parts = paper.minutes ? paper.parts : [paper.parts[draft.index]];
  const summary = `<p>Review the response recorded for each part.</p><ul class="section-list">${parts.map(part =>
    `<li><strong>${part.part}</strong> · ${responseStatus(draft.responses[part.id])}</li>`).join("")}</ul>`;
  const send = () => {
    if (draft.cutoff && Date.now() >= draft.cutoff) { expire(draft); return; }
    if (draft.failOnce) {
      draft.failOnce = false;
      draft.sendError = true;
      save();
      render({ target: "#submission-error" });
      return;
    }
    submit(draft, parts);
  };
  if (paper.minutes) openDialog("Submit timed attempt?", summary, "Submit attempt", source, send);
  else send();
}

function preventDuringComposition() {
  if (!composing) return false;
  announce("Finish the current text entry to continue.");
  composing.focus();
  return true;
}

function changeResponse(draft, response, action, target) {
  const field = action === "withdraw-final" ? "final" : "working";
  const part = papers[draft.kind].parts[draft.index];
  const commit = (announcement, fieldToFocus = field) => {
    draft.revision++;
    save();
    render({ target: part.options ? "#question-title" : "#" + fieldToFocus, announcement });
  };
  if (action.startsWith("withdraw-")) {
    const control = document.getElementById(field);
    const all = response[field];
    const start = field === "working" ? control.selectionStart : 0;
    const end = field === "working" ? control.selectionEnd : all.length;
    if (start === end || !hasText(all.slice(start, end))) {
      control.focus();
      announce("Select the working text you want to withdraw.");
      return;
    }
    const text = all.slice(start, end);
    response.withdrawn.push({ id: `${part.id}-${field}-r${draft.revision + 1}`, field, text, start });
    response[field] = all.slice(0, start) + all.slice(end);
    commit("Selected text withdrawn.");
  } else if (action.startsWith("restore-")) {
    const index = Number(action.slice(8));
    const span = response.withdrawn[index];
    if (!span) return;
    const restore = () => {
      const text = response[span.field];
      const at = Math.min(span.start ?? text.length, text.length);
      response[span.field] = span.field === "final" ? span.text : text.slice(0, at) + span.text + text.slice(at);
      response.withdrawn.splice(index, 1);
      commit("Withdrawn text restored.", span.field);
    };
    if (span.field === "final" && response.final) {
      openDialog("Replace the active final answer?", "<p>The earlier final answer will become active again.</p>", "Restore earlier answer", target, restore);
    } else restore();
  } else if (action === "blank") {
    if (response.blank) {
      if (response.beforeBlank) Object.assign(response, response.beforeBlank);
      response.blank = false;
      delete response.beforeBlank;
      commit("Blank choice undone.");
      return;
    }
    const clear = () => {
      const beforeBlank = copy(response);
      Object.assign(response, empty(), { blank: true, beforeBlank });
      commit("Part marked as left blank.");
    };
    if (isActive(response)) openDialog("Clear this response and leave it blank?", "<p>This will clear the active fields. You can undo before submitting.</p>", "Clear and leave blank", target, clear);
    else clear();
  } else if (action === "clear-choice") {
    update(draft, response, "choice", "");
    render({ target: "#question-title", announcement: "Selection cleared." });
  }
}

main.addEventListener("focusin", event => {
  if (event.target.matches("[data-field]")) toolTarget = event.target;
});

main.addEventListener("compositionstart", event => {
  if (event.target.matches("[data-field]")) composing = event.target;
});
main.addEventListener("compositionend", event => {
  const field = event.target;
  if (composing !== field) return;
  composing = null;
  field.dispatchEvent(new InputEvent("input", { bubbles: true }));
});
main.addEventListener("input", event => {
  const [, kind] = url().split("/");
  const field = event.target;
  const draft = db.drafts[kind];
  if (!draft || event.isComposing || composing === field) return;
  if (draft.cutoff && Date.now() >= draft.cutoff) { expire(draft); return; }
  const response = draft.responses[papers[kind].parts[draft.index].id];
  if (field.dataset.field) update(draft, response, field.dataset.field, field.value);
  if (field.name === "choice" && field.checked) update(draft, response, "choice", field.value);
});

document.addEventListener("click", event => {
  const target = event.target.closest("a, button");
  if (!target) return;
  if (target.classList.contains("skip")) {
    event.preventDefault();
    main.focus();
    return;
  }
  if (target.matches("[data-evidence-link]")) {
    event.preventDefault();
    const evidence = document.querySelector(target.hash);
    evidence.closest("details").open = true;
    evidence.focus();
    return;
  }
  if (target.matches("a[href^='#'], button[data-do]") && preventDuringComposition()) {
    event.preventDefault();
    return;
  }
  if (!target.dataset.do) return;
  const action = target.dataset.do;
  const [, key] = url().split("/");
  const draft = db.drafts[key];
  const record = db.submissions.find(entry => entry.id === Number(key));
  if (action.startsWith("start-")) {
    enter(action.slice(6));
  } else if (action === "setup-replay") {
    replay({}, target);
  } else if (action === "setup-expiry") {
    replay({ cutoff: Date.now() + 20000, failOnce: false }, target);
  } else if (action === "setup-practice-error") {
    practiceLoadFailure = true;
    if (db.drafts.practice?.latestReview) delete db.drafts.practice;
    enter("practice");
  } else if (action === "retry-topic") {
    practiceLoadFailure = false;
    render();
  } else if (action === "resolve" && record && canResolveReview(record)) {
    const resolved = { ...record, resolved: true, revision: record.revision + 1 };
    const nextDb = {
      ...db,
      submissions: db.submissions.map(entry => entry.id === record.id ? resolved : entry)
    };
    if (!save(nextDb, false)) {
      reviewSaveFailure = record.id;
      render({ target: "#review-save-error" });
      return;
    }
    db = nextDb;
    reviewSaveFailure = null;
    render({ announcement: "A revised result is available." });
  } else if (action === "review-failure" && record) {
    readFailure = record.id;
    render();
  } else if (action === "retry-result") {
    readFailure = null;
    render();
  } else if (action === "next-practice" || action === "retry-practice") {
    const previous = db.drafts.practice;
    const index = previous.index + (action === "next-practice" ? 1 : 0);
    enter("practice", { index });
  } else if (draft) {
    if (draft.expired) {
      if (action === "retry-submit") submit(draft, papers[key].parts);
      return;
    }
    if (draft.cutoff && Date.now() >= draft.cutoff) { expire(draft); return; }
    const part = papers[key].parts[draft.index];
    const response = draft.responses[part.id];
    if (action === "symbol") {
      const input = toolTarget?.isConnected ? toolTarget : main.querySelector("#final");
      input.setRangeText(target.dataset.symbol, input.selectionStart, input.selectionEnd, "end");
      input.focus();
      update(draft, response, input.dataset.field, input.value);
    } else if (action.startsWith("part-")) {
      choosePart(draft, Number(action.slice(5)));
    } else if (action === "next-part" || action === "previous-part") {
      choosePart(draft, draft.index + (action === "next-part" ? 1 : -1));
    } else if (action === "finish" || action === "retry-submit") {
      confirmSubmit(draft, target);
    } else if (action.startsWith("save-exit")) {
      go(action === "save-exit-practice" ? "topics" : key === "future" ? "future-brief" : "exam-1");
    } else {
      changeResponse(draft, response, action, target);
    }
  }
});

window.addEventListener("hashchange", () => render());
window.addEventListener("pageshow", tick);
setInterval(tick, 500);
render();

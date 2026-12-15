"use client";

import { MouseEvent, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/dashboard/ui/button";
import { EvidenceRef, Result } from "@/lib/practice-pilot/types";
import { practiceRequest } from "@/lib/practice-pilot/client";
import { evidenceFocus } from "./MathsEvidenceFields";
import { AggregateState, confirmedCredit, ResultRevision } from "./PilotResultSummary";

const stateLabels: Record<Result["parts"][number]["state"], string> = {
  scored: "Marking complete",
  withdrawn: "Response withdrawn",
  pending: "Marking pending",
  unsupported: "Marking unavailable for this part",
  no_attempt: "No response submitted",
  no_genuine_attempt: "No attempt identified in the submitted response",
  blank: "Intentionally left blank",
  awaiting_assessment: "Awaiting assessment",
};

const dispositionLabels: Record<NonNullable<Result["parts"][number]["attemptDisposition"]>, string> = {
  attempted: "Attempted",
  not_attempted: "Not attempted",
  wholly_withdrawn: "Wholly withdrawn",
  undetermined: "Undetermined",
};

const criterionReasonLabels = new Map([
  ["exact_lobes_unproved", "The working needs to establish the exact area of each lobe."],
  ["wholly_withdrawn", "The submitted response was withdrawn."],
  ["wrong_final", "The submitted final answer is incorrect."],
]);

const stationarityFeedback = new Map([
  ["stationary_locations", "Your working identifies −1 and 2, the two values where the given first derivative is zero."],
  ["concavity_changes", "At −1, the first derivative is zero and your working shows the concavity changes from up to down."],
  ["local_minimum_test", "Your working establishes a local minimum at 2."],
  ["stationary_locations_unproved", "Identify both values of x where the given first derivative is zero."],
  ["concavity_change_unproved", "Show that the concavity changes from up to down through −1."],
  ["minimum_test_unproved", "Evaluate the second derivative at 2 and use its positive value to justify a local minimum."],
  ["prerequisite_unmet", "Establish that the first derivative is zero at this point before applying the classification test."],
]);

const reasonLabels: Record<string, string> = {
  conflicting_working: "The working contains conflicting approaches or values.",
  conflicting_classification: "The classifications shown in the working conflict.",
  conflicting_event_working: "The probability calculations in the working conflict.",
  conflicting_final: "The submitted evidence gives conflicting final values.",
  conflicting_teal_parameter: "The working gives conflicting values for the teal probability.",
  conflicting_routes: "More than one marking route needs to be reviewed.",
  uncovered_method: "The working uses a method that requires review.",
  attempt_unresolved: "The submitted evidence needs review to determine the attempt.",
  withdrawn_evidence_unresolved: "The withdrawn evidence needs review.",
  dependent_event_unresolved: "The event calculation depends on evidence still under review.",
  final_selection_unresolved: "The intended final answer could not be determined.",
  prior_parameter_conflict: "The working conflicts with the parameter from the previous part.",
  stationarity_context_unverified: "The displayed derivative for this response could not be verified.",
  stationarity_unclear: "The stationarity argument needs review.",
  uncovered_final: "The final answer form requires review.",
  missing_final_value: "The final answer needs clarification.",
  prerequisite_unresolved: "A dependent mark awaits review of an earlier step.",
  reviewer_reconsideration: "A reviewer is reconsidering the marks on this response.",
  rubric_configuration: "The rubric configuration is unavailable.",
  rubric_pin: "The saved rubric revision could not be verified.",
  rubric_part: "The saved part is unavailable in the rubric.",
  rubric_release: "The pinned rubric release is unavailable.",
  rubric_evaluator_unavailable: "The pinned rubric cannot be evaluated by this version.",
};

function reasonLabel(reason: string) {
  return reasonLabels[reason] ?? `Review reason: ${reason.replaceAll("_", " ")}.`;
}

type EvidenceTarget = { id: string; start: number; end: number; snippet: string; label: string };

function rawEvidenceHtml(raw: string) {
  // Character references preserve CR through HTML parsing. Escape markup in the submitted text first.
  return raw.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\r", "&#13;");
}

function samePin(pin: EvidenceRef["pin"], other: EvidenceRef["pin"]) {
  return pin.questionId === other.questionId && pin.partId === other.partId && pin.channel === other.channel &&
    pin.releaseId === other.releaseId && pin.releaseDigest === other.releaseDigest &&
    pin.questionRevisionId === other.questionRevisionId && pin.questionDigest === other.questionDigest &&
    pin.rubricRevisionId === other.rubricRevisionId && pin.rubricDigest === other.rubricDigest;
}

function sameRange(ref: EvidenceRef, other: EvidenceRef) {
  return ref.receiptId === other.receiptId && ref.responseDigest === other.responseDigest &&
    ref.field === other.field && ref.evidenceId === other.evidenceId &&
    ref.startByte === other.startByte && ref.endByte === other.endByte && samePin(ref.pin, other.pin);
}

function evidenceLink(ref: EvidenceRef, result: Result, activeOnly: boolean): EvidenceTarget | null {
  if (ref.receiptId !== result.receipt.receiptId) return null;
  const index = result.parts.findIndex(({ pin }) => samePin(pin, ref.pin));
  if (index < 0) return null;
  const { working, final, withdrawnFinals } = result.parts[index].evidence;
  const candidates = ref.field === "working" ? working.filter(block => !activeOnly || block.state === "active")
    : ref.field === "active_final" ? [final]
      : ref.field === "withdrawn_final" && !activeOnly ? withdrawnFinals : [];
  const block = candidates.find(item => item?.id === ref.evidenceId);
  if (!block) return null;
  const bytes = new TextEncoder().encode(block.raw);
  if (!Number.isSafeInteger(ref.startByte) || !Number.isSafeInteger(ref.endByte) ||
      ref.startByte < 0 || ref.startByte >= ref.endByte || ref.endByte > bytes.length) return null;
  try {
    const snippet = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes.slice(ref.startByte, ref.endByte));
    const start = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes.subarray(0, ref.startByte)).length;
    const partId = result.parts[index].pin.partId;
    const part = partId === "main" ? "Response" : `Part ${partId}`;
    const workingIndex = working.findIndex(item => item.id === block.id);
    const field = ref.field === "working"
      ? `Working ${workingIndex + 1}${working[workingIndex].state === "withdrawn" ? " · withdrawn" : ""}`
      : ref.field === "active_final" ? "Final answer" : "Final answer · withdrawn";
    return { id: `part-${index}-evidence-${block.id}`, start, end: start + snippet.length, snippet, label: `${part} · ${field}` };
  } catch {
    return null;
  }
}

function EvidenceLinks({ evidence, result, select, activeOnly = false }: {
  evidence: EvidenceRef[];
  activeOnly?: boolean;
  result: Result;
  select: (target: EvidenceTarget) => void;
}) {
  const links = evidence.flatMap(ref => {
    const link = evidenceLink(ref, result, activeOnly);
    return link ? [link] : [];
  });
  if (!links.length) return null;
  return (
    <ul className="my-1 space-y-1">
      {links.map((target, index) => (
        <li key={index}>
          <a href={`#${encodeURIComponent(target.id)}`} aria-label={`${target.label} · ${target.snippet}`}
            className={`whitespace-pre-wrap [overflow-wrap:anywhere] font-mono underline ${evidenceFocus}`}
            onClick={(event: MouseEvent<HTMLAnchorElement>) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              select(target);
            }}>
            {target.snippet}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function PilotResult({ initial }: { initial: Result }) {
  const [result, setResult] = useState(initial);
  const [selection, setSelection] = useState<EvidenceTarget | null>(null);
  const selectedSpan = useRef<HTMLElement>(null);
  const select = (target: EvidenceTarget) => setSelection({ ...target });

  useLayoutEffect(() => {
    if (!selection) return;
    selectedSpan.current?.focus({ preventScroll: true });
    selectedSpan.current?.scrollIntoView({ block: "nearest" });
  }, [selection]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function retry() {
    setBusy(true);
    setMessage("");
    try {
      const current = await practiceRequest<Result>(`submissions/${result.receipt.submissionId}/assessment`, {});
      setSelection(null);
      setResult(previous => current.receipt.submissionId === previous.receipt.submissionId &&
        current.receipt.receiptId === previous.receipt.receiptId &&
        current.resultRevision >= previous.resultRevision ? current : previous);
      if (!current.resultRevision) setMessage("Your response is saved. Assessment is still unavailable.");
    } catch {
      setMessage("Your response is saved. Assessment could not be checked.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <section aria-label="Result summary" className="space-y-2 rounded-lg border bg-muted/30 p-5">
        <p>Response saved</p>
        <div role="status">
          <AggregateState aggregate={result.aggregate} />
          <ResultRevision revision={result.resultRevision} />
        </div>
        {result.resultRevision === 0 && <Button type="button" variant="outline" onClick={retry} disabled={busy}>
          {busy ? "Checking…" : "Retry assessment"}
        </Button>}
        {message && <p role="status">{message}</p>}
      </section>
      {result.parts.map((part, index) => {
        const { evidence, attemptDisposition } = part;
        const diagnostics = [...(part.criterionFeedback ?? []), ...(part.feedback ? [part.feedback] : [])];
        const { pin } = part;
        const contextualPart = pin.channel === "internal-synthetic-practice" && pin.questionId === "I03" &&
          pin.partId === "b" && pin.questionRevisionId === "v0.1" &&
          pin.questionDigest === "13136ba2d0d7b4cb63741a5e2d6e336437a866cd0dec78d5f3b694f77dedd397";
        const reconciled = contextualPart && pin.releaseId === "wp01-v0.4.1-wp06.4" &&
          pin.releaseDigest === "6168af05b7bd7d09edf316de8db0be6ec7b66df67a98c9b864806721b587fa8f" &&
          pin.rubricRevisionId === "v0.4-wp06.4-context" &&
          pin.rubricDigest === "a778c5c7790baf77d40f91fd4eb427551baa363d15bd0ae16f12ee241686d456";
        const contextualStationarity = reconciled || (contextualPart && pin.releaseId === "wp01-v0.4.1-wp06.3" &&
          pin.releaseDigest === "3c2aacccc33c0f63f9cf33440280132c9f5216baae08789a94c58341b9fed334" &&
          pin.rubricRevisionId === "v0.4-wp06.3-context" &&
          pin.rubricDigest === "40c2d3a60fc70a2f675c1a1e0f8df94376bd3ebc8ad85bc2d973e41bfbe6f3b9");
        const rowFeedback = (row: typeof part.ledger[number]) => diagnostics.find(feedback => {
          if (!result.resultRevisionId || feedback.resultRevisionId !== result.resultRevisionId ||
            feedback.criterionId !== row.criterionId || feedback.reason !== row.reason ||
            !samePin(pin, feedback.evidence.pin) || !evidenceLink(feedback.evidence, result, true)) return false;
          const semanticDiagnostic = reconciled && row.criterionId === "I03b.common.stationary-minimum.A2.wp06.4" &&
            feedback?.revision === "i03b-post-submission-feedback/v1.1.0" &&
            (row.outcome === "pending_review" ? part.state === "pending" : part.state === "scored");
          const confirmedCrossing = reconciled && part.state === "pending" && row.outcome === "earned" &&
            row.criterionId === "I03b.common.stationary-minimum.A2.wp06.4";
          const existingDiagnostic = (part.state === "scored" || confirmedCrossing) &&
            feedback?.revision === (contextualStationarity
              ? "i03b-post-submission-feedback/v1.0.0" : "i01-post-submission-feedback/v0.2");
          const revisionBound = feedback?.revision === "i03b-post-submission-feedback/v1.3.0" ||
            feedback?.revision === "i03b-post-submission-feedback/v1.4.0" ||
            feedback?.revision === "i03b-post-submission-feedback/v1.5.0" ||
            feedback?.revision === "i03b-post-submission-feedback/v1.6.0" ||
            ((feedback?.revision === "i03b-post-submission-feedback/v1.7.0" ||
              feedback?.revision === "i03b-post-submission-feedback/v1.8.0") &&
              row.criterionId === "I03b.common.stationary-minimum.A2.wp06.4" && row.reason === "minimum_test_unproved");
          const criterionDiagnostic = reconciled && (part.state === "scored" || part.state === "pending") &&
            (revisionBound || row.criterionId === "I03b.common.stationary-minimum.A2.wp06.4" &&
              feedback?.revision === "i03b-post-submission-feedback/v1.2.0") &&
            row.evidence.some(ref => sameRange(ref, feedback.evidence));
          return semanticDiagnostic || existingDiagnostic || criterionDiagnostic;
        });
        const rows = part.ledger.map(row => {
          const diagnostic = rowFeedback(row);
          const evidence = [...row.evidence];
          if (diagnostic && !evidence.some(ref => sameRange(ref, diagnostic.evidence))) {
            evidence.push(diagnostic.evidence);
          }
          const fallback = contextualStationarity ? stationarityFeedback.get(row.reason) : criterionReasonLabels.get(row.reason);
          const explanation = reconciled && row.reason === "minimum_test_unproved"
            ? "Show that the second derivative is positive at 2 or that the first derivative changes from negative to positive through 2."
            : reconciled && row.reason === "concavity_change_unproved" && row.evidence.length === 0
              ? "Show that the concavity changes through x = −1."
              : fallback;
          return { ...row, diagnostic, explanation: diagnostic?.explanation ?? explanation, evidence };
        });
        const earned = rows.filter(row => row.outcome === "earned");
        const unresolved = rows.filter(row => row.outcome !== "earned");
        const reservations = part.pendingCredits ?? [];
        const blocks = [
          ...evidence.working.map((block, i) => ({ ...block, title: `Working ${i + 1}${block.state === "withdrawn" ? " · withdrawn" : ""}` })),
          ...(evidence.final ? [{ ...evidence.final, title: "Final answer" }] : []),
          ...evidence.withdrawnFinals.map(block => ({ ...block, title: "Final answer · withdrawn" })),
        ].filter(block => block.raw.length > 0);
        return (
          <section key={`${part.pin.questionId}-${part.pin.partId}`} className="space-y-3 rounded-lg border p-5">
            <h2 className="font-semibold">{part.pin.partId === "main" ? "Response" : `Part ${part.pin.partId}`}</h2>
            <p className="font-medium">{stateLabels[part.state]}</p>
            {part.finalizedScore !== null ? <p>{part.finalizedScore} of {part.maxMarks} marks</p> : <p>{part.maxMarks} marks available</p>}
            {part.awardState === "pending_review" && part.confirmedMarks !== null &&
              <p>{confirmedCredit(part.confirmedMarks)}</p>}
            {part.awardState === "not_applicable" && <p>Mark award does not apply</p>}
            {part.state === "withdrawn" && part.awardState === "finalized" && <p>Marking complete</p>}
            {attemptDisposition !== null && (
              <dl className="flex flex-wrap gap-x-2">
                <dt className="font-medium">Attempt disposition</dt>
                <dd>{dispositionLabels[attemptDisposition]}</dd>
              </dl>
            )}
            {part.reviewReasons.map(({ reason, evidence }, reasonIndex) => {
              const diagnostic = unresolved.find(row => row.outcome === "pending_review" && row.reason === reason &&
                row.diagnostic && evidence.some(ref => sameRange(ref, row.diagnostic.evidence)))?.diagnostic;
              return (
                <div key={reasonIndex} className="rounded-md bg-muted/40 p-3">
                  <p>{diagnostic?.explanation ?? reasonLabel(reason)}</p>
                  <EvidenceLinks evidence={evidence} result={result} select={select} />
                </div>
              );
            })}
            {earned.length > 0 && (
              <details>
                <summary className="cursor-pointer font-medium">Mark evidence</summary>
                <ul className="mt-2 space-y-2">
                  {earned.map(row => (
                    <li key={row.criterionId}>
                      <p className="font-medium">Credit {row.creditId} · {row.marks} {row.marks === 1 ? "mark" : "marks"} earned</p>
                      {row.basis === "follow_through" && <p>Follow-through credit using evidence from an earlier part.</p>}
                      {row.explanation && <p>{row.explanation}</p>}
                      <EvidenceLinks evidence={row.evidence} result={result} select={select} activeOnly />
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {(unresolved.length > 0 || reservations.length > 0) && (
              <div className="space-y-2">
                <h3 className="font-medium">Criterion feedback</h3>
                <ul className="space-y-2">
                  {unresolved.map(row => {
                    const pending = row.outcome === "pending_review";
                    const coveredByReview = pending && part.reviewReasons.some(review => review.reason === row.reason &&
                      row.evidence.every(ref => review.evidence.some(evidence => sameRange(ref, evidence))));
                    return (
                      <li key={row.criterionId} className="rounded-md border p-3">
                        <p><span className="font-medium">Credit {row.creditId}.</span>
                          {!coveredByReview && row.explanation && ` ${row.explanation}`}
                        </p>
                        <span className="text-sm text-muted-foreground">{pending ? "Pending review" : "Not earned"}</span>
                        {!coveredByReview && <EvidenceLinks evidence={row.evidence} result={result} select={select} />}
                      </li>
                    );
                  })}
                  {reservations.map(credit => {
                    const coveredByReview = part.reviewReasons.some(review => review.reason === credit.reason &&
                      credit.evidence.every(ref => review.evidence.some(evidence => sameRange(ref, evidence))));
                    return (
                      <li key={credit.creditId} className="rounded-md border p-3">
                        <p className="font-medium">Credit {credit.creditId} · Pending review</p>
                        {!coveredByReview && <EvidenceLinks evidence={credit.evidence} result={result} select={select} />}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {blocks.map(block => {
              const id = `part-${index}-evidence-${block.id}`;
              const selected = selection?.id === id ? selection : null;
              return (
                <div id={id} key={block.id} tabIndex={-1} aria-labelledby={`${id}-title`}
                  className={`scroll-mt-4 rounded-md border p-3 ${evidenceFocus}`}>
                  <p id={`${id}-title`} className="mb-1 text-sm font-medium">{block.title}</p>
                  <pre className="whitespace-pre-wrap [overflow-wrap:anywhere] text-sm">{selected ? <>
                    {block.raw.slice(0, selected.start)}
                    <mark ref={selectedSpan} role="group" aria-label={selected.label} tabIndex={-1}
                      className="scroll-my-4 rounded-sm bg-amber-200 text-slate-950 outline-3 outline-offset-2 outline-ring">
                      {selected.snippet}
                    </mark>
                    {block.raw.slice(selected.end)}
                  </> : (
                    // The span also prevents the HTML parser from removing a leading LF in the pre.
                    <span dangerouslySetInnerHTML={{ __html: rawEvidenceHtml(block.raw) }} />
                  )}</pre>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

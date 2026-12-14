"use client";

import { useState } from "react";
import { Button } from "@/components/dashboard/ui/button";
import { Aggregate, Result } from "@/lib/practice-pilot/types";
import { practiceRequest } from "@/lib/practice-pilot/client";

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
  ["wrong_final", "The submitted final answer is incorrect."],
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

function confirmedCredit(marks: number) {
  if (!marks) return "No marks confirmed yet";
  return marks === 1 ? "1 mark confirmed" : `${marks} marks confirmed`;
}

export function AggregateState({ aggregate }: { aggregate: Aggregate }) {
  if (aggregate.finalizedScore !== null) return <p className="font-medium">{aggregate.finalizedScore} of {aggregate.maxMarks} marks</p>;
  if (aggregate.state === "complete") return <p>No parts scored · {aggregate.maxMarks} marks available</p>;
  return (
    <div className="space-y-1">
      <p className="font-medium">{aggregate.pendingCount ? "Marking incomplete" : "Awaiting assessment"}</p>
      {aggregate.confirmedMarks !== null && <p>{confirmedCredit(aggregate.confirmedMarks)}</p>}
      <p>{aggregate.maxMarks} marks available</p>
      {aggregate.pendingCount > 0 && <p>Parts pending review: {aggregate.pendingCount}</p>}
      {aggregate.missingCount > 0 && <p>Parts awaiting assessment: {aggregate.missingCount}</p>}
    </div>
  );
}

type Reference = Result["parts"][number]["reviewReasons"][number]["evidence"][number];

function evidenceLink(ref: Reference, result: Result, activeOnly = false) {
  const index = result.parts.findIndex(part => part.pin.questionId === ref.pin.questionId && part.pin.partId === ref.pin.partId);
  if (index < 0) return null;
  const { working, final, withdrawnFinals } = result.parts[index].evidence;
  const candidates = ref.field === "working" ? working.filter(block => !activeOnly || block.state === "active")
    : ref.field === "active_final" ? [final] : activeOnly ? [] : withdrawnFinals;
  const block = candidates.find(item => item?.id === ref.evidenceId);
  if (!block) return null;
  const bytes = new TextEncoder().encode(block.raw);
  if (!Number.isSafeInteger(ref.startByte) || !Number.isSafeInteger(ref.endByte) ||
      ref.startByte < 0 || ref.startByte >= ref.endByte || ref.endByte > bytes.length) return null;
  try {
    const snippet = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes.slice(ref.startByte, ref.endByte));
    return { href: "#" + encodeURIComponent(`part-${index}-evidence-${block.id}`), snippet };
  } catch {
    return null;
  }
}

function EvidenceLinks({ evidence, result }: { evidence: Reference[]; result: Result }) {
  const links = evidence.flatMap(ref => {
    const link = evidenceLink(ref, result);
    return link ? [link] : [];
  });
  if (!links.length) return null;
  return (
    <ul className="my-1 space-y-1">
      {links.map(({ href, snippet }, index) => (
        <li key={index}><a href={href} className="whitespace-pre-wrap break-words font-mono underline">{snippet}</a></li>
      ))}
    </ul>
  );
}

export function PilotResult({ initial }: { initial: Result }) {
  const [result, setResult] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function retry() {
    setBusy(true);
    setMessage("");
    try {
      const current = await practiceRequest<Result>(`submissions/${result.receipt.submissionId}/assessment`, {});
      setResult(previous => current.resultRevision >= previous.resultRevision ? current : previous);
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
        <AggregateState aggregate={result.aggregate} />
        {result.resultRevision === 0 && <Button type="button" variant="outline" onClick={retry} disabled={busy}>
          {busy ? "Checking…" : "Retry assessment"}
        </Button>}
        {message && <p role="status">{message}</p>}
      </section>
      {result.parts.map((part, index) => {
        const { evidence, attemptDisposition } = part;
        const { feedback } = part;
        const criterionFeedback = part.ledger.flatMap(row => {
          const fallback = criterionReasonLabels.get(row.reason);
          if (row.outcome !== "not_earned" || !fallback) return [];
          const diagnostic = part.state === "scored" && feedback?.revision === "i01-post-submission-feedback/v0.2" &&
            feedback.resultRevisionId === result.resultRevisionId && feedback.criterionId === row.criterionId &&
            feedback.reason === row.reason && feedback.evidence.pin.questionId === part.pin.questionId &&
            feedback.evidence.pin.partId === part.pin.partId && evidenceLink(feedback.evidence, result, true) ? feedback : null;
          const citations = [...row.evidence];
          if (diagnostic && !citations.some(ref => ref.evidenceId === diagnostic.evidence.evidenceId &&
              ref.field === diagnostic.evidence.field && ref.startByte === diagnostic.evidence.startByte &&
              ref.endByte === diagnostic.evidence.endByte)) citations.push(diagnostic.evidence);
          return [{ ...row, explanation: diagnostic?.explanation ?? fallback, evidence: citations }];
        });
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
            {(part.state === "pending" || part.state === "unsupported") && <p>{confirmedCredit(part.confirmedMarks)}</p>}
            {attemptDisposition !== null && (
              <dl className="flex flex-wrap gap-x-2">
                <dt className="font-medium">Attempt disposition</dt>
                <dd>{dispositionLabels[attemptDisposition]}</dd>
              </dl>
            )}
            {part.reviewReasons.map(({ reason, evidence }, reasonIndex) => (
              <div key={reasonIndex} className="rounded-md bg-muted/40 p-3">
                <p>{reasonLabel(reason)}</p>
                <EvidenceLinks evidence={evidence} result={result} />
              </div>
            ))}
            {part.ledger.some(row => row.outcome === "earned") && (
              <details>
                <summary className="cursor-pointer font-medium">Mark evidence</summary>
                <ul className="mt-2 space-y-2">
                  {part.ledger.filter(row => row.outcome === "earned").map(row => (
                    <li key={row.criterionId}>Credit {row.creditId}<EvidenceLinks evidence={row.evidence} result={result} /></li>
                  ))}
                </ul>
              </details>
            )}
            {criterionFeedback.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-medium">Criterion feedback</h3>
                <ul className="space-y-2">
                  {criterionFeedback.map(({ criterionId, creditId, explanation, evidence }) => (
                    <li key={criterionId}>
                      <p><span className="font-medium">Credit {creditId}.</span> {explanation}</p>
                      <EvidenceLinks evidence={evidence} result={result} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {blocks.map(block => (
              <div id={`part-${index}-evidence-${block.id}`} key={block.id} tabIndex={-1}
                className="scroll-mt-4 rounded-md border p-3 focus:outline focus:outline-2">
                <p className="mb-1 text-sm font-medium">{block.title}</p>
                <pre className="whitespace-pre-wrap break-words text-sm">{block.raw}</pre>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

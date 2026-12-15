import type { Aggregate } from "@/lib/practice-pilot/types";

export function confirmedCredit(marks: number) {
  if (marks === 0) return "No marks confirmed yet";
  return marks === 1 ? "1 mark confirmed" : `${marks} marks confirmed`;
}

export function ResultRevision({ revision }: { revision: number }) {
  return revision > 0 ? <p className="text-sm text-muted-foreground">Result revision {revision}</p> : null;
}

export function assessmentComplete({ state, pendingCount, missingCount }: Aggregate) {
  return state === "complete" && pendingCount === 0 && missingCount === 0;
}

export function AggregateState({ aggregate }: { aggregate: Aggregate }) {
  const { maxMarks, finalizedScore, confirmedMarks, pendingCount, missingCount } = aggregate;
  if (assessmentComplete(aggregate)) {
    return typeof finalizedScore === "number"
      ? <p className="font-medium">{finalizedScore} of {maxMarks} marks</p>
      : <p>No parts scored · {maxMarks} marks available</p>;
  }
  return (
    <div className="space-y-1">
      <p className="font-medium">{pendingCount ? "Marking incomplete" : "Awaiting assessment"}</p>
      {confirmedMarks !== null && <p>{confirmedCredit(confirmedMarks)}</p>}
      <p>{maxMarks} marks available</p>
      {pendingCount > 0 && <p>Parts pending review: {pendingCount}</p>}
      {missingCount > 0 && <p>Parts awaiting assessment: {missingCount}</p>}
    </div>
  );
}

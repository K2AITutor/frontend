import Link from "next/link";
import { pilotEnabled, pilotRequest } from "@/lib/practice-pilot/server";
import { SavedResult, pilotPath } from "@/lib/practice-pilot/types";
import { AggregateState, assessmentComplete, ResultRevision } from "./PilotResultSummary";

export async function PilotHistory({ summaryOnly = false, retryHref = "/student/submissions" }: {
  summaryOnly?: boolean;
  retryHref?: string;
}) {
  if (!pilotEnabled()) return null;
  const response = await pilotRequest("submissions");
  if (response.status === 404 || response.status === 403 || response.status === 401) return null;
  const results: SavedResult[] = response.ok ? await response.json() : [];

  return (
    <section id={summaryOnly ? undefined : "saved-results"}
      className={summaryOnly ? "min-w-0 space-y-3 rounded-xl border bg-card p-4 sm:p-6" : "space-y-3"}>
      <h2 className="text-lg font-semibold">{summaryOnly ? "Synthetic practice progress" : "Saved synthetic practice results"}</h2>
      {!response.ok && (
        <div className="space-y-2">
          <p role="status">Saved practice results are temporarily unavailable.</p>
          <a className="inline-flex min-h-11 items-center underline" href={retryHref}>Retry saved results</a>
        </div>
      )}
      {response.ok && !results.length && <p>Submit a practice response to see it here.</p>}
      {results.length > 0 && <PracticeProgress results={results} />}
      {summaryOnly && results.length > 0 && (
        <Link href="/student/submissions#saved-results" className="inline-flex min-h-11 items-center underline">
          View saved practice results
        </Link>
      )}
      {!summaryOnly && results.length > 0 && (
        <ul className="space-y-3">
          {results.map(({ receipt, title, aggregate, resultRevision }) => (
            <li key={receipt.submissionId} className="space-y-1 rounded-lg border p-4">
              <Link
                href={`${pilotPath}/result/${receipt.submissionId}`}
                className="inline-flex min-h-11 items-center font-medium underline"
              >
                {title} result
              </Link>
              <p className="text-sm text-muted-foreground"><time dateTime={receipt.acceptedAt}>
                {new Date(receipt.acceptedAt).toLocaleString("en-AU", { timeZone: "Australia/Melbourne" })}
              </time></p>
              <AggregateState aggregate={aggregate} />
              <ResultRevision revision={resultRevision} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PracticeProgress({ results }: { results: SavedResult[] }) {
  let awarded = 0;
  let awaiting = 0;
  let unscored = 0;
  let marks = 0;
  let available = 0;

  for (const { aggregate, resultRevision } of results) {
    if (!resultRevision || !assessmentComplete(aggregate)) {
      awaiting++;
    } else if (typeof aggregate.finalizedScore !== "number") {
      unscored++;
    } else {
      awarded++;
      marks += aggregate.finalizedScore;
      available += aggregate.maxMarks;
    }
  }

  return (
    <dl aria-label="Progress from saved practice results" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <dt className="text-sm text-muted-foreground">Completed awards</dt>
        <dd>{awarded}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Awaiting marks</dt>
        <dd>{awaiting}</dd>
      </div>
      {unscored > 0 && (
        <div>
          <dt className="text-sm text-muted-foreground">Completed without a score</dt>
          <dd>{unscored}</dd>
        </div>
      )}
      {awarded > 0 && (
        <div>
          <dt className="text-sm text-muted-foreground">Marks across completed awards</dt>
          <dd>{marks} of {available} marks</dd>
        </div>
      )}
    </dl>
  );
}

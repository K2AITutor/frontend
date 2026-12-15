import Link from "next/link";
import { pilotEnabled, pilotRequest } from "@/lib/practice-pilot/server";
import { SavedResult, pilotPath } from "@/lib/practice-pilot/types";
import { AggregateState } from "./PilotResult";

export async function PilotHistory({ showEmpty = false }: { showEmpty?: boolean }) {
  if (!pilotEnabled()) return null;
  const response = await pilotRequest("submissions");
  if (response.status === 404 || response.status === 403 || response.status === 401) return null;
  const results: SavedResult[] = response.ok ? await response.json() : [];
  if (response.ok && !results.length && !showEmpty) return null;

  return (
    <section id="saved-results" className="space-y-3">
      <h2 className="text-xl font-semibold">Saved synthetic practice results</h2>
      {!response.ok && <p role="status">Saved practice results are temporarily unavailable.</p>}
      {response.ok && !results.length && <p>Submit a practice response to see it here.</p>}
      {results.length > 0 && (
        <ul className="space-y-3">
          {results.map(({ receipt, title, aggregate }) => (
            <li key={receipt.submissionId} className="space-y-1 rounded-lg border p-4">
              <Link href={`${pilotPath}/result/${receipt.submissionId}`} className="font-medium underline">{title} result</Link>
              <p className="text-sm text-muted-foreground"><time dateTime={receipt.acceptedAt}>
                {new Date(receipt.acceptedAt).toLocaleString("en-AU", { timeZone: "Australia/Melbourne" })}
              </time></p>
              <AggregateState aggregate={aggregate} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

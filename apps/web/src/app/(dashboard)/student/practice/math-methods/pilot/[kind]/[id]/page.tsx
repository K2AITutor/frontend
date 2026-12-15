import Link from "next/link";
import { notFound } from "next/navigation";
import { PilotEntry } from "@/components/practice/pilot/PilotEntry";
import { PilotResult } from "@/components/practice/pilot/PilotResult";
import { pilotRequest } from "@/lib/practice-pilot/server";
import { pilotPath, Result, Session } from "@/lib/practice-pilot/types";

export default async function PilotDetail({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  if (!["session", "result"].includes(kind) || !/^[a-f0-9-]{36}$/.test(id)) notFound();
  const response = await pilotRequest(kind === "session" ? `sessions/${id}` : `submissions/${id}/result`);
  if ([401, 403, 404].includes(response.status)) notFound();

  const session: Session | null = response.ok && kind === "session" ? await response.json() : null;
  const result: Result | null = response.ok && kind === "result" ? await response.json() : null;

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 pb-14 sm:px-6">
      <div className="flex flex-wrap gap-4">
        <Link className="underline" href={pilotPath}>Back to practice pilot</Link>
        <Link className="underline" href="/student/submissions">My Submissions</Link>
      </div>
      <h1 className="text-2xl font-bold">{session ? session.assignment.title : kind === "result" ? "Practice result" : "Practice response"}</h1>
      {session && <PilotEntry key={session.id} session={session} />}
      {result && <PilotResult key={`${id}-${result.resultRevision}`} initial={result} />}
      {!response.ok && (
        <div className="space-y-2">
          <p role="status">Practice data is temporarily unavailable.</p>
          <a className="inline-flex min-h-11 items-center underline" href={`${pilotPath}/${kind}/${id}`}>Retry practice data</a>
        </div>
      )}
    </div>
  );
}

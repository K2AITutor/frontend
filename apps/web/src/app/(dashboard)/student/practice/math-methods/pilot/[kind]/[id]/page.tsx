import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
  if (session?.receipt) redirect(`${pilotPath}/result/${session.receipt.submissionId}`);
  const result: Result | null = response.ok && kind === "result" ? await response.json() : null;

  return (
    <main className="mx-auto max-w-4xl space-y-5 p-6 pb-20">
      <div className="flex flex-wrap gap-4">
        <Link className="underline" href={pilotPath}>Back to practice pilot</Link>
        <Link className="underline" href="/student/submissions">My Submissions</Link>
      </div>
      <h1 className="text-2xl font-bold">{session ? session.assignment.title : kind === "result" ? "Practice result" : "Practice response"}</h1>
      {session && <PilotEntry session={session} />}
      {result && <PilotResult key={`${id}-${result.resultRevision}`} initial={result} />}
      {!response.ok && <p role="status">Practice data is temporarily unavailable. Reload this page to try again.</p>}
    </main>
  );
}

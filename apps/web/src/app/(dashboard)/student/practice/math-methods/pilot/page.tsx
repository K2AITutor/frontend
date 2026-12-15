import Link from "next/link";
import { notFound } from "next/navigation";
import { PilotStart } from "@/components/practice/pilot/PilotStart";
import { PilotHistory } from "@/components/practice/pilot/PilotHistory";
import { pilotRequest } from "@/lib/practice-pilot/server";
import { Choice, pilotPath } from "@/lib/practice-pilot/types";

export default async function PilotPage() {
  const response = await pilotRequest("inventory");
  if ([401, 403, 404].includes(response.status)) notFound();
  const choices: Choice[] = response.ok ? await response.json() : [];
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 pb-14 sm:px-6">
      <Link className="underline" href="/student/practice/math-methods/topic">Back to topic practice</Link>
      <div>
        <h1 className="text-2xl font-bold">Mathematical Methods practice pilot</h1>
        <p className="mt-2 text-muted-foreground">Internal synthetic practice. Marking criteria are provisional and await teacher validation.</p>
      </div>
      {response.ok ? <PilotStart choices={choices} /> : <p role="status">Practice inventory is temporarily unavailable.</p>}
      <PilotHistory retryHref={pilotPath} />
    </div>
  );
}

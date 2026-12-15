"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/dashboard/ui/button";
import { practiceRequest } from "@/lib/practice-pilot/client";
import { Choice, pilotPath, Session } from "@/lib/practice-pilot/types";

export function PilotStart({ choices }: { choices: Choice[] }) {
  const router = useRouter();
  const keys = useRef(new Map<string, string>());
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState(false);

  async function start(selection: string) {
    const key = keys.current.get(selection) ?? crypto.randomUUID();
    keys.current.set(selection, key);
    setBusy(selection);
    setError(false);
    try {
      const session = await practiceRequest<Session>("sessions", { key, body: { selection } });
      router.push(`${pilotPath}/session/${session.id}`);
    } catch {
      setBusy(undefined);
      setError(true);
    }
  }

  return (
    <>
      {error && <p role="alert">The practice session could not be opened. Try again.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {choices.map(choice => (
          <li key={choice.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
            <div><h2 className="font-semibold">{choice.title}</h2><p className="text-sm text-muted-foreground">{choice.maxMarks} marks available</p></div>
            <Button className="min-h-11 max-w-full whitespace-normal" type="button" disabled={Boolean(busy)} onClick={() => start(choice.id)}>
              {busy === choice.id ? "Opening…" : `Start ${choice.title}`}
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}

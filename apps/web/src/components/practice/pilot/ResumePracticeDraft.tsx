"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/dashboard/ui/button";
import { practiceRequest } from "@/lib/practice-pilot/client";
import { draftResumeKey, draftStorageKey, restoreDraft } from "@/lib/practice-pilot/draft";
import { pilotPath, Session } from "@/lib/practice-pilot/types";

export function ResumePracticeDraft() {
  const { data } = useSession();
  const ownerId = (data?.user as { id?: string } | undefined)?.id;
  const [available, setAvailable] = useState<{ ownerId: string; sessionId: string } | null>(null);

  useEffect(() => {
    if (!ownerId) return;
    let cancelled = false;

    async function check(ownerId: string) {
      try {
        const sessionId = sessionStorage.getItem(draftResumeKey(ownerId));
        if (!sessionId || !/^[a-f0-9-]{36}$/.test(sessionId)) return;
        const draft = sessionStorage.getItem(draftStorageKey(sessionId));
        if (!draft) return;
        const session = await practiceRequest<Session>(`sessions/${sessionId}`);
        if (session.receipt || session.id !== sessionId) return;
        restoreDraft(draft, session);
        if (!cancelled) setAvailable({ ownerId, sessionId });
      } catch {
        // A draft is offered only when this tab and the owner session can reopen it.
      }
    }

    void check(ownerId);
    return () => { cancelled = true; };
  }, [ownerId]);

  if (!available || available.ownerId !== ownerId) return null;
  return (
    <Button asChild variant="outline" className="min-h-11 max-w-full whitespace-normal">
      <Link href={`${pilotPath}/session/${available.sessionId}`}>Resume practice draft in this tab</Link>
    </Button>
  );
}

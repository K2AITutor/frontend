"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/dashboard/ui/button";
import { PilotRequestError, practiceRequest } from "@/lib/practice-pilot/client";
import { createDraft, draftResumeKey, draftStorageKey, PilotDraft, restoreDraft } from "@/lib/practice-pilot/draft";
import { PartKey, Receipt, Result, Session, pilotPath } from "@/lib/practice-pilot/types";
import { evidenceFocus, FieldIssue, MathsEvidenceFields, mathsEvidenceFields } from "./MathsEvidenceFields";

const partName = ({ partId }: PartKey) => partId === "main" ? "Response" : `Part ${partId}`;
const partPrefix = (index: number) => `pilot-entry-part-${index}`;

function fieldIssues(draft: PilotDraft): FieldIssue[] {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder("utf-8", { ignoreBOM: true });

  return draft.parts.flatMap(({ pin, evidence }, index) =>
    mathsEvidenceFields(evidence, partPrefix(index)).flatMap(({ raw, fieldId, label }) => {
      const bytes = encoder.encode(raw);
      const message = bytes.length > 4096 ? "Shorten this field to 4,096 bytes or fewer."
        : decoder.decode(bytes) !== raw ? "Replace the unsupported character in this field." : "";
      return message ? [{ id: fieldId, label: `${label} · ${partName(pin)}`, message }] : [];
    }),
  );
}

export function PilotEntry({ session }: { session: Session }) {
  const { data } = useSession();
  const ownerId = (data?.user as { id?: string } | undefined)?.id;
  const path = `sessions/${session.id}`;
  const storageKey = draftStorageKey(session.id);
  const [draft, setDraft] = useState<PilotDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [issues, setIssues] = useState<FieldIssue[]>([]);
  const [message, setMessage] = useState("");
  const [storageNotice, setStorageNotice] = useState("");
  const [{ receipt, openAutomatically }, setSavedResponse] = useState({
    receipt: session.receipt,
    openAutomatically: false,
  });
  const [receiptChecked, setReceiptChecked] = useState(false);
  const currentDraft = useRef<PilotDraft | null>(null);
  const submitting = useRef(false);
  const composing = useRef<EventTarget | null>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  const resultHref = receipt ? `${pilotPath}/result/${receipt.submissionId}` : null;

  useEffect(() => {
    let saved: PilotDraft | null = null;
    try {
      const serialized = sessionStorage.getItem(storageKey);
      if (serialized !== null) saved = restoreDraft(serialized, session);
    } catch {
      setStorageNotice("Draft recovery is unavailable. Keep this tab open while you work.");
    }

    const initial = saved ?? (session.receipt ? null : createDraft(session));
    currentDraft.current = initial;
    setDraft(initial);
    if (!session.receipt) return;
    if (!saved) {
      setSavedResponse({ receipt: session.receipt, openAutomatically: true });
      return;
    }
    if (!saved.operationKey) {
      setReceiptChecked(true);
      return;
    }

    let cancelled = false;
    practiceRequest<{ receipt: Receipt | null; matchedOperation: boolean }>(
      `${path}/receipt`, undefined, saved.operationKey,
    ).then(lookup => {
      if (cancelled) return;
      if (lookup.receipt && lookup.matchedOperation) {
        setSavedResponse({ receipt: lookup.receipt, openAutomatically: true });
      } else if (lookup.receipt) setReceiptChecked(true);
      else setMessage("This tab’s copy could not be matched to the saved response.");
    }).catch(() => {
      if (!cancelled) setMessage("This tab’s copy could not be matched to the saved response.");
    });
    return () => { cancelled = true; };
  }, [path, session, storageKey]);

  useEffect(() => {
    if (!openAutomatically || !resultHref) return;
    try { sessionStorage.removeItem(storageKey); } catch { /* Receipt is authoritative. */ }
    // The fallback link is committed before opening the saved receipt as a new document.
    window.location.replace(resultHref);
  }, [openAutomatically, resultHref, storageKey]);

  useEffect(() => {
    if (issues.length === 1) document.getElementById(issues[0].id)?.focus();
    else if (issues.length || message) errorSummary.current?.focus();
  }, [issues, message]);

  function persist(next: PilotDraft) {
    currentDraft.current = next;
    setDraft(next);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
      setStorageNotice("");
    } catch {
      setStorageNotice("This draft could not be saved in this tab. Keep the tab open to preserve your latest edits.");
      return;
    }
    if (ownerId) {
      try { sessionStorage.setItem(draftResumeKey(ownerId), session.id); }
      catch { /* The draft itself can still be opened from its session URL. */ }
    }
  }

  async function recover(key: string) {
    const lookup = await practiceRequest<{ receipt: Receipt | null; matchedOperation: boolean }>(`${path}/receipt`, undefined, key);
    if (!lookup.receipt) return false;
    if (lookup.matchedOperation) setSavedResponse({ receipt: lookup.receipt, openAutomatically: true });
    else {
      setSavedResponse({ receipt: lookup.receipt, openAutomatically: false });
      setReceiptChecked(true);
      setMessage("Another submission saved this response. The fields below show this tab’s unsent copy.");
    }
    return true;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const previous = currentDraft.current;
    if (!previous || submitting.current || receipt || composing.current) return;
    setMessage("");
    const errors = fieldIssues(previous);
    setIssues(errors);
    if (errors.length) return;

    const key = previous.operationKey ?? crypto.randomUUID();
    const body = {
      expectedDraftRevision: session.draftRevision,
      parts: previous.parts.map(({ pin: { questionId, partId }, evidence }) => ({ questionId, partId, evidence })),
    };

    submitting.current = true;
    setBusy(true);
    // Freeze and checkpoint the request before sending it. Recovery reuses both the key and the exact evidence.
    persist({ ...previous, operationKey: key });
    try {
      if (previous.operationKey && await recover(key)) return;
      const result = await practiceRequest<Result>(`${path}/submissions`, { key, body });
      setSavedResponse({ receipt: result.receipt, openAutomatically: true });
    } catch (error) {
      if (error instanceof PilotRequestError && [413, 422].includes(error.status)) {
        persist({ ...previous, operationKey: null });
        setMessage("The response is too large or has conflicting evidence. Shorten long fields or review your blank choices, then try again.");
      } else {
        try {
          if (await recover(key)) return;
        } catch {
          // Keep the request frozen so the next attempt can check the same receipt.
        }
        setMessage("Submission could not be confirmed. Check the receipt and retry with the same response.");
      }
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const savedLink = resultHref && <a className={`inline-flex min-h-11 items-center underline ${evidenceFocus}`}
    href={resultHref}>Open saved response</a>;
  if (!draft) return savedLink || <p role="status">Opening response…</p>;

  return (
    <form onSubmit={submit} className="min-w-0 space-y-6"
      onCompositionStart={event => { composing.current = event.target; }}
      onCompositionEnd={event => { if (composing.current === event.target) composing.current = null; }}
      onPointerDownCapture={event => {
        if (composing.current && event.target !== composing.current) event.preventDefault();
      }}
      onClickCapture={event => {
        if (composing.current && event.target !== composing.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}>
      <p role="status" className="text-sm text-muted-foreground">
        {storageNotice || (receipt
          ? openAutomatically ? "Response saved."
            : receiptChecked ? "This tab contains an unsent copy. Open the saved response to see the submitted evidence."
              : "This tab contains a local copy. Open the saved response to see the submitted evidence."
          : "Draft edits are kept in this browser tab. Submit response to save them for marking.")}
      </p>
      {(message || issues.length > 1) && (
        <div ref={errorSummary} tabIndex={-1} className={`rounded-md border p-3 ${evidenceFocus}`} role="status">
          <p>{message || "Review the highlighted fields before submitting."}</p>
          {issues.length > 1 && <ul className="mt-2 list-inside list-disc">
            {issues.map(issue => <li key={issue.id}><a className="underline" href={`#${issue.id}`}
              onClick={event => {
                event.preventDefault();
                document.getElementById(issue.id)?.focus();
              }}>{issue.label}</a> {issue.message}</li>)}
          </ul>}
        </div>
      )}
      {session.assignment.parts.map(({ pin, prompt, stimulus, maxMarks }, index) => (
        <fieldset key={`${pin.questionId}-${pin.partId}`}
          className="min-w-0 space-y-4 rounded-lg border p-4 sm:p-5">
          <legend className="px-1 font-semibold">{partName(pin)} · {maxMarks} marks available</legend>
          {stimulus && (index === 0 || stimulus !== session.assignment.parts[index - 1].stimulus) &&
            <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{stimulus}</p>}
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{prompt}</p>
          <MathsEvidenceFields prefix={partPrefix(index)} part={partName(pin)} item={draft.parts[index].evidence} issues={issues}
            locked={busy || Boolean(draft.operationKey) || Boolean(receipt)}
            update={change => {
              const current = currentDraft.current;
              if (!current || current.operationKey || receipt) return;
              setIssues([]);
              persist({ ...current, parts: current.parts.map((part, position) =>
                position === index ? { ...part, evidence: change(part.evidence) } : part) });
            }} />
        </fieldset>
      ))}
      {savedLink || <Button type="submit" className={`min-h-11 ${evidenceFocus}`} disabled={busy}>
        {busy ? "Checking submission…" : draft.operationKey ? "Check receipt and retry" : "Submit response"}
      </Button>}
    </form>
  );
}

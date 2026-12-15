"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/dashboard/ui/button";
import { PilotRequestError, practiceRequest } from "@/lib/practice-pilot/client";
import { Evidence, PartKey, Receipt, Result, Session, pilotPath } from "@/lib/practice-pilot/types";

const emptyEvidence = (): Evidence => ({ intent: "response", working: [], final: null, withdrawnFinals: [] });
const fieldClass = "mt-1 w-full rounded-md border bg-background p-3 font-mono text-sm";

function EvidenceFields({ item, label, update }: { item: Evidence; label: string; update: (item: Evidence) => void }) {
  const { working, final, withdrawnFinals } = item;
  const hasActive = working.some(block => block.state === "active" && block.raw.trim()) || Boolean(final?.raw.trim());

  function addWorking() {
    update({ ...item, intent: "response", working: [...working, { id: crypto.randomUUID(), state: "active", raw: "" }] });
  }

  return (
    <div className="space-y-4">
      {working.map((block, index) => {
        const withdrawn = block.state === "withdrawn";
        const fieldId = `${label}-working-${index + 1}`;
        return (
          <div key={block.id}>
            <label htmlFor={fieldId} className="font-medium">Working {index + 1}</label>
            <textarea id={fieldId} rows={3} className={fieldClass} value={block.raw} readOnly={withdrawn}
              onChange={event => update({ ...item, intent: "response", working: working.map(other =>
                other.id === block.id ? { ...block, raw: event.target.value } : other) })} />
            <Button type="button" variant="outline" size="sm" onClick={() => update({
              ...item, intent: "response", working: working.map(other => other.id === block.id
                ? { ...block, state: withdrawn ? "active" : "withdrawn" } : other),
            })}>{withdrawn ? `Restore working ${index + 1}` : `Withdraw working ${index + 1}`}</Button>
          </div>
        );
      })}
      <Button type="button" variant="outline" onClick={addWorking} disabled={working.length >= 32}>Add working</Button>
      <div>
        <label htmlFor={`${label}-final`} className="block font-medium">Final answer</label>
        <textarea id={`${label}-final`} rows={2} className={fieldClass} value={final?.raw ?? ""}
          onChange={event => update({ ...item, intent: "response",
            final: { id: final?.id ?? crypto.randomUUID(), raw: event.target.value } })} />
        <Button type="button" variant="outline" size="sm" disabled={!final?.raw.trim() || withdrawnFinals.length >= 32}
          onClick={() => update({ ...item, final: null, withdrawnFinals: [...withdrawnFinals, final] })}>Withdraw final answer</Button>
      </div>
      {withdrawnFinals.map((block, index) => (
        <div key={block.id}>
          <p className="text-sm font-medium">Withdrawn final answer {index + 1}</p>
          <pre className="my-2 whitespace-pre-wrap break-words rounded-md border p-3">{block.raw}</pre>
          <Button type="button" variant="outline" size="sm" disabled={Boolean(final?.raw.trim())}
            onClick={() => update({ ...item, intent: "response", final: block,
              withdrawnFinals: withdrawnFinals.filter(other => other.id !== block.id) })}>
            Restore final answer {index + 1}
          </Button>
        </div>
      ))}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" disabled={hasActive} checked={item.intent === "blank"}
          onChange={event => update({ ...item, intent: event.target.checked ? "blank" : "response" })} />
        Leave this part blank
      </label>
    </div>
  );
}

type Submit = { key: string; body: { expectedDraftRevision: number; parts: (PartKey & { evidence: Evidence })[] } };

export function PilotEntry({ session }: { session: Session }) {
  const router = useRouter();
  const [items, setItems] = useState(() => session.assignment.parts.map((): Evidence => ({
    ...emptyEvidence(), working: [{ id: crypto.randomUUID(), raw: "", state: "active" }],
  })));
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [message, setMessage] = useState("");
  const [otherReceipt, setOtherReceipt] = useState<Receipt>();
  const operation = useRef<Submit | undefined>(undefined);
  const path = `sessions/${session.id}`;

  async function recover(key: string) {
    const lookup = await practiceRequest<{ receipt: Receipt | null; matchedOperation: boolean }>(`${path}/receipt`, undefined, key);
    if (!lookup.receipt) return false;
    if (!lookup.matchedOperation) {
      setOtherReceipt(lookup.receipt);
      setMessage("A response was saved from another submission. The text shown here is your unsent copy.");
    } else {
      router.replace(`${pilotPath}/result/${lookup.receipt.submissionId}`);
    }
    return true;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || otherReceipt) return;
    const previous = operation.current;
    const next = previous ?? {
      key: crypto.randomUUID(),
      body: { expectedDraftRevision: session.draftRevision, parts: session.assignment.parts.map(({ pin }, index) => ({
        questionId: pin.questionId, partId: pin.partId, evidence: items[index],
      })) },
    };
    operation.current = next;
    setBusy(true);
    setMessage("");
    try {
      if (previous && await recover(next.key)) return;
      const result = await practiceRequest<Result>(`${path}/submissions`, next);
      router.replace(`${pilotPath}/result/${result.receipt.submissionId}`);
    } catch (error) {
      if (error instanceof PilotRequestError && [413, 422].includes(error.status)) {
        operation.current = undefined;
        setUncertain(false);
        setMessage("The response is too large or has conflicting evidence. Shorten long blocks or check your blank choices and try again.");
      } else {
        setUncertain(true);
        try {
          if (await recover(next.key)) return;
        } catch {
          // Keep the same snapshot and operation identity for the next recovery attempt.
        }
        setMessage("Submission could not be confirmed. Check the receipt and retry with the same response.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {session.assignment.parts.map(({ pin, prompt, stimulus, maxMarks }, index) => (
        <fieldset key={`${pin.questionId}-${pin.partId}`} disabled={busy || uncertain || Boolean(otherReceipt)}
          className="space-y-4 rounded-lg border p-5">
          <legend className="px-1 font-semibold">{pin.partId === "main" ? "Response" : `Part ${pin.partId}`} · {maxMarks} marks available</legend>
          {stimulus && (index === 0 || stimulus !== session.assignment.parts[index - 1].stimulus) &&
            <p className="whitespace-pre-wrap">{stimulus}</p>}
          <p className="whitespace-pre-wrap">{prompt}</p>
          <EvidenceFields label={`part-${index}`} item={items[index]} update={updated => setItems(current =>
            current.map((item, itemIndex) => itemIndex === index ? updated : item))} />
        </fieldset>
      ))}
      {message && <p role="status" className="rounded-md border p-3">{message}</p>}
      {otherReceipt ? <Link className="underline" href={`${pilotPath}/result/${otherReceipt.submissionId}`}>Open saved response</Link>
        : <Button type="submit" disabled={busy}>{busy ? "Checking submission…" : uncertain ? "Check receipt and retry" : "Submit response"}</Button>}
    </form>
  );
}

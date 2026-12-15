"use client";

import { KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/dashboard/ui/button";
import { Evidence } from "@/lib/practice-pilot/types";

const symbols = [
  ["/", "division slash"], ["^", "power"], ["(", "open parenthesis"], [")", "close parenthesis"],
  ["[", "open square bracket"], ["]", "close square bracket"], ["−", "minus"],
  ["≤", "less than or equal to"], ["≥", "greater than or equal to"], ["√", "square root"], ["∪", "union"],
];

export const evidenceFocus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring";
const actionClass = `min-h-11 whitespace-normal ${evidenceFocus}`;
const fieldClass = `mt-1 w-full rounded-md border bg-background p-3 font-mono text-base ${evidenceFocus}`;

export type FieldIssue = { id: string; label: string; message: string };

export function mathsEvidenceFields(item: Evidence, prefix: string) {
  return [
    ...item.working.map((block, index) => ({
      ...block, fieldId: `${prefix}-working-${block.id}`, label: `Working ${index + 1}`,
    })),
    { ...item.final, raw: item.final?.raw ?? "", fieldId: `${prefix}-final`, label: "Final answer" },
    ...item.withdrawnFinals.map((block, index) => ({
      ...block, fieldId: `${prefix}-withdrawn-${block.id}`, label: `Withdrawn final answer ${index + 1}`,
    })),
  ];
}

export function MathsEvidenceFields({ item, prefix, part, issues, locked, update }: {
  item: Evidence;
  prefix: string;
  part: string;
  issues: FieldIssue[];
  locked: boolean;
  update: (change: (previous: Evidence) => Evidence) => void;
}) {
  const { working, final, withdrawnFinals } = item;
  const fields = mathsEvidenceFields(item, prefix);
  const finalField = fields[working.length];
  const hasActive = working.some(block => block.state === "active" && block.raw.trim()) || Boolean(final?.raw.trim());
  const [targetId, setTargetId] = useState("");
  const [composition, setComposition] = useState<{ id: string; raw: string } | null>(null);
  const composingField = useRef("");
  const pendingFocus = useRef("");
  const [announcement, setAnnouncement] = useState("");

  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = "";
  }, [item]);

  function write(id: string, raw: string) {
    if (fields.find(field => field.fieldId === id)?.raw === raw) return;
    if (item.intent === "blank") setAnnouncement("Blank choice cleared.");
    update(previous => id === finalField.fieldId
      ? { ...previous, intent: "response", final: { id: previous.final?.id ?? crypto.randomUUID(), raw } }
      : { ...previous, intent: "response", working: previous.working.map(block =>
          `${prefix}-working-${block.id}` === id ? { ...block, raw } : block) });
  }

  function editor(field: typeof fields[number], isFinal: boolean, withdrawn = false) {
    const { fieldId, raw, label } = field;
    const readOnly = locked || withdrawn;
    const hintId = `${fieldId}-hint`;
    const issue = issues.find(issue => issue.id === fieldId);
    return (
      <div key={fieldId}>
        <label htmlFor={fieldId} className="block font-medium">
          {label}{withdrawn && " · withdrawn"}<span className="sr-only"> · {part}</span>
        </label>
        <p id={hintId} className="text-sm text-muted-foreground">{locked ? "This copy is read-only." : withdrawn ? "Restore this working to edit it."
          : isFinal ? "Enter the answer you want marked as final. Shift+Enter adds a line."
            : "Enter your calculations and reasoning. Use a new line for each step."}</p>
        <textarea id={fieldId} rows={isFinal ? 2 : 3} className={fieldClass} readOnly={readOnly}
          value={composition?.id === fieldId ? composition.raw : raw}
          aria-describedby={issue ? `${hintId} ${fieldId}-error` : hintId}
          aria-invalid={issue ? true : undefined} spellCheck={false} autoCapitalize="off" autoComplete="off"
          onFocus={() => { if (!readOnly) setTargetId(fieldId); }}
          onCompositionStart={event => {
            composingField.current = fieldId;
            setComposition({ id: fieldId, raw: event.currentTarget.value });
          }}
          onCompositionEnd={event => {
            composingField.current = "";
            setComposition(null);
            write(fieldId, event.currentTarget.value);
          }}
          onChange={event => {
            const value = event.currentTarget.value;
            if (composingField.current === fieldId) setComposition({ id: fieldId, raw: value });
            else write(fieldId, value);
          }}
          onKeyDown={isFinal ? (event: KeyboardEvent<HTMLTextAreaElement>) => {
            if (event.key !== "Enter" || event.shiftKey || composingField.current ||
                event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
            event.preventDefault();
          } : undefined}
        />
        {issue && <p id={`${fieldId}-error`} className="text-sm text-destructive">{issue.message}</p>}
      </div>
    );
  }

  const targets = [...fields.slice(0, working.length).filter((_, index) => working[index].state === "active"), finalField];
  const target = targets.find(field => field.fieldId === targetId) ?? targets[0];

  function insert(symbol: string) {
    const input = document.getElementById(target.fieldId);
    if (!(input instanceof HTMLTextAreaElement) || input.readOnly || composingField.current) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    input.focus();
    input.setRangeText(symbol, start, end, "end");
    write(target.fieldId, input.value);
  }

  return (
    <div className="min-w-0 space-y-4">
      {fields.slice(0, working.length).map((field, index) => editor(field, false, working[index].state === "withdrawn"))}
      {editor(finalField, true)}
      {!locked && <details onKeyDown={event => {
        if (event.key !== "Escape" || composingField.current || !event.currentTarget.open) return;
        event.preventDefault();
        event.currentTarget.open = false;
        event.currentTarget.querySelector("summary")?.focus();
      }}>
        <summary className={`min-h-11 w-fit cursor-pointer rounded-md py-3 font-medium ${evidenceFocus}`}>Maths symbols</summary>
        <p id={`${prefix}-symbol-help`} className="mb-2 text-sm text-muted-foreground">
          Insert at the cursor in {target.label}.
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={`Insert maths symbols · ${part}`}
          aria-describedby={`${prefix}-symbol-help`}>
          {symbols.map(([symbol, name]) => (
            <Button key={symbol} type="button" variant="outline" aria-label={`Insert ${name}`}
              className={`min-h-11 min-w-11 ${evidenceFocus}`} onClick={() => insert(symbol)}>{symbol}</Button>
          ))}
        </div>
      </details>}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className={actionClass} disabled={locked || working.length >= 32}
          onClick={() => {
            const id = crypto.randomUUID();
            pendingFocus.current = `${prefix}-working-${id}`;
            update(previous => ({ ...previous, intent: "response", working: [...previous.working, { id, state: "active", raw: "" }] }));
          }}>Add working</Button>
        {working.map((block, index) => {
          const withdrawn = block.state === "withdrawn";
          const label = `Working ${index + 1}`;
          return (
            <Button key={block.id} type="button" variant="outline" className={actionClass} disabled={locked}
              onClick={() => {
                update(previous => ({
                  ...previous, intent: "response", working: previous.working.map(other => other.id === block.id
                    ? { ...other, state: withdrawn ? "active" : "withdrawn" } : other),
                }));
                setAnnouncement(`${label} ${withdrawn ? "restored" : "withdrawn"}.`);
              }}>{withdrawn ? "Restore" : "Withdraw"} working {index + 1}</Button>
          );
        })}
        <Button type="button" variant="outline" className={actionClass}
          disabled={locked || !final?.raw.length || withdrawnFinals.length >= 32}
          onClick={() => {
            if (!final) return;
            pendingFocus.current = finalField.fieldId;
            update(previous => ({ ...previous, final: null, withdrawnFinals: [...previous.withdrawnFinals, final] }));
            setAnnouncement("Final answer withdrawn.");
          }}>Withdraw final answer</Button>
      </div>
      {withdrawnFinals.map((block, index) => {
        const { fieldId, label } = fields[working.length + 1 + index];
        const issue = issues.find(issue => issue.id === fieldId);
        return (
          <div key={block.id}>
            <p id={`${fieldId}-label`} className="text-sm font-medium">{label}</p>
            <pre id={fieldId} tabIndex={-1} aria-labelledby={`${fieldId}-label`}
              className={`my-2 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-md border p-3 ${evidenceFocus}`}>{block.raw}</pre>
            {issue && <p className="text-sm text-destructive">{issue.message}</p>}
            <Button type="button" variant="outline" className={actionClass} disabled={locked || Boolean(final?.raw.length)}
              onClick={() => {
                pendingFocus.current = finalField.fieldId;
                update(previous => ({
                  ...previous, intent: "response", final: block,
                  withdrawnFinals: previous.withdrawnFinals.filter(other => other.id !== block.id),
                }));
                setAnnouncement("Final answer restored.");
              }}>Restore final answer {index + 1}</Button>
          </div>
        );
      })}
      <label className="flex min-h-11 w-fit items-center gap-2 text-sm">
        <input type="checkbox" className={evidenceFocus} disabled={locked || hasActive} checked={item.intent === "blank"}
          onChange={event => {
            const checked = event.target.checked;
            update(previous => ({ ...previous, intent: checked ? "blank" : "response" }));
          }} />
        Leave this part blank
      </label>
      <p className="sr-only" role="status">{announcement}</p>
    </div>
  );
}

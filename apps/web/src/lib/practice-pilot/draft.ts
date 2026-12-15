import { Block, Evidence, Session } from "./types";

type Pin = Session["assignment"]["parts"][number]["pin"];
export type PilotDraft = {
  parts: { pin: Pin; evidence: Evidence }[];
  operationKey: string | null;
};

export function draftResumeKey(ownerId: string) {
  return `practice-pilot:resume:v1:${ownerId}`;
}

export function draftStorageKey(sessionId: string) {
  return `practice-pilot:draft:v1:${sessionId}`;
}

export function createDraft(session: Session): PilotDraft {
  return {
    parts: session.assignment.parts.map(({ pin }) => ({
      pin,
      evidence: {
        intent: "response",
        working: [{ id: crypto.randomUUID(), state: "active", raw: "" }],
        final: null,
        withdrawnFinals: [],
      },
    })),
    operationKey: null,
  };
}

function isBlock(value: unknown): value is Block {
  const block = value as Block;
  return typeof block?.id === "string" && typeof block.raw === "string";
}

function isEvidence(value: unknown): value is Evidence {
  const item = value as Evidence;
  return (item?.intent === "response" || item?.intent === "blank") &&
    (item.final === null || isBlock(item.final)) &&
    Array.isArray(item.working) && item.working.length <= 32 &&
    item.working.every(block => isBlock(block) && (block.state === "active" || block.state === "withdrawn")) &&
    Array.isArray(item.withdrawnFinals) && item.withdrawnFinals.length <= 32 && item.withdrawnFinals.every(isBlock);
}

export function restoreDraft(serialized: string, session: Session): PilotDraft {
  const draft: PilotDraft = JSON.parse(serialized);
  if (!Array.isArray(draft?.parts) || draft.parts.length !== session.assignment.parts.length ||
      !(draft.operationKey === null || (typeof draft.operationKey === "string" && /^[\da-f-]{36}$/.test(draft.operationKey))) ||
      !draft.parts.every((part, index) => JSON.stringify(part?.pin) === JSON.stringify(session.assignment.parts[index].pin) &&
        isEvidence(part.evidence))) {
    throw new Error("Invalid Practice draft");
  }
  return draft;
}

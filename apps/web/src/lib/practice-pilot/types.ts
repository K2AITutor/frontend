export const pilotPath = "/student/practice/math-methods/pilot";

export type PartKey = { questionId: string; partId: string };
type PracticePin = PartKey & {
  channel: "internal-synthetic-practice";
  releaseId: string;
  releaseDigest: string;
  questionRevisionId: string;
  questionDigest: string;
  rubricRevisionId: string;
  rubricDigest: string;
};
export type Block = { id: string; raw: string };
export type Evidence = {
  intent: "response" | "blank";
  working: (Block & { state: "active" | "withdrawn" })[];
  final: Block | null;
  withdrawnFinals: Block[];
};

type AssignedPart = { pin: PracticePin; maxMarks: number; stimulus: string; prompt: string };
export type Choice = { id: string; title: string; maxMarks: number };
export type Receipt = { submissionId: string; receiptId: string; acceptedAt: string };
export type Session = {
  id: string;
  draftRevision: number;
  assignment: { id: string; title: string; parts: AssignedPart[] };
  receipt: Receipt | null;
};

export type Aggregate = {
  state: "complete" | "incomplete";
  maxMarks: number;
  confirmedMarks: number | null;
  finalizedScore: number | null;
  missingCount: number;
  pendingCount: number;
};

export type SavedResult = {
  receipt: Receipt;
  title: string;
  aggregate: Aggregate;
  resultRevision: number;
};

export type EvidenceRef = {
  receiptId: string;
  responseDigest: string;
  pin: PracticePin;
  evidenceId: string;
  field: "working" | "active_final" | "withdrawn_final";
  startByte: number;
  endByte: number;
};

type CriterionFeedback = {
  revision: string;
  resultRevisionId: string;
  criterionId: string;
  reason: string;
  explanation: string;
  evidence: EvidenceRef;
};

type ReviewReason = { reason: string; evidence: EvidenceRef[] };

export type Result = {
  receipt: Receipt;
  resultRevisionId: string | null;
  aggregate: Aggregate;
  resultRevision: number;
  parts: {
    pin: PracticePin;
    evidence: Evidence;
    maxMarks: number;
    state: "scored" | "withdrawn" | "pending" | "unsupported" | "no_attempt" | "no_genuine_attempt" | "blank" | "awaiting_assessment";
    attemptDisposition: "attempted" | "not_attempted" | "wholly_withdrawn" | "undetermined" | null;
    awardState: "finalized" | "pending_review" | "not_applicable" | null;
    confirmedMarks: number | null;
    finalizedScore: number | null;
    reviewReasons: ReviewReason[];
    feedback?: CriterionFeedback;
    criterionFeedback?: CriterionFeedback[];
    pendingCredits: (ReviewReason & { creditId: string })[];
    ledger: (ReviewReason & {
      criterionId: string;
      creditId: string;
      outcome: "earned" | "not_earned" | "pending_review";
      marks: number;
      basis: "ordinary" | "true_result" | "follow_through" | null;
    })[];
  }[];
};

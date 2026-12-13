export type { AttemptRecord } from "@aitutor/shared";
import type { AttemptRecord } from "@aitutor/shared";

function key(examKey: string) {
  return `exam_attempts:${examKey}`;
}

export function loadExamAttempts(examKey: string): AttemptRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key(examKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExamAttempt(examKey: string, rec: AttemptRecord) {
  if (typeof window === "undefined") return;
  const existing = loadExamAttempts(examKey);
  existing.push(rec);
  localStorage.setItem(key(examKey), JSON.stringify(existing));
}

export function clearExamAttempts(examKey: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key(examKey));
}

function reviewKey(examKey: string, userId: string, reviewId: string) {
  return `exam_review:${userId}:${examKey}:${reviewId}`;
}

export function saveExamReview(examKey: string, userId: string, attempts: AttemptRecord[]) {
  const reviewId = crypto.randomUUID();
  sessionStorage.setItem(reviewKey(examKey, userId, reviewId), JSON.stringify(attempts));
  return reviewId;
}

export function loadExamReview(examKey: string, userId: string, reviewId: string): AttemptRecord[] | null {
  try {
    const raw = sessionStorage.getItem(reviewKey(examKey, userId, reviewId));
    if (!raw) return null;
    const attempts: unknown = JSON.parse(raw);
    return Array.isArray(attempts) ? attempts : null;
  } catch {
    return null;
  }
}

export function summarizeAttempts(attempts: AttemptRecord[]) {
  const total = attempts.length;
  const correct = attempts.filter((a) => a.correct).length;
  const pending = attempts.filter((a) => a.correct === null).length;
  const score = attempts.reduce(
    (s, a) => s + (a.score ?? (a.correct ? (a.maxScore ?? 1) : 0)),
    0
  );
  const maxScore = attempts.reduce((s, a) => s + (a.maxScore ?? 1), 0);

  const bySkill: Record<string, { total: number; incorrect: number }> = {};
  const byTag: Record<string, number> = {};

  for (const a of attempts) {
    if (a.correct === null) continue;
    for (const t of a.errorTags ?? []) {
      byTag[t] = (byTag[t] ?? 0) + 1;
    }

    for (const sk of a.skillGaps ?? []) {
      if (!sk) continue;
      bySkill[sk] ??= { total: 0, incorrect: 0 };
      bySkill[sk].total += 1;
      if (!a.correct) bySkill[sk].incorrect += 1;
    }
  }

  const weakSkills = Object.entries(bySkill)
    .map(([skill, v]) => ({
      skill,
      incorrect: v.incorrect,
      total: v.total,
      weakness: v.total ? v.incorrect / v.total : 0,
    }))
    .sort((a, b) => b.weakness - a.weakness || b.incorrect - a.incorrect)
    .slice(0, 12);

  const commonTags = Object.entries(byTag)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  return { total, correct, pending, score, maxScore, weakSkills, commonTags };
}

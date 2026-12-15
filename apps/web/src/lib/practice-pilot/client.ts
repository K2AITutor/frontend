export class PilotRequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function practiceRequest<T>(path: string, operation?: { key?: string; body?: unknown }, lookupKey?: string): Promise<T> {
  const key = operation?.key ?? lookupKey;
  const response = await fetch(`/api/practice/pilot/${path}`, {
    cache: "no-store",
    ...(operation ? { method: "POST", body: JSON.stringify(operation.body ?? {}) } : {}),
    headers: {
      ...(operation ? { "Content-Type": "application/json" } : {}),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
  });
  const body = await response.json();
  if (!response.ok) throw new PilotRequestError(response.status, body.message);
  return body;
}

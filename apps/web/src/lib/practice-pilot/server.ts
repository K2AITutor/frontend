import { getServerSession } from "next-auth";
import { getApiBase } from "@/lib/apiClient";
import { authOptions } from "@/lib/authOptions";

export function pilotEnabled() {
  return process.env.WP06_PRACTICE_PILOT === "1";
}

// All paths supplied here are fixed or validated by the route handler.
export async function pilotRequest(path: string, method = "GET", body?: string, key?: string) {
  const noStore = { "Cache-Control": "private, no-store" };
  if (!pilotEnabled()) return Response.json({ message: "Practice pilot unavailable." }, { status: 404, headers: noStore });

  const session = await getServerSession(authOptions);
  const token = (session?.user as { accessToken?: string } | undefined)?.accessToken;
  if (!token) return Response.json({ message: "Sign in to continue." }, { status: 401, headers: noStore });

  try {
    const response = await fetch(`${getApiBase()}/practice/pilot/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(key ? { "Idempotency-Key": key } : {}),
      },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    return new Response(response.body, {
      status: response.status,
      headers: { ...noStore, "Content-Type": "application/json" },
    });
  } catch {
    return Response.json({ message: "Practice service unavailable. Try again." }, { status: 503, headers: noStore });
  }
}

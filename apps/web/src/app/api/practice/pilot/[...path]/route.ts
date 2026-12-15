import { NextRequest } from "next/server";
import { pilotRequest } from "@/lib/practice-pilot/server";

type Context = { params: Promise<{ path: string[] }> };
const opaque = "[a-f0-9-]{36}";
const readPaths = new RegExp(`^(?:inventory|submissions|sessions/${opaque}(?:/receipt)?|submissions/${opaque}/result)$`);
const writePaths = new RegExp(`^(?:sessions|sessions/${opaque}/submissions|submissions/${opaque}/assessment)$`);

export async function GET(req: NextRequest, ctx: Context) {
  const path = (await ctx.params).path.join("/");
  if (!readPaths.test(path)) return new Response(null, { status: 404 });
  return pilotRequest(path, "GET", undefined, req.headers.get("Idempotency-Key") ?? undefined);
}

export async function POST(req: NextRequest, ctx: Context) {
  const path = (await ctx.params).path.join("/");
  if (!writePaths.test(path)) return new Response(null, { status: 404 });
  // Require JSON for browser calls, including the empty assessment retry.
  if (req.headers.get("Content-Type")?.split(";")[0] !== "application/json") {
    return Response.json({ message: "Send JSON." }, { status: 415 });
  }
  return pilotRequest(path, "POST", await req.text(), req.headers.get("Idempotency-Key") ?? undefined);
}

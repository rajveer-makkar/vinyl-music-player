import { NextResponse } from "next/server";
import { addToQueue, getQueue } from "@/lib/spotify/api";

export async function GET() {
  try {
    return NextResponse.json(await getQueue());
  } catch (e) {
    const err = e as Error & { retryAfter?: number };
    const msg = err.message;
    if (msg === "rate_limited" || msg === "quota_exceeded") {
      return NextResponse.json(
        { error: msg },
        { status: 429, headers: { "Retry-After": String(Math.max(1, err.retryAfter || 1)) } }
      );
    }
    if (msg === "forbidden" || msg.startsWith("Access denied")) {
      return NextResponse.json({ error: msg }, { status: 403 });
    }
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const uri = typeof body?.uri === "string" ? body.uri : "";
  if (!uri.startsWith("spotify:")) {
    return NextResponse.json({ error: "invalid_uri" }, { status: 400 });
  }
  try {
    await addToQueue(uri, typeof body?.deviceId === "string" ? body.deviceId : null);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e as Error & { retryAfter?: number; status?: number };
    const msg = err.message;
    if (msg === "rate_limited" || msg === "quota_exceeded") {
      return NextResponse.json(
        { error: msg },
        { status: 429, headers: { "Retry-After": String(Math.max(1, err.retryAfter || 1)) } }
      );
    }
    if (err.status === 404) return NextResponse.json({ error: "no_active_device" }, { status: 404 });
    if (err.status === 403) return NextResponse.json({ error: msg }, { status: 403 });
    return NextResponse.json({ error: msg }, { status: err.status || 502 });
  }
}

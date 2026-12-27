import { NextResponse } from "next/server";
import { getPlayback } from "@/lib/spotify/api";

export async function GET() {
  try {
    const playback = await getPlayback();
    return NextResponse.json({ playback });
  } catch (e) {
    const err = e as Error & { retryAfter?: number };
    const msg = err.message;
    if (msg === "rate_limited" || msg === "quota_exceeded") {
      return NextResponse.json(
        { playback: null, error: msg },
        { status: 429, headers: { "Retry-After": String(Math.max(1, err.retryAfter || 1)) } }
      );
    }
    if (msg === "forbidden" || msg.startsWith("Access denied")) {
      return NextResponse.json({ playback: null, error: msg }, { status: 403 });
    }
    return NextResponse.json({ playback: null, error: "not_connected" }, { status: 401 });
  }
}

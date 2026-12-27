import { NextResponse } from "next/server";
import { searchTracks } from "@/lib/spotify/api";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") || "";
  if (!q.trim()) return NextResponse.json({ tracks: [] });
  try {
    return NextResponse.json({ tracks: await searchTracks(q) });
  } catch (e) {
    const err = e as Error & { status?: number; retryAfter?: number };
    return NextResponse.json({ tracks: [], error: err.message }, {
      status: err.status || 401,
      headers: err.retryAfter ? { "Retry-After": String(err.retryAfter) } : undefined,
    });
  }
}
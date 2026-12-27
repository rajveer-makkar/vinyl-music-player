import { NextResponse } from "next/server";
import { getPlaylists } from "@/lib/spotify/api";

export async function GET() {
  try {
    return NextResponse.json({ playlists: await getPlaylists() });
  } catch (e) {
    const err = e as Error & { status?: number; retryAfter?: number };
    return NextResponse.json({ playlists: [], error: err.message }, {
      status: err.status || 401,
      headers: err.retryAfter ? { "Retry-After": String(err.retryAfter) } : undefined,
    });
  }
}
import { NextResponse } from "next/server";
import { getPlaylistTracks } from "@/lib/spotify/api";

export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    return NextResponse.json({ tracks: await getPlaylistTracks(id) });
  } catch (e) {
    const err = e as Error & { status?: number; retryAfter?: number };
    return NextResponse.json({ tracks: [], error: err.message }, {
      status: err.status || 401,
      headers: err.retryAfter ? { "Retry-After": String(err.retryAfter) } : undefined,
    });
  }
}
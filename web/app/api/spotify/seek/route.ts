import { NextResponse } from "next/server";
import { spotifyFetch } from "@/lib/spotify/api";

export async function PUT(request: Request) {
  const { positionMs } = await request.json().catch(() => ({ positionMs: 0 }));
  const ms = Math.max(0, Math.floor(Number(positionMs) || 0));
  const out = await spotifyFetch(`/me/player/seek?position_ms=${ms}`, { method: "PUT" });
  if (out.status === 404) return NextResponse.json({ error: "no_active_device" }, { status: 404 });
  if (!out.ok && out.status !== 204) return NextResponse.json({ error: out.error }, { status: out.status });
  return NextResponse.json({ ok: true });
}
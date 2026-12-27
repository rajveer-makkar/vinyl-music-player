import { NextResponse } from "next/server";
import { spotifyFetch } from "@/lib/spotify/api";

export async function POST() {
  const out = await spotifyFetch("/me/player/previous", { method: "POST" });
  if (out.status === 404) return NextResponse.json({ error: "no_active_device" }, { status: 404 });
  if (!out.ok && out.status !== 204) return NextResponse.json({ error: out.error }, { status: out.status });
  return NextResponse.json({ ok: true });
}
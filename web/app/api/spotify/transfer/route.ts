import { NextResponse } from "next/server";
import { spotifyFetch } from "@/lib/spotify/api";

export async function PUT(request: Request) {
  const body = await request.json().catch(() => ({}));
  const out = await spotifyFetch("/me/player", {
    method: "PUT",
    body: JSON.stringify({ device_ids: body?.deviceId ? [body.deviceId] : [], play: !!body?.play }),
  });
  if (!out.ok && out.status !== 204) return NextResponse.json({ error: out.error }, { status: out.status });
  return NextResponse.json({ ok: true });
}
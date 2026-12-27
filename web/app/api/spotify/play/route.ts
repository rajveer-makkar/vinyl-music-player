import { NextResponse } from "next/server";
import { spotifyFetch } from "@/lib/spotify/api";

export async function PUT(request: Request) {
  const body = await request.json().catch(() => ({}));
  const out = await spotifyFetch("/me/player/play", {
    method: "PUT",
    body: JSON.stringify(body?.uris || body?.context_uri ? body : {}),
  });
  if (out.status === 404) return NextResponse.json({ error: "no_active_device" }, { status: 404 });
  if (out.status === 403) return NextResponse.json({ error: out.error }, { status: 403 });
  if (!out.ok && out.status !== 204) return NextResponse.json({ error: out.error }, { status: out.status });
  return NextResponse.json({ ok: true });
}
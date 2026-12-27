import { NextResponse } from "next/server";
import { getTokens, isConfigured } from "@/lib/spotify/session";

export async function GET() {
  const tokens = await getTokens();
  return NextResponse.json({
    configured: await isConfigured(),
    connected: !!tokens,
    service: tokens ? "spotify" : null,
  });
}
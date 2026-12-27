import { NextResponse } from "next/server";
import { SPOTIFY_AUTH, SCOPES, envConfig, redirectFor } from "@/lib/spotify/config";
import { codeChallenge, randomString } from "@/lib/spotify/pkce";
import { setAuthCookies } from "@/lib/spotify/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("host") || "";
  if (host.startsWith("localhost:")) {
    return NextResponse.redirect(`http://127.0.0.1:${host.slice("localhost:".length)}${url.pathname}${url.search}`);
  }
  const clientId = url.searchParams.get("clientId")?.trim() || envConfig()?.clientId;
  const redirectUri = redirectFor(url.origin);
  if (!clientId) {
    return NextResponse.json({ error: "Spotify Client ID required." }, { status: 500 });
  }
  const returnTo = url.searchParams.get("returnTo") || "/";
  const state = randomString(16);
  const verifier = randomString(64);
  await setAuthCookies(`${state}|${returnTo}`, verifier, { clientId, redirectUri });

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: SCOPES,
    code_challenge_method: "S256",
    code_challenge: codeChallenge(verifier),
    state,
  });
  return NextResponse.redirect(`${SPOTIFY_AUTH}?${params.toString()}`);
}
import { NextResponse } from "next/server";
import { SPOTIFY_TOKEN } from "@/lib/spotify/config";
import { clearAuthCookies, readAuthCookies, setTokens } from "@/lib/spotify/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");
  const origin = `${url.protocol}//${request.headers.get("host") || url.host}`;

  if (error) return NextResponse.redirect(`${origin}/?auth_error=${encodeURIComponent(error)}`);
  if (!code || !state) return NextResponse.redirect(`${origin}/?auth_error=missing_params`);

  const { state: stored, verifier, cfg } = await readAuthCookies();
  await clearAuthCookies();
  const [storedState, returnTo] = (stored || "|/").split("|");
  if (!verifier || !cfg || storedState !== state) {
    return NextResponse.redirect(`${origin}/?auth_error=state_mismatch`);
  }

  const body = new URLSearchParams({
    client_id: cfg.clientId,
    grant_type: "authorization_code",
    code,
    redirect_uri: cfg.redirectUri,
    code_verifier: verifier,
  });
  const res = await fetch(SPOTIFY_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!res.ok) {
    return NextResponse.redirect(`${origin}/?auth_error=token_exchange_failed`);
  }
  const data = (await res.json()) as { access_token: string; refresh_token?: string; expires_in: number };
  await setTokens({
    clientId: cfg.clientId,
    redirectUri: cfg.redirectUri,
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  });
  const safe = returnTo?.startsWith("/") ? returnTo : "/";
  return NextResponse.redirect(`${origin}${safe}`);
}
import { cookies } from "next/headers";
import { SPOTIFY_TOKEN, envConfig, type SpotifyConfig } from "./config";

type Tokens = SpotifyConfig & { access_token: string; refresh_token?: string; expires_at: number };

const COOKIE = "platter_spotify";
const STATE_COOKIE = "platter_spotify_state";
const VERIFIER_COOKIE = "platter_spotify_verifier";
const CONFIG_COOKIE = "platter_spotify_config";

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function setAuthCookies(state: string, verifier: string, cfg: SpotifyConfig) {
  const jar = await cookies();
  jar.set(STATE_COOKIE, state, { ...cookieOpts, maxAge: 600 });
  jar.set(VERIFIER_COOKIE, verifier, { ...cookieOpts, maxAge: 600 });
  jar.set(CONFIG_COOKIE, JSON.stringify(cfg), { ...cookieOpts, maxAge: 600 });
}

export async function readAuthCookies() {
  const jar = await cookies();
  let cfg: SpotifyConfig | null = null;
  try {
    const raw = jar.get(CONFIG_COOKIE)?.value;
    if (raw) cfg = JSON.parse(raw) as SpotifyConfig;
  } catch {
    cfg = null;
  }
  return {
    state: jar.get(STATE_COOKIE)?.value,
    verifier: jar.get(VERIFIER_COOKIE)?.value,
    cfg,
  };
}

export async function clearAuthCookies() {
  const jar = await cookies();
  jar.delete(STATE_COOKIE);
  jar.delete(VERIFIER_COOKIE);
  jar.delete(CONFIG_COOKIE);
}

export async function setTokens(tokens: Tokens) {
  const jar = await cookies();
  jar.set(COOKIE, JSON.stringify(tokens), {
    ...cookieOpts,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearTokens() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getTokens(): Promise<Tokens | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Tokens;
  } catch {
    return null;
  }
}

export async function isConfigured(): Promise<boolean> {
  return !!(envConfig() || (await getTokens())?.clientId);
}

export async function getAccessToken(): Promise<string | null> {
  const tokens = await getTokens();
  const cfg = tokens?.clientId && tokens?.redirectUri ? { clientId: tokens.clientId, redirectUri: tokens.redirectUri } : envConfig();
  if (!cfg || !tokens) return null;
  if (tokens.expires_at > Date.now() + 60_000) return tokens.access_token;
  if (!tokens.refresh_token) return null;

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: tokens.refresh_token,
    client_id: cfg.clientId,
  });
  const res = await fetch(SPOTIFY_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!res.ok) {
    await clearTokens();
    return null;
  }
  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };
  await setTokens({
    clientId: cfg.clientId,
    redirectUri: cfg.redirectUri,
    access_token: data.access_token,
    refresh_token: data.refresh_token || tokens.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  });
  return data.access_token;
}
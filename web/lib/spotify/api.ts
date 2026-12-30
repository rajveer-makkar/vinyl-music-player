import { SPOTIFY_API } from "./config";
import { getAccessToken } from "./session";
import type { PlaybackState, Playlist, Track } from "@/types/music";

type SpotifyImage = { url: string };
type SpotifyArtist = { name: string };
type SpotifyAlbum = { name: string; images?: SpotifyImage[]; external_urls?: { spotify?: string } };
type SpotifyTrack = {
  id: string;
  uri: string;
  name: string;
  duration_ms: number;
  artists?: SpotifyArtist[];
  album?: SpotifyAlbum;
  external_urls?: { spotify?: string };
};

function mapTrack(t: SpotifyTrack): Track {
  return {
    id: t.id,
    uri: t.uri,
    title: t.name,
    artist: (t.artists || []).map((a) => a.name).join(", ") || "Unknown artist",
    album: t.album?.name || "",
    durationMs: t.duration_ms,
    coverUrl: t.album?.images?.[0]?.url || null,
    externalUrl: t.external_urls?.spotify || t.album?.external_urls?.spotify || "https://open.spotify.com",
  };
}

export async function spotifyFetch(path: string, init?: RequestInit) {
  const token = await getAccessToken();
  if (!token) return { ok: false as const, status: 401, error: "not_connected" };
  const res = await fetch(`${SPOTIFY_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (res.status === 429) {
    let reason = "";
    try { reason = ((await res.json()) as { reason?: string }).reason || ""; } catch { /* ignore */ }
    return { ok: false, status: 429, res: null, error: reason === "QUOTA_EXCEEDED" ? "quota_exceeded" : "rate_limited", retryAfter: Number(res.headers.get("Retry-After") || 1) };
  }
  if (res.status === 403) {
    return { ok: false, status: 403, res: null, error: "Access denied: check that you are on the app allowlist, the app owner has Premium, and required scopes are granted." };
  }
  if (!res.ok) {
    let message = "spotify_error";
    try { message = ((await res.json()) as { error?: { message?: string } }).error?.message || message; } catch { /* ignore */ }
    return { ok: false, status: res.status, res: null, error: message };
  }
  return { ok: true, status: res.status, res, error: null };
}

function fail(out: { ok: boolean; status: number; error: string | null; retryAfter?: number }): never {
  throw Object.assign(new Error(out.error || "spotify_error"), { status: out.status, retryAfter: out.retryAfter });
}

export async function getPlaylists(): Promise<Playlist[]> {
  const out = await spotifyFetch("/me/playlists?limit=50");
  if (!out.ok || !out.res) fail(out);
  const data = (await out.res.json()) as { items?: Array<{ id: string; name: string; tracks?: { total?: number }; images?: SpotifyImage[] }> };
  return (data.items || []).map((p) => ({
    id: p.id,
    name: p.name,
    trackCount: p.tracks?.total || 0,
    coverUrl: p.images?.[0]?.url || null,
  }));
}

export async function getPlaylistTracks(id: string): Promise<Track[]> {
  const out = await spotifyFetch(`/playlists/${encodeURIComponent(id)}/items?limit=50`);
  if (!out.ok || !out.res) fail(out);
  const data = (await out.res.json()) as { items?: Array<{ track?: SpotifyTrack | null }> };
  return (data.items || []).map((i) => i.track).filter((t): t is SpotifyTrack => !!t && !!t.id).map(mapTrack);
}

export async function searchTracks(query: string): Promise<Track[]> {
  const out = await spotifyFetch(`/search?type=track&limit=10&q=${encodeURIComponent(query)}`);
  if (!out.ok || !out.res) fail(out);
  const data = (await out.res.json()) as { tracks?: { items?: SpotifyTrack[] } };
  return (data.tracks?.items || []).map(mapTrack);
}

export async function getQueue(): Promise<{ currentlyPlaying: Track | null; queue: Track[] }> {
  const out = await spotifyFetch("/me/player/queue");
  if (!out.ok || !out.res) fail(out);
  const data = (await out.res.json()) as {
    currently_playing?: SpotifyTrack | null;
    queue?: SpotifyTrack[];
  };
  return {
    currentlyPlaying: data.currently_playing ? mapTrack(data.currently_playing) : null,
    queue: (data.queue || []).map(mapTrack),
  };
}

export async function addToQueue(uri: string, deviceId?: string | null): Promise<void> {
  const params = new URLSearchParams({ uri });
  if (deviceId) params.set("device_id", deviceId);
  const out = await spotifyFetch(`/me/player/queue?${params.toString()}`, { method: "POST" });
  if (!out.ok) fail(out);
}

export async function getPlayback(): Promise<PlaybackState | null> {
  const out = await spotifyFetch("/me/player");
  if (!out.ok || !out.res) {
    if (out.status === 401) throw new Error("not_connected");
    if (out.status === 429 || out.status === 403) fail(out);
    return null;
  }
  if (out.status === 204) return { isPlaying: false, progressMs: 0, track: null, deviceId: null, deviceName: null, hasActiveDevice: false };
  const data = (await out.res.json()) as {
    is_playing?: boolean;
    progress_ms?: number;
    item?: SpotifyTrack | null;
    device?: { id?: string | null; name?: string; is_active?: boolean } | null;
  };
  return {
    isPlaying: !!data.is_playing,
    progressMs: data.progress_ms || 0,
    track: data.item ? mapTrack(data.item) : null,
    deviceId: data.device?.id || null,
    deviceName: data.device?.name || null,
    hasActiveDevice: !!data.device?.is_active,
  };
}
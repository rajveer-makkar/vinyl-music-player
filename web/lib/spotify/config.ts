export const SPOTIFY_AUTH = "https://accounts.spotify.com/authorize";
export const SPOTIFY_TOKEN = "https://accounts.spotify.com/api/token";
export const SPOTIFY_API = "https://api.spotify.com/v1";
export const SCOPES = [
  "user-read-playback-state",
  "user-modify-playback-state",
  "playlist-read-private",
  "playlist-read-collaborative",
].join(" ");

export type SpotifyConfig = { clientId: string; redirectUri: string };

export function envConfig(): SpotifyConfig | null {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI;
  return clientId ? { clientId, redirectUri: redirectUri || "" } : null;
}

export function redirectFor(origin: string) {
  if (process.env.SPOTIFY_REDIRECT_URI) return process.env.SPOTIFY_REDIRECT_URI;
  const loopback = origin.replace("://localhost:", "://127.0.0.1:");
  return `${loopback}/api/auth/callback/spotify`;
}
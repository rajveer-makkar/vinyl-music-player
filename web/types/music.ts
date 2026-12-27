export type Service = "spotify" | "apple";

export type Track = {
  id: string;
  uri: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  coverUrl: string | null;
  externalUrl: string;
};

export type Playlist = {
  id: string;
  name: string;
  trackCount: number;
  coverUrl: string | null;
};

export type PlaybackState = {
  isPlaying: boolean;
  progressMs: number;
  track: Track | null;
  deviceId: string | null;
  deviceName: string | null;
  hasActiveDevice: boolean;
};

export type SessionState = {
  connected: boolean;
  service: Service | null;
};

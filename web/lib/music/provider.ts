import type { PlaybackState, Playlist, Track } from "@/types/music";

export interface MusicProvider {
  getPlaylists(): Promise<Playlist[]>;
  getPlaylistTracks(playlistId: string): Promise<Track[]>;
  search(query: string): Promise<Track[]>;
  getPlayback(): Promise<PlaybackState | null>;
  play(uris?: string[], offsetUri?: string): Promise<void>;
  pause(): Promise<void>;
  next(): Promise<void>;
  previous(): Promise<void>;
  seek(positionMs: number): Promise<void>;
}
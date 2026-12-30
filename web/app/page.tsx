"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PlaybackState, Playlist, Track } from "@/types/music";

const DUMMY_TRACKS: Track[] = [
  { id: "d1", uri: "dummy:1", title: "Nightcall", artist: "Kavinsky", album: "OutRun", durationMs: 258000, coverUrl: null, externalUrl: "https://open.spotify.com" },
  { id: "d2", uri: "dummy:2", title: "Midnight City", artist: "M83", album: "Hurry Up, We're Dreaming", durationMs: 243000, coverUrl: null, externalUrl: "https://open.spotify.com" },
  { id: "d3", uri: "dummy:3", title: "A Real Hero", artist: "College & Electric Youth", album: "Drive", durationMs: 256000, coverUrl: null, externalUrl: "https://open.spotify.com" },
  { id: "d4", uri: "dummy:4", title: "After Dark", artist: "Mr.Kitty", album: "Time", durationMs: 259000, coverUrl: null, externalUrl: "https://open.spotify.com" },
];

function formatTime(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw Object.assign(new Error((data as { error?: string }).error || "request_failed"), {
    status: res.status,
    data,
    retryAfter: Number(res.headers.get("Retry-After") || 0),
  });
  return data;
}

export default function Home() {
  const [view, setView] = useState<"catalog" | "queue" | "player">("player");
  const [tracks, setTracks] = useState<Track[]>(DUMMY_TRACKS);
  const [results, setResults] = useState<Track[]>([]);
  const [queue, setQueue] = useState<Track[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("platter-queue") || "[]") as Track[]; } catch { return []; }
  });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(102000);
  const [session, setSession] = useState<{ configured: boolean; connected: boolean }>({ configured: false, connected: false });
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [noDevice, setNoDevice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const [clientId, setClientId] = useState("");
  const [origin, setOrigin] = useState("");
  const [pollPaused, setPollPaused] = useState(false);
  const track = tracks[index] || tracks[0];
  const discRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const swapDirRef = useRef<-1 | 1>(1);
  const prevUriRef = useRef(track?.uri);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const spinRef = useRef<Animation | null>(null);
  const spinRateRef = useRef(0);
  const tracksRef = useRef(tracks);
  const queueRef = useRef(queue);
  const elapsedRef = useRef(elapsed);
  useEffect(() => { tracksRef.current = tracks; }, [tracks]);
  useEffect(() => {
    queueRef.current = queue;
    if (!session.connected) localStorage.setItem("platter-queue", JSON.stringify(queue));
  }, [queue, session.connected]);
  useEffect(() => { elapsedRef.current = elapsed; }, [elapsed]);

  const playQueued = useCallback((t: Track) => {
    setTracks((prev) => [t, ...prev.filter((x) => x.uri !== t.uri)]);
    setIndex(0);
    setElapsed(0);
    setPlaying(true);
    setNoDevice(false);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setOrigin(window.location.origin);
      setClientId(localStorage.getItem("platter-client-id") || "");
    }, 0);
    const authError = new URLSearchParams(window.location.search).get("auth_error");
    if (authError) setTimeout(() => setNotice(`Spotify sign-in failed: ${authError.replace(/_/g, " ")}. Try again.`), 0);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standalone && !localStorage.getItem("platter-install-dismissed")) {
      const t2 = setTimeout(() => setShowInstall(true), 0);
      return () => clearTimeout(t2);
    }
    return () => clearTimeout(t);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const s = await api<{ configured: boolean; connected: boolean }>("/api/auth/session");
      setSession({ configured: s.configured, connected: s.connected });
      return s;
    } catch {
      return { configured: false, connected: false };
    }
  }, []);

  const syncPlayback = useCallback(async () => {
    if (!session.connected || pollPaused) return;
    try {
      const data = await api<{ playback: PlaybackState | null }>("/api/spotify/playback");
      const p = data.playback;
      if (!p) return;
      setNoDevice(!p.hasActiveDevice);
      setPlaying(p.isPlaying);
      setElapsed(p.progressMs || 0);
      if (p.track) {
        const t = p.track;
        const idx = tracksRef.current.findIndex((x) => x.uri === t.uri || x.id === t.id);
        if (idx >= 0) setIndex(idx);
        else { setTracks((prev) => [t, ...prev.filter((x) => x.uri !== t.uri)]); setIndex(0); }
      }
    } catch (e) {
      const err = e as Error & { status?: number; retryAfter?: number };
      if (err.status === 401) setSession((s) => ({ ...s, connected: false }));
      else if (err.status === 429) {
        if (err.message === "quota_exceeded") { setPollPaused(true); setNotice("Spotify quota exceeded for now. Pausing sync until you reload."); }
        else setNotice("Spotify is rate limiting requests. Retrying shortly.");
      } else if (err.status === 403) setNotice(err.message || "Spotify access denied.");
    }
  }, [session.connected, pollPaused]);

  const syncQueue = useCallback(async () => {
    if (!session.connected || pollPaused) return;
    try {
      const data = await api<{ queue: Track[] }>("/api/spotify/queue");
      setQueue(data.queue || []);
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 401) setSession((s) => ({ ...s, connected: false }));
      else if (err.status === 429) {
        if (err.message === "quota_exceeded") { setPollPaused(true); setNotice("Spotify quota exceeded for now. Pausing sync until you reload."); }
      }
    }
  }, [session.connected, pollPaused]);

  const syncAll = useCallback(() => { void syncPlayback(); void syncQueue(); }, [syncPlayback, syncQueue]);

  useEffect(() => {
    void (async () => { await refreshSession(); })();
  }, [refreshSession]);

  useEffect(() => {
    if (!session.connected) return;
    void (async () => { await syncPlayback(); await syncQueue(); })();
    const id = setInterval(() => { if (document.visibilityState === "visible" && !pollPaused) syncAll(); }, 4000);
    const onVis = () => { if (document.visibilityState === "visible" && !pollPaused) syncAll(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, [session.connected, syncAll, syncPlayback, syncQueue, pollPaused]);

  useEffect(() => {
    if (!session.connected) return;
    void (async () => {
      try {
        const data = await api<{ playlists: Playlist[] }>("/api/spotify/playlists");
        setPlaylists(data.playlists || []);
      } catch {
        /* ignore */
      }
    })();
  }, [session.connected]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const dur = track?.durationMs || 1;
      if (elapsedRef.current + 1000 >= dur) {
        if (!session.connected) {
          const next = queueRef.current[0];
          if (next) { setQueue((q) => q.slice(1)); playQueued(next); }
          else setIndex((i) => (i + 1) % tracksRef.current.length);
          setElapsed(0);
        } else setElapsed(dur);
      } else setElapsed((e) => e + 1000);
    }, 1000);
    return () => clearInterval(id);
  }, [playing, session.connected, track?.durationMs, playQueued]);

  useEffect(() => {
    const uri = track?.uri;
    if (uri === prevUriRef.current) return;
    prevUriRef.current = uri;
    const stage = stageRef.current;
    if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dir = swapDirRef.current;
    const anim = stage.animate(
      [
        { transform: "translateX(0) scale(1)", opacity: 1, offset: 0 },
        { transform: `translateX(${dir * 75}%) scale(0.92) rotate(${dir * 12}deg)`, opacity: 0, offset: 0.45 },
        { transform: `translateX(${-dir * 75}%) scale(0.92) rotate(${-dir * 12}deg)`, opacity: 0, offset: 0.55 },
        { transform: "translateX(0) scale(1)", opacity: 1, offset: 1 },
      ],
      { duration: 420, easing: "ease-in-out" }
    );
    return () => anim.cancel();
  }, [track?.uri]);

  useEffect(() => {
    const disc = discRef.current;
    if (!disc || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = disc.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      { duration: 1800, iterations: Infinity, easing: "linear" }
    );
    anim.playbackRate = spinRateRef.current;
    spinRef.current = anim;
    return () => { anim.cancel(); spinRef.current = null; };
  }, [view]);

  useEffect(() => {
    let wakeLock: WakeLockSentinel | null = null;
    const acquire = async () => {
      if (document.visibilityState !== "visible" || !("wakeLock" in navigator)) return;
      try { wakeLock = await navigator.wakeLock.request("screen"); } catch { /* unsupported */ }
    };
    void acquire();
    const onVis = () => {
      if (document.visibilityState === "visible") void acquire();
      else { void wakeLock?.release(); wakeLock = null; }
      const anim = spinRef.current;
      if (anim) anim.playbackRate = document.visibilityState === "visible" ? (playing ? 1 : 0) : 0;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => { void wakeLock?.release(); document.removeEventListener("visibilitychange", onVis); };
  }, [playing]);

  const enableTilt = async () => {
    const DOE = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
    if (DOE?.requestPermission && (await DOE.requestPermission()) !== "granted") return;
    const onOrient = (e: DeviceOrientationEvent) => {
      const x = Math.max(-15, Math.min(15, (e.gamma || 0) / 3));
      const y = Math.max(-15, Math.min(15, (e.beta || 0) / 3));
      document.documentElement.style.setProperty("--tilt-x", `${x}px`);
      document.documentElement.style.setProperty("--tilt-y", `${y}px`);
    };
    window.addEventListener("deviceorientation", onOrient);
    setTiltEnabled(true);
  };

  useEffect(() => {
    const anim = spinRef.current;
    if (!anim) return;
    const from = spinRateRef.current;
    const to = playing ? 1 : 0;
    const start = performance.now();
    const dur = 600;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      anim.playbackRate = from + (to - from) * eased;
      if (t < 1) raf = requestAnimationFrame(step);
      else spinRateRef.current = to;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const pct = ((elapsed / (track?.durationMs || 1)) * 100).toFixed(2);

  const onPlayPause = async () => {
    if (!session.connected) { setPlaying((p) => !p); return; }
    setBusy(true);
    try {
      if (playing) await api("/api/spotify/pause", { method: "PUT" });
      else await api("/api/spotify/play", { method: "PUT", body: JSON.stringify({}) });
      setPlaying((p) => !p);
      setNoDevice(false);
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 404) setNoDevice(true);
      else setNotice("Spotify control failed. Make sure Spotify is open.");
    } finally { setBusy(false); }
  };

  const onSkip = async (dir: -1 | 1) => {
    swapDirRef.current = dir;
    if (!session.connected) {
      if (dir === 1 && queueRef.current.length > 0) {
        const next = queueRef.current[0];
        setQueue((q) => q.slice(1));
        playQueued(next);
      } else setIndex((i) => (i + dir + tracks.length) % tracks.length);
      setElapsed(0);
      return;
    }
    setBusy(true);
    try {
      await api(dir === 1 ? "/api/spotify/next" : "/api/spotify/previous", { method: "POST" });
      setTimeout(syncAll, 500);
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 404) setNoDevice(true);
    } finally { setBusy(false); }
  };

  const onSwipe = (dir: -1 | 1) => { if (!busy) void onSkip(dir); };

  const onPointerDown = (e: React.PointerEvent) => { swipeRef.current = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    onSwipe(dx > 0 ? -1 : 1);
  };

  const onSeek = async (ms: number) => {
    setElapsed(ms);
    if (!session.connected) return;
    try { await api("/api/spotify/seek", { method: "PUT", body: JSON.stringify({ positionMs: ms }) }); } catch { /* ignore */ }
  };


  const openPlaylist = async (playlist: Playlist) => {
    try {
      setNotice(null);
      const res = await fetch(`/api/spotify/playlists/${playlist.id}/tracks`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { tracks: Track[] };
        if (data.tracks?.length) { setTracks(data.tracks); setIndex(0); setElapsed(0); setView("player"); return; }
      }
    } catch { /* fall through */ }
    // fallback: play context via spotify
    if (session.connected) {
      try {
        await api("/api/spotify/play", { method: "PUT", body: JSON.stringify({ context_uri: `spotify:playlist:${playlist.id}` }) });
        setNotice(null); setNoDevice(false); setView("player"); setTimeout(() => void syncPlayback(), 700);
      } catch (e) {
        const err = e as Error & { status?: number };
        if (err.status === 404) setNoDevice(true); else setNotice("Couldn't open playlist.");
      }
    }
  };

  const runSearch = async () => {
    if (!query.trim()) return;
    setNotice(null);
    try {
      const data = await api<{ tracks: Track[] }>(`/api/spotify/search?q=${encodeURIComponent(query.trim())}`);
      setResults(data.tracks || []);
      if (!data.tracks?.length) setNotice("No tracks found.");
    } catch (e) {
      const err = e as Error & { status?: number };
      setNotice(err.status === 401 ? "Connect Spotify first, then search." : err.message || "Search failed.");
    }
  };

  const playList = async (list: Track[], start: number) => {
    if (!list.length) return;
    const selected = list[start];
    setBusy(true);
    try {
      if (session.connected) {
        const uris = list.map((x) => x.uri).filter((u) => u.startsWith("spotify:"));
        await api("/api/spotify/play", { method: "PUT", body: JSON.stringify({ uris, offset: { uri: selected.uri } }) });
      }
      setTracks(list);
      setIndex(start);
      setElapsed(0);
      setPlaying(true);
      setNoDevice(false);
      setView("player");
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 404) setNoDevice(true);
      else setNotice("Spotify control failed. Make sure Spotify is open.");
    } finally { setBusy(false); }
  };

  const addToQueue = async (t: Track) => {
    if (session.connected && t.uri.startsWith("spotify:")) {
      try {
        await api("/api/spotify/queue", { method: "POST", body: JSON.stringify({ uri: t.uri }) });
        await syncQueue();
        setNotice(`Added to queue: ${t.title}`);
      } catch (e) {
        const err = e as Error & { status?: number };
        if (err.status === 404) setNoDevice(true);
        else setNotice("Couldn't add to Spotify queue. Make sure Spotify is open.");
      }
      return;
    }
    setQueue((q) => [...q, t]);
    setNotice(`Added to queue: ${t.title}`);
  };

  const removeFromQueue = (i: number) => setQueue((q) => q.filter((_, j) => j !== i));
  const moveInQueue = (i: number, dir: -1 | 1) => setQueue((q) => {
    const j = i + dir;
    if (j < 0 || j >= q.length) return q;
    const next = [...q];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession((s) => ({ ...s, connected: false }));
    setPlaylists([]);
    setNotice("Disconnected.");
  };

  return (
    <main className="shell">
      <header>
        <h1 className="brand">Platter</h1>
        <p className="edition">PRIVATE EDITION · NO. 013</p>
      </header>

      <div className="switch" role="tablist" aria-label="View">
        <button role="tab" aria-selected={view === "catalog"} onClick={() => setView("catalog")}>CATALOG</button>
        <button role="tab" aria-selected={view === "queue"} onClick={() => setView("queue")}>QUEUE {queue.length > 0 && `(${queue.length})`}</button>
        <button role="tab" aria-selected={view === "player"} onClick={() => setView("player")}>PLAYER</button>
      </div>

      {notice && <div className="notice" role="status">{notice}</div>}

      {view === "catalog" ? (
        <div className="catalog-view">
          <section className="panel">
            <div className="panel-head">
              <span className="panel-title">SOURCE · SPOTIFY</span>
              {session.connected ? (
                <button className="text-btn" onClick={logout}>DISCONNECT</button>
              ) : (
                <a className="text-btn" href={`/api/auth/login/spotify?clientId=${encodeURIComponent(clientId)}`}>CONNECT SPOTIFY</a>
              )}
            </div>
            {session.connected ? (
              <p className="muted">Connected. Pick a playlist or search — the deck follows real Spotify playback.</p>
            ) : (
              <>
                <p className="muted">Create an app at developer.spotify.com/dashboard, add this as a Redirect URI, then paste its Client ID below. Requires Spotify Premium.</p>
                <div className="setup-uri">{origin.replace("://localhost:", "://127.0.0.1:")}/api/auth/callback/spotify</div>
                <label className="field">
                  <span>SPOTIFY CLIENT ID</span>
                  <input className="search-input" value={clientId} onChange={(e) => { setClientId(e.target.value); localStorage.setItem("platter-client-id", e.target.value); }} placeholder="Paste Client ID" />
                </label>
                <a className="small-btn" href={`/api/auth/login/spotify?clientId=${encodeURIComponent(clientId)}`}>SIGN IN WITH SPOTIFY</a>
              </>
            )}
          </section>

          <section className="panel">
            <span className="panel-title">SEARCH</span>
            <div className="search-row">
              <input className="search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search songs" aria-label="Search songs" onKeyDown={(e) => e.key === "Enter" && void runSearch()} />
              <button className="small-btn" onClick={() => void runSearch()}>GO</button>
            </div>
          </section>

          {results.length > 0 && (
            <section className="panel">
              <span className="panel-title">RESULTS</span>
              <div className="list">
                {results.map((t) => (
                  <div key={t.uri} className="list-row">
                    <div className="track-text">
                      <span className="list-name">{t.title}</span>
                      <span className="list-meta">{t.artist}</span>
                    </div>
                    <div className="row-actions">
                      <button className="small-btn" onClick={() => void playList([t], 0)}>PLAY</button>
                      <button className="small-btn ghost" onClick={() => addToQueue(t)}>+ QUEUE</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {session.connected && playlists.length > 0 && (
            <section className="panel">
              <span className="panel-title">PLAYLISTS</span>
              <div className="list">
                {playlists.map((p) => (
                  <button key={p.id} className="list-row" onClick={() => void openPlaylist(p)}>
                    <span className="list-name">{p.name}</span>
                    <span className="list-meta">{p.trackCount} TRACKS</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="panel">
            <span className="panel-title">CRATE</span>
            <div className="list">
              {tracks.map((t, i) => (
                <div key={t.id + i} className={`list-row ${i === index ? "active" : ""}`}>
                  <div className="track-text">
                    <span className="list-name">{String(i + 1).padStart(2, "0")} {t.title}</span>
                    <span className="list-meta">{t.artist}</span>
                  </div>
                  <div className="row-actions">
                    <button className="small-btn" onClick={() => void playList(tracks, i)}>PLAY</button>
                    <button className="small-btn ghost" onClick={() => addToQueue(t)}>+ QUEUE</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      ) : view === "queue" ? (
        <div className="catalog-view">
          <section className="panel">
            <span className="panel-title">NOW PLAYING</span>
            <div className="list-row active">
              <div className="track-text">
                <span className="list-name">{track?.title || "Nothing playing"}</span>
                <span className="list-meta">{track?.artist || ""}</span>
              </div>
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <span className="panel-title">UP NEXT</span>
              {!session.connected && queue.length > 0 && <button className="text-btn" onClick={() => setQueue([])}>CLEAR</button>}
            </div>
            {session.connected && <p className="muted">Synced with Spotify. Add from Search or Crate; reorder in Spotify.</p>}
            {queue.length === 0 ? <p className="muted">Queue is empty. Add songs from Search or Crate.</p> : (
              <div className="list">
                {queue.map((t, i) => (
                  <div key={t.uri + i} className="list-row">
                    <div className="track-text">
                      <span className="list-name">{String(i + 1).padStart(2, "0")} {t.title}</span>
                      <span className="list-meta">{t.artist}</span>
                    </div>
                    <div className="row-actions">
                      <button className="small-btn" onClick={() => { const rest = queue.slice(i); if (!session.connected) setQueue([]); void playList(rest, 0); }}>PLAY</button>
                      {!session.connected && <>
                        <button className="small-btn ghost" onClick={() => moveInQueue(i, -1)}>↑</button>
                        <button className="small-btn ghost" onClick={() => moveInQueue(i, 1)}>↓</button>
                        <button className="small-btn ghost" onClick={() => removeFromQueue(i)}>✕</button>
                      </>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <>
          {noDevice && session.connected && (
            <div className="device-banner">
              <p>Open Spotify on this device, then come back.</p>
              <div className="banner-actions">
                <a className="small-btn" href="spotify:" >OPEN SPOTIFY</a>
                <button className="small-btn ghost" onClick={() => void syncPlayback()}>RETRY</button>
              </div>
            </div>
          )}

          <div className="deck" data-playing={playing} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipeRef.current = null; }} style={{ "--glow": track?.coverUrl ? "var(--amber)" : "var(--coral)" } as React.CSSProperties}>
            <div className="mat" />
            <div className="light" aria-hidden="true" />
            {track?.coverUrl && <div className="cover-glow" aria-hidden="true" style={{ backgroundImage: `url("${track.coverUrl}")` }} />}
            <span className="speed">33⅓ RPM</span>
            <div className="disc-stage" ref={stageRef}>
              <div className="disc" ref={discRef} style={{ background: "radial-gradient(circle, #221E26 0%, #221E26 58%, #19161d 100%)" }}>
                <div className="grooves" />
                <div className="label" style={{ background: track?.coverUrl ? `center/cover url("${track.coverUrl}")` : "#E98C78" }}>
                  <div className="spindle" />
                </div>
              </div>
            </div>
            <div className="tonearm-base" />
            <div className="tonearm" aria-hidden="true"><div className="headshell" /></div>
          </div>

          <div className="controls">
            <button onClick={() => void onSkip(-1)} aria-label="Previous track" disabled={busy}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5-6v12z" /></svg>
            </button>
            <button className="play" onClick={() => void onPlayPause()} aria-label={playing ? "Pause" : "Play"} disabled={busy}>
              {playing ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              )}
            </button>
            <button onClick={() => void onSkip(1)} aria-label="Next track" disabled={busy}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" /></svg>
            </button>
          </div>

          <div className="track-info">
            <div className="track-text">
              <span className="disc-pos">DISC {index + 1} / {tracks.length}</span>
              <span className="title">{track?.title}</span>
              <span className="artist">{track?.artist}</span>
            </div>
          </div>

          <div className="seek">
            <input type="range" min={0} max={track?.durationMs || 0} value={elapsed} aria-label="Seek"
              style={{ "--pct": `${pct}%` } as React.CSSProperties}
              onChange={(e) => void onSeek(Number(e.target.value))} />
            <div className="times">
              <span>{formatTime(elapsed)}</span>
              <span>-{formatTime((track?.durationMs || 0) - elapsed)}</span>
            </div>
          </div>

          <div className="attribution">
            <a href={track?.externalUrl || "https://open.spotify.com"} target="_blank" rel="noreferrer">OPEN IN SPOTIFY ↗</a>
            <span className={playing ? "playing" : ""}>{playing ? "PLAYING" : "PAUSED"}</span>
          </div>

        </>
      )}

      <div className="status-pill">
        <div className="status-dot" style={{ background: noDevice ? "#6E4C45" : "var(--amber)" }} />
        <span>{noDevice ? "OFFLINE" : playing ? "CUEING / PLAYING" : session.connected ? "CONNECTED" : "READY"}</span>
        {!tiltEnabled && <button className="tilt-btn" onClick={() => void enableTilt()}>ENABLE TILT</button>}
      </div>

      {showInstall && (
        <div className="install-overlay" role="dialog" aria-label="Install Platter">
          <div className="install-card">
            <h2>Keep Platter on your home screen</h2>
            <ol className="install-steps">
              <li><b>01</b><span>In Safari, tap the Share button at the bottom of the screen.</span></li>
              <li><b>02</b><span>Choose “Add to Home Screen” and confirm the name Platter.</span></li>
              <li><b>03</b><span>Open Platter from your icon for full-screen playback.</span></li>
            </ol>
            <button className="play" onClick={() => { localStorage.setItem("platter-install-dismissed", "1"); setShowInstall(false); }}>GOT IT</button>
          </div>
        </div>
      )}
    </main>
  );
}

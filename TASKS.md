# Platter — Task Tracker

Source: [PRD.md](./PRD.md) (v2.0, 2026-12-26)

## Status legend
- [ ] not started
- [~] in progress
- [x] done
- [!] blocked / needs decision

## Open decisions (resolve early)
- [ ] **Audience:** private (friends) vs public launch? (decides Spotify-first vs Apple-Music-first)
- [ ] **Test devices:** iPhone, Android, or both?
- [ ] **Monetization:** will you ever charge? (check Spotify/Apple commercial terms)
- [ ] **App name:** confirm "Platter" as working name / final name
- [ ] **Vercel plan:** confirm Hobby is fine for prototype; plan Pro before charging

## Milestones

### M1 — Prototype (turntable + dummy track, deployed)
See [tasks/m1-prototype.md](./tasks/m1-prototype.md)
- [x] Scaffold Next.js (App Router) + TypeScript project (`web/`)
- [x] Design tokens & base layout (dark room theme) — Pencil MCP
- [x] Turntable UI (disc, tonearm, indicator light)
- [x] Playback controls (play/pause, prev/next, seek) wired to dummy track
- [x] Disc animation (33⅓ rpm, spin up/down, Reduce Motion)
- [x] Basic Catalog/Player switch + track info display
- [ ] Deploy to Vercel (needs Vercel login)

### M2 — Device test (iPhone install + Spotify control proof)
See [tasks/m2-device-test.md](./tasks/m2-device-test.md)
- [x] PWA manifest, icons, standalone mode, safe-area spacing
- [x] "Add to Home Screen" instructions (first visit)
- [x] Spotify app registration + env config (`.env.example`)
- [x] Auth: Authorization Code + PKCE, tokens in HTTP-only cookies
- [ ] Verify sign-in works from installed home-screen app (needs real iPhone)
- [ ] Prove remote control (play/pause/next) against real Spotify session
- [x] Handle "no active device" state with "Open Spotify" CTA

### M3 — Connect (library, search, sync, errors)
See [tasks/m3-connect.md](./tasks/m3-connect.md)
- [x] MusicProvider interface + Spotify Web API routes
- [x] Library: list user playlists / pick playlist as crate
- [x] Search songs
- [x] Playback state sync (poll while visible, backoff on rate limit)
- [x] Sync on app return / external Spotify changes (<5s)
- [x] Track info: title, artist, unaltered cover, Spotify attribution + link
- [x] Error/empty/loading states (offline, auth expired, no Premium, rate limit)

### M4 — Polish (carousel, transitions, custom discs, tilt)
See [tasks/m4-polish.md](./tasks/m4-polish.md)
- [x] Disc carousel (Pencil MCP screen `KlQQu`; in-app crate list/picker)
- [x] "Drop disc onto platter" transition (Pencil MCP `KlQQu`; selection loads deck)
- [x] 6+ original disc designs (Pencil MCP `Le7tq` + `lib/music/designs.ts`)
- [x] Custom disc from user photo + short dedication
- [x] Tilt reflections (motion permission tap on iOS)
- [x] Wake Lock while deck is showing
- [x] Motion/perf pass (stop animating when hidden)

### M5 — Private beta (up to 5 users)
See [tasks/m5-private-beta.md](./tasks/m5-private-beta.md)
- [ ] Add/test up to 5 approved Spotify users
- [ ] End-to-end install + connect flow QA on real devices
- [ ] Fix sign-in/standalone quirks found on iOS
- [ ] Confirm success measures (control <1s, sync <5s, smooth anim)
- [ ] Basic analytics/error logging (privacy-respecting)

### M6 — Apple Music (public-launch path)
See [tasks/m6-apple-music.md](./tasks/m6-apple-music.md)
- [ ] Apple Developer membership + MusicKit keys
- [ ] AppleMusicProvider (MusicKit JS) behind MusicProvider interface
- [ ] Developer token signing in server route (key in Vercel env)
- [ ] Lock-screen/background playback test on real iPhones
- [ ] Service picker UX (Spotify / Apple Music)
- [ ] Terms/compliance review for public launch

## Cross-cutting
See [tasks/cross-cutting.md](./tasks/cross-cutting.md)
- [ ] Design system / tokens / typography
- [ ] Accessibility (Reduce Motion, focus, contrast, labels)
- [ ] Artwork compliance guardrails (no crop/overlay/animate covers)
- [ ] Security (cookie settings, CSRF/state, env secrets, no audio hosting)
- [ ] Observability & rate-limit handling
- [ ] Legal/terms checkpoint before public launch

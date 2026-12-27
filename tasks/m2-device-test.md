# M2 — Device test

**Goal:** install on an iPhone and prove sign-in and Spotify control.
**PRD refs:** Milestone 2, §2, §4 steps 1-2, §5 #1-3.

## Tasks

- [~] **PWA install (Pencil MCP for install prompt UI)**
  - [x] Web app manifest (name, icons, theme/background, `display: standalone`)
  - [x] Apple touch icon + icon set (Pencil-designed icon `PK1sq`, exported 512/192/180)
  - [x] Safe-area insets / viewport-fit=cover for notch/home indicator
  - [ ] Standalone display QA on real iPhone (no browser chrome)
  - [x] Use Pencil MCP to design "Add to Home Screen" first-visit instructions (iOS Safari) — screen `Q1R5bB`
  - [x] Show install instructions only when not already installed

- [ ] **Spotify app setup**
  - [ ] Register Spotify app (redirect URIs for local + Vercel preview/prod)
  - [ ] Document required env vars (`SPOTIFY_CLIENT_ID`, redirect URI, etc.) in `.env.example`
  - [ ] Confirm scopes needed (playback state/control, playlists/read, user read)

- [ ] **Auth (PKCE)**
  - [ ] Implement Authorization Code with PKCE flow
  - [ ] Store tokens in secure HTTP-only cookies (no localStorage for refresh tokens)
  - [ ] Token refresh route/logic; handle expiry gracefully
  - [ ] CSRF/state parameter validation
  - [x] Sign-in/sign-out UX (Pencil MCP for connect screen `n6KbC`)

- [ ] **Installed-app sign-in test (real iPhone)**
  - [ ] Test sign-in from Safari
  - [ ] Test sign-in from home-screen standalone app
  - [ ] Fix standalone auth quirks (redirect/cookie behavior)
  - [ ] Confirm session persists between launches

- [ ] **Remote control proof**
  - [ ] Minimal Spotify Web API client (player state, play/pause, next/prev)
  - [ ] Prove control tap reaches Spotify on real device
  - [x] "No active device" detection + clear "Open Spotify" CTA (Pencil MCP state `BQwxl`; API wiring pending)
  - [ ] Resume control on return from Spotify app

## Acceptance
- App installs to iPhone home screen with own icon and opens full screen.
- User can sign in from installed app and stay signed in.
- Play/pause/next controls affect an active Spotify session.
- No-active-device state is clear and recoverable.

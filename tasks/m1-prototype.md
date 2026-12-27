# M1 — Prototype

**Goal:** turntable with a dummy track, deployed on Vercel.
**PRD refs:** Milestone 1, §5 #6-7-9, §6, §7.

## Tasks

- [~] **Project scaffold** (`web/`)
  - [x] Create Next.js (App Router) + TypeScript app in `web/`
  - [x] Configure lint/format (Next defaults + `typecheck`), basic scripts
  - [ ] Set up Vercel project linkage (preview deploy on push) — needs Vercel login
  - [x] Add base folder structure (`app/`, `public/`)

- [~] **Design system / tokens (Pencil MCP)**
  - [x] Use Pencil MCP to design the core UI: deck screen, disc, tonearm, controls, track info, header/switch (screen `bhBVH` in `pencil-new.pen`)
  - [x] Capture design direction: charcoal `#1C1A1F`, deck black `#121014`, ivory `#F2ECE4`, coral `#E98C78`, amber `#FF9A5C`
  - [x] Define typography: high-contrast serif `Playfair Display` (titles) + monospace `IBM Plex Mono` (disc numbers/times)
  - [ ] Export/translate Pencil design into implementation tokens (CSS vars / Tailwind theme as chosen)
  - [ ] Document component states in Pencil (paused, loading/cueing)

- [x] **Turntable UI**
  - [x] Turntable surface (square deck) with visual depth
  - [x] Disc component (art slot, label/dedication area, spindle)
  - [x] Tonearm component with rest/playing positions
  - [x] Indicator light (amber) tied to playback state
  - [x] Status pill ("Cueing / Playing") per reference

- [x] **Playback (dummy track)**
  - [x] Define dummy track list in `web/app/page.tsx` (types/provider split in M3)
  - [x] Play/pause, previous, next, seek controls
  - [x] Progress/seek bar + elapsed/remaining time (monospace)
  - [x] Track info: title, artist, unaltered cover beside deck (placeholder art)

- [x] **Animation**
  - [x] Disc rotation at 33⅓ rpm (1.8s/turn) via Web Animations API transform
  - [x] Spin up / spin down ~0.6s easing (playbackRate ramp)
  - [x] Tonearm drop/lift synced to play/pause
  - [x] Respect `prefers-reduced-motion` (no spin/transition, static states)

- [x] **App shell**
  - [x] Dark listening-room layout, deck as focal bright object
  - [x] Catalog / Player switch (Catalog lists dummy tracks)
  - [x] "Disc X / Y" indicator (dummy crate)

- [ ] **Deploy**
  - [ ] Vercel preview deploy working (needs Vercel auth)
  - [x] Smoke test on desktop browser (`npm run dev`, build/lint/typecheck pass)

## Acceptance
- Turntable renders with dummy track, controls work, disc/tonearm animate correctly.
- Reduced-motion disables animation.
- Deployed URL accessible on Vercel.

# M5 — Private beta

**Goal:** up to 5 users can install and use Platter reliably.
**PRD refs:** Milestone 5, §8.

## Tasks

- [ ] **Spotify access**
  - [ ] Add up to 5 approved Spotify users in dev mode
  - [ ] Document tester onboarding steps (Premium required, Spotify app installed)

- [ ] **QA on real devices**
  - [ ] iPhone Safari + home-screen standalone: install, auth, control, sync
  - [ ] Android Chrome (if in scope): install, auth, control, sync
  - [ ] Verify "Open Spotify" no-active-device flow
  - [ ] Verify session persistence across launches

- [ ] **Fixes from device testing**
  - [ ] Address standalone sign-in/cookie redirect quirks
  - [ ] Address animation performance issues on testers' phones
  - [ ] Address any Spotify API edge cases (rate limit, token expiry)

- [ ] **Success measures check**
  - [ ] All approved users can install/connect without help
  - [ ] Control tap reaches Spotify within ~1s on normal connection
  - [ ] Deck never shows different song from Spotify for >5s
  - [ ] Animation stays smooth on testers' phones

- [ ] **Light observability**
  - [ ] Basic client error logging (privacy-respecting, no tokens/PII)
  - [ ] Simple way to confirm deploy/version on device

## Acceptance
- 5 approved users can install, connect, pick music, and control playback.
- Success measures in §8 met.

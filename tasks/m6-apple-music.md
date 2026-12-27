# M6 — Apple Music (public-launch path)

**Goal:** evaluate/ship Apple Music path for public launch.
**PRD refs:** Milestone 6, §2, §7.

## Tasks

- [ ] **Prereqs / decisions**
  - [ ] Confirm public-launch intent (gates this milestone)
  - [ ] Apple Developer membership ($99/yr)
  - [ ] MusicKit identifier/key setup

- [ ] **Apple Music provider**
  - [ ] Implement `AppleMusicProvider` behind `MusicProvider` interface
  - [ ] MusicKit JS integration (plays inside web app)
  - [ ] Developer token signing in server route (private key in Vercel env)
  - [ ] User subscription/auth flow

- [ ] **Service UX (Pencil MCP)**
  - [ ] Use Pencil MCP to design service picker (Spotify / Apple Music)
  - [ ] Clear capability messaging (Spotify remote-control vs Apple in-app playback)

- [ ] **Real-device validation**
  - [ ] Test lock-screen/background playback on real iPhones
  - [ ] Test installed home-screen behavior
  - [ ] Confirm controls/state sync with MusicKit playback

- [ ] **Launch readiness**
  - [ ] Review Apple/Spotify terms for intended use/commercial model
  - [ ] Move Vercel to Pro if charging
  - [ ] Privacy policy / support page as needed

## Acceptance
- Apple Music playback works in-app with turntable UI.
- Lock-screen/background behavior validated on real iPhone.
- Terms and hosting plan align with launch model.

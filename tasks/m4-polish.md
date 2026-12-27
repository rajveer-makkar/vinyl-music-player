# M4 — Polish

**Goal:** carousel, transitions, custom discs, tilt.
**PRD refs:** Milestone 4, §3, §5 #5,#10, should-haves.

## Tasks

- [ ] **Disc carousel (Pencil MCP)**
  - [x] Use Pencil MCP to design carousel + "disc drops onto platter" transition
  - [ ] Swipeable carousel for crate (Motion for gesture/transition)
  - [ ] Position indicator "Disc 13 / 20"
  - [ ] Tap disc to select and load onto platter
  - [ ] Smooth performance on mobile

- [ ] **Platter transition**
  - [ ] Opening/selection transition: disc moves from carousel to deck
  - [ ] Tonearm lifts/drops in sync with track change
  - [ ] Respect Reduce Motion (instant/state change fallback)

- [ ] **Disc designs (Pencil MCP)**
  - [x] Use Pencil MCP to create at least 6 original disc designs
  - [ ] Define disc art template (safe area for label/dedication/spindle)
  - [x] Design picker UI
  - [x] Store selected design per track/crate (IndexedDB/local)

- [ ] **Custom disc (should-have)**
  - [x] Use Pencil MCP to design custom-disc flow
  - [x] User photo import/crop-for-disc (our art surface only; never album cover)
  - [x] Short dedication text overlay on disc
  - [x] Persist locally (IndexedDB)

- [ ] **Tilt reflections (should-have)**
  - [x] Motion permission tap (iOS DeviceMotion permission)
  - [x] Subtle reflection/highlight response to tilt
  - [ ] Graceful fallback when unavailable/denied
  - [ ] "Enable tilt" affordance (matches reference status pill)

- [ ] **Wake Lock (should-have)**
  - [x] Keep screen awake while deck is showing/playing
  - [x] Release on hide/unmount; handle unsupported browsers

- [ ] **Performance pass**
  - [x] Stop animating when app not visible (`visibilitychange`)
  - [ ] Verify smooth animation on target phones
  - [ ] Avoid layout thrash; CSS transforms for motion

## Acceptance
- Carousel swipes smoothly and shows correct position.
- Selecting a disc transitions naturally to the deck.
- At least 6 original disc designs available.
- Tilt/wake lock enhance experience but fail gracefully.

# M3 — Connect

**Goal:** library, search, sync and error states.
**PRD refs:** Milestone 3, §4 steps 3-5, §5 #4,#8,#9, §7.

## Tasks

- [ ] **Provider architecture**
  - [x] Define `MusicProvider` interface (auth, library, search, playback state, controls)
  - [x] Implement `SpotifyProvider` against Web API
  - [x] Keep turntable/UI components provider-agnostic

- [ ] **Library & search (Pencil MCP for UI)**
  - [ ] Use Pencil MCP to design Catalog view: playlist list, search, track list/crate
  - [x] Fetch user playlists
  - [x] Select playlist -> crate of discs/tracks
  - [x] Search songs (Spotify search endpoint)
  - [ ] Loading/empty states for library and search

- [ ] **Playback sync**
  - [x] Poll playback state only while app is visible
  - [x] Back off on rate limit (respect 429/Retry-After)
  - [x] Update deck within 5s on app return / external Spotify changes
  - [x] Map Spotify playback state to local turntable state

- [ ] **Track info & attribution (Pencil MCP for layout)**
  - [x] Show title, artist
  - [x] Show album cover unaltered (no crop/overlay/animation) beside deck
  - [x] Spotify attribution + link to track/album in Spotify (per branding rules)
  - [x] "Disc X / Y" reflects real crate position

- [ ] **Error / edge states (Pencil MCP for states)**
  - [ ] Auth expired -> prompt reconnect
  - [ ] No Premium / forbidden action -> clear message
  - [ ] Offline / network failure -> status pill + retry
  - [ ] Rate limited -> backoff + non-spammy UI
  - [ ] Empty playlist/search results

## Acceptance
- User can pick a playlist or search and load tracks as a crate.
- Deck reflects real Spotify playback within 5s.
- Covers displayed unaltered with attribution/link.
- Common failure states are understandable and recoverable.

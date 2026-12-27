# Cross-cutting concerns

**PRD refs:** §2, §6, §7, §10, §11.

## Design (Pencil MCP)
- [ ] Use Pencil MCP as the default design tool for all new UI surfaces/states before implementation
- [ ] Maintain a small set of Pencil screens: deck, catalog, connect/auth, no-device, errors, carousel, custom disc, service picker
- [ ] Keep design tokens in sync with implementation (`#1C1A1F` `#121014` `#F2ECE4` `#E98C78` `#FF9A5C`)
- [ ] Typography: high-contrast serif for titles, small monospace for numbers/times

## Accessibility
- [ ] Respect `prefers-reduced-motion` (disable spin/large transitions)
- [ ] Keyboard/focusable controls, visible focus states
- [ ] Labels/ARIA for transport controls and seek
- [ ] Color contrast on dark theme
- [ ] Touch target sizing on mobile

## Artwork / compliance
- [ ] Never crop, animate, or overlay streaming-service album covers
- [ ] Spinning disc uses only our original designs or user photo
- [ ] Album cover shown unaltered beside deck
- [ ] Spotify attribution + link where required
- [ ] Re-check Spotify/Apple terms before launch

## Security / privacy
- [ ] Tokens in secure HTTP-only cookies (not localStorage)
- [ ] PKCE + state/CSRF validation for OAuth
- [ ] No secrets in client bundle; server-only env vars
- [ ] No audio hosting/downloading/ripping
- [ ] Minimal logging; no tokens/PII in logs

## Technical quality
- [ ] `MusicProvider` abstraction keeps UI service-agnostic
- [ ] Poll only while visible; backoff on 429/rate limits
- [ ] Stop animation when hidden to save battery
- [ ] Handle iOS standalone quirks (auth, motion permission, wake lock)
- [ ] Test on real iPhone early (milestone 2)

## Legal / product
- [ ] Decide audience (private vs public) early
- [ ] Confirm device scope (iPhone/Android/both)
- [ ] Confirm monetization intent; review commercial terms
- [ ] Vercel Hobby only for non-commercial; Pro before charging

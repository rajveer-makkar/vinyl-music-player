# PRD: Vinyl Player (working name: Platter)

Version 2.0 (web app), 26 December 2026

## 1. Summary

A Next.js web app, hosted on Vercel and added to the phone's home screen, that puts a turntable interface on top of the user's own music streaming account. The streaming service supplies the music; the app supplies the look and feel.

**Goal:** make playing a song feel like putting on a record.

**Audience:** people who care how their player looks, share it on Instagram stories, or want to gift someone a personalised set of songs.

## 2. Platform decisions (read first)

| Service | How it works on the web | Limits | Phase |
|---|---|---|---|
| Spotify | **Remote control:** the Spotify app plays the audio, our web app controls it through the Web API | User needs Premium and an open Spotify app. 5 approved users in development mode; more needs a registered organisation with 250,000 monthly users | **v1, private** |
| Apple Music | MusicKit JS plays inside our web app | Paid Apple Developer membership ($99 a year) and user subscription. Lock screen playback must be tested on real iPhones | **v2, public** |
| YouTube Music | No official API; YouTube's video player must stay visible | Cannot work as described | Out of scope |

**Why Spotify first:** because the Spotify app plays the audio, music doesn't depend on our web page staying awake. If the goal is a public launch, start with Apple Music instead.

**Artwork rule:** Spotify forbids cropping, animating or overlaying its cover art, and Apple restricts modifying its content. The spinning disc uses our own designs or the user's photo. Album covers appear unaltered, beside the deck.

**Home screen limits on iPhone:**

- A web app gets weaker background audio than a native app.
- Haptics through the browser vibration API aren't available.
- Tilt effects need a tap to grant motion permission.
- Sign-in can behave differently from Safari, so test it from the installed icon.

## 3. What the reference recording shows

- A dark screen with a serif title and a personal "private edition" header
- A Catalog / Player switch
- A square turntable with a tonearm, indicator light, play/pause, previous and next
- A large disc with custom art and a dedication printed on it, spinning during playback
- An opening transition where discs sit in a carousel and one drops onto the deck
- "Disc 13 / 20", the song title and a seek bar
- A status pill partly hidden at the bottom ("Cueing / Playing", "Offline", "Enable tilt")

It looks like a personalised gift app with a fixed set of 20 songs. How it gets its audio can't be told from the recording.

## 4. User flow

1. Open the site in Safari and add it to the home screen (the app shows how).
2. Open it from the icon, choose Spotify and sign in.
3. Pick a playlist from the library, or search. The playlist becomes a crate of discs.
4. Swipe the carousel and tap a disc. It moves onto the platter, the tonearm drops and the song starts.
5. Control playback from the deck.

## 5. Requirements for v1

### Must have

| # | Feature | Done when |
|---|---|---|
| 1 | Install | Opens full screen from the home screen with its own icon; first visit shows how to add it |
| 2 | Spotify connect | Sign-in works from the installed app and lasts between launches |
| 3 | No active device | A clear "Open Spotify" button appears, and control resumes on return |
| 4 | Library and search | User can open playlists and search songs |
| 5 | Disc carousel | Swipes smoothly and shows the position, such as 13 / 20 |
| 6 | Turntable | Disc and tonearm follow the real playback state |
| 7 | Controls | Play/pause, previous, next and seek work |
| 8 | Staying in sync | Returning to the app, or changing songs in Spotify, updates the deck within a few seconds |
| 9 | Track info | Title, artist, unaltered cover, Spotify attribution and link |
| 10 | Disc designs | At least 6 original designs |

### Should have

- Custom disc from the user's photo, with a short dedication
- Tilt reflections
- Keep the screen awake while the deck is showing

### Later

- Apple Music
- Gift mode: share a link to a titled playlist with disc designs
- Themes and video export using our own art

### Not doing

- Hosting, downloading or ripping audio
- App Store or Play Store release
- Social feed or chat

## 6. Design direction

- **Mood:** a dim listening room, with the deck as the only bright object.
- **Colours:** charcoal `#1C1A1F`, deck black `#121014`, ivory `#F2ECE4`, coral `#E98C78`, indicator amber `#FF9A5C`.
- **Type:** a high-contrast serif for titles and a small monospace for disc numbers and times.
- **Motion:** 33⅓ rpm (one turn every 1.8 seconds). About 0.6 seconds to spin up or stop. Respect Reduce Motion.
- **Originality:** follow the feel of the reference, with our own artwork, name and layout details.

## 7. Technical approach

- **App:** Next.js (App Router) and TypeScript on Vercel
- **Animation:** CSS transforms for the disc and tonearm; Motion for the carousel
- **Install:** web app manifest, Apple touch icon, standalone display, safe-area spacing
- **Spotify:** Authorization Code with PKCE, tokens in secure HTTP-only cookies, Web API for playback state and controls. Poll only while visible and back off when rate limited
- **Apple Music later:** MusicKit JS, with the developer token signed in a server route. The private key stays in Vercel environment variables
- **Structure:** one `MusicProvider` interface so the turntable UI doesn't depend on a service
- **Storage:** on the device (IndexedDB) for designs and photos; a database only if gift links are added
- **Hosting plan:** Vercel's free Hobby plan is for non-commercial use; move to Pro before charging

## 8. Success measures

- All approved users can install and connect without help
- A control tap reaches Spotify within 1 second on a normal connection
- The deck never shows a different song from Spotify for more than 5 seconds
- Animation stays smooth on the testers' phones

## 9. Milestones

1. **Prototype:** turntable with a dummy track, deployed on Vercel
2. **Device test:** install on an iPhone and prove sign-in and Spotify control
3. **Connect:** library, search, sync and error states
4. **Polish:** carousel, transitions, custom discs, tilt
5. **Private beta:** up to 5 users
6. **Apple Music:** test lock screen playback before committing to a public launch

## 10. Risks

| Risk | Response |
|---|---|
| Spotify or Apple terms conflict with the design | Keep covers unaltered, use standard controls, check the current terms before launch |
| Spotify never grants wider access | Treat Apple Music as the product and Spotify as optional |
| Sign-in or lock screen audio misbehaves in the installed app | Test on a real iPhone at milestone 2; fall back to opening in Safari |
| Spotify changes its rules again | Keep the provider interface separate |
| Battery drain from animation | Stop animating when the app is not visible |

## 11. Open questions

- Is this for you and a few friends, or for the public? This decides which service comes first.
- Do testers use iPhone, Android or both?
- Will you ever charge? Check Spotify's and Apple's commercial terms first.

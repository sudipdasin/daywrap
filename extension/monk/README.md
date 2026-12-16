# DayWrap Monk No.1 — Original Footage Animation Library

Version 1.0.0. This replaces the procedural 3D character in the extension with short clips cut from the supplied original videos. No generated character, mesh rig, face redraw, or 3D runtime is used.

## Architecture
- `monk/monk-assets-v1.json` is the versioned asset catalogue and event map.
- `monk/clips/*.mp4` are independent, locally bundled clip assets.
- `monk-player.js` loads the manifest and plays clips by event or clip ID.
- `window.DayWrapMonk.play('notification')` triggers an event mapping; `playClip('clip-id')` plays a named clip directly.
- Runtime messages `{ type: 'DW_MONK_EVENT', event: 'milestone' }` can trigger animation while the popup is open.
- Each clip records stable ID, display name, exact response name, source video, Box file ID, source in-point, duration, frame rate, loop flag, priority and tags.

## Adding future videos
1. Trim a required moment into its own silent MP4 under `monk/clips/`.
2. Add a clip entry to `monk/monk-assets-v1.json`; do not change the player engine.
3. Add or update an event mapping in `events`.
4. Increment `libraryVersion`; increment `monkVersion` only for a new monk release.
5. Package and test. Existing event IDs remain stable and backwards-compatible.

## Current library
Nine clips: calm meditation, gentle breathing, welcoming hand, speaking expression, peaceful eyes closed, curious expression, raised hand, open palm, and soft wink.

All clips are local extension assets. No external host, analytics, account, or browser-history upload is required.
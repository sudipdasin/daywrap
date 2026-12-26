# DayWrap roadmap

## Shipped foundations
- [x] Local-first Manifest V3 tracker foundation.
- [x] Public interactive simulator with synthetic sample data, nine themes, privacy masking, surprise mode and PNG export.
- [x] Extension recap, theme selection, site masking and local backup export.
- [x] Privacy boundary documented: real browsing activity remains in browser-local storage; public demo data is synthetic.

## Reliability milestone candidate — 2026-12-27
- [x] Add recovery checkpoint for active tab/session across service-worker restarts, with a strict 90-second recovery cap to avoid inventing long inactive intervals.
- [x] Split tracked foreground time at local hour and local calendar-day boundaries so hourly and daily totals are assigned to the correct buckets.
- [x] Apply the configured idle threshold instead of hard-coding 60 seconds, including after settings changes and backup imports.
- [x] Prevent duplicate theme options when the popup is re-rendered after a backup import; surface runtime messaging failures.
- [x] Run JavaScript syntax checks for background.js and popup.js; deterministic helper tests pass for hour rollover, midnight rollover and the 90-second recovery cap.
- [x] Run deterministic backup-validator tests: valid backup accepted; unsupported schema, impossible date, negative totals, malformed hourly array and unknown theme rejected.
- [ ] Run Chromium acceptance tests for focus changes, idle transitions, service-worker suspension/restart, tab restore/close, daylight-saving changes, midnight rollover and backup round-trips.
- [ ] Verify on current Chromium and Edge, including permission prompts and accessibility keyboard/screen-reader paths.

## Release and distribution gates
- [ ] Reconcile the public extension source with the separately distributed v11.0 package before declaring a canonical release source. The current repository manifest reports v0.2.0, while the README describes a v11.0 downloadable package; this provenance mismatch must be resolved.
- [ ] Generate a dedicated extension ZIP from the reviewed canonical source and verify its file manifest and SHA-256.
- [ ] Complete release review and publish a tagged GitHub release only after all acceptance gates pass.
- [ ] Deploy Cloudflare Pages only when the website changes require it, then verify the live demo and download links.
- [ ] Validate retention and sharing usefulness with opt-in user research; no manipulative engagement loops.

## Monk character / animation
- [ ] Keep the supplied Monk artwork and videos as visual references; create a separately authored, semantically segmented character rig rather than auto-tracing or merging the reference SVG.
- [ ] Close the visual-fidelity gap against the reference clips; validate face, hands, robe folds, cloth motion, gestures, expressions and timing.
- [ ] Deliver and independently validate the required runtime/export formats; do not describe blockout source or timestamped visemes as a production rig, phoneme aligner, or completed Rive/Blender deliverable.
- [ ] Integrate into the extension only after asset size, CPU/RAM use, reduced-motion behavior and browser playback are tested on low-resource hardware.

## Promotion policy
A checked implementation item is not a release acceptance result. No production deployment, release publication, PR merge, or claim of verified Chromium behavior is authorized by this roadmap alone.

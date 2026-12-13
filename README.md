# DayWrap

**Every day deserves a Wrapped.** DayWrap is a privacy-first daily browser recap with a public interactive sample demo and a local Chromium extension.

## Try it
- Public website/demo: https://daywrap.pages.dev
- Public source: https://github.com/sudipdasin/daywrap
- Demo activity is simulated. No data entered into the demo is uploaded.

## Install the extension
1. Download the repository source ZIP from GitHub and extract it.
2. Open chrome://extensions (or edge://extensions).
3. Enable Developer mode, choose **Load unpacked**, and select the `extension/` directory.
4. Pin DayWrap and browse normally. Tracking counts only foreground active-tab time while the browser window is focused and the idle API reports active.

## Features
- Daily foreground-time recap and top-domain breakdown.
- Daily personality/insight and configurable recap-card themes.
- Local PNG card export and private JSON backup export.
- Site-name masking before sharing.
- Zombie-tab indicator and local archive data.
- Public interactive simulator with activity slider, nine themes, masking, surprise mode and sample PNG export.

## Privacy
Activity is stored in `chrome.storage.local`. The extension does not send browsing history, URLs, page titles, or recap data to a server. The website demo uses hard-coded synthetic sample data only. No analytics, accounts or cloud sync.

## Development
Static website: `site/` (Cloudflare Pages output directory; no build command). Extension: `extension/` (Manifest V3). Shared client-side recap engine: `extension/engine.js` and `site/engine.js` (identical copies).

## Validation note
This project is an active preview. Test extension lifecycle, idle/focus transitions, timezone boundaries, service-worker suspension and card rendering in Chromium before treating usage totals as exact or publishing a store release.

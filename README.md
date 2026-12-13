# DayWrap

**Every day deserves a Wrapped.** DayWrap is a privacy-first daily browser recap with a local Chromium extension and a public interactive sample demo.

## Explore
- Website: https://daywrap.pages.dev
- Dedicated interactive demo: https://daywrap.pages.dev/demo.html
- Published GitHub releases: https://github.com/sudipdasin/daywrap/releases
- Version and commit history: https://github.com/sudipdasin/daywrap/commits/main
- Public source: https://github.com/sudipdasin/daywrap
- Latest repository source ZIP: https://github.com/sudipdasin/daywrap/archive/refs/heads/main.zip

The web demo is fully synthetic. It uses reserved `.example` domain names, generated times and a visible sample watermark. It does not read browser history or extension storage.

## Install the extension
1. Download and extract the repository source ZIP.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable Developer mode, choose **Load unpacked**, and select the `extension/` directory.
4. Pin DayWrap and browse normally. Tracking counts only foreground active-tab time while the browser window is focused and the idle API reports active.

## Features
- Daily foreground-time recap and top-domain breakdown.
- Daily personality/insight and configurable recap-card themes.
- Local PNG card export and private JSON backup export.
- Site-name masking before sharing.
- Zombie-tab indicator and local archive data.
- Public simulator with adjustable sample activity, nine themes, masking, surprise mode and sample PNG export.
- Dedicated website release hub with live GitHub release metadata and direct asset/source links.

## Privacy
Activity is stored in `chrome.storage.local`. The extension does not send browsing history, URLs, page titles, or recap data to a server. The website demo uses synthetic sample data only. It does not connect to the extension or access browser history. No analytics, accounts or cloud sync.

## Development
Static website: `site/` (Cloudflare Pages output directory; no build command). Extension: `extension/` (Manifest V3). Shared client-side recap engine: `extension/engine.js` and `site/engine.js`.

## Release status
The website displays published GitHub Releases dynamically. As of the v0.3 website refresh, the repository has no published GitHub release assets; the source ZIP is available from the main branch. The v0.2.0 extension manifest version is a project version, not evidence of a published/tagged release.

## Validation
This project remains an active preview. Chromium acceptance testing of focus/idle transitions, service-worker suspension, timezone boundaries and card rendering is still required before treating the extension as release-certified.

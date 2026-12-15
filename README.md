# DayWrap

**Every day deserves a Wrapped.** DayWrap turns everyday browser activity into a playful daily recap, with a local-first Chromium extension and an interactive public sample studio.

## Explore DayWrap
- Website: https://daywrap.pages.dev
- Interactive sample demo: https://daywrap.pages.dev/demo.html
- Development news, candidate builds and downloads: https://daywrap.pages.dev/news.html
- Published GitHub releases: https://github.com/sudipdasin/daywrap/releases
- Public source: https://github.com/sudipdasin/daywrap
- Latest repository source ZIP: https://github.com/sudipdasin/daywrap/archive/refs/heads/main.zip

The public demo is fully synthetic. It uses reserved `.example` domain names, generated times and a visible sample watermark. It does not read browser history or extension storage.

## Install the current public preview
1. Download and extract the repository source ZIP.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable Developer mode, choose **Load unpacked**, and select the `extension/` directory.
4. Pin DayWrap and browse normally.

The extension tracks foreground active-tab time and uses the browser idle API. Activity is stored locally in `chrome.storage.local`.

## Current project status
- Public website: interactive landing page, synthetic demo studio, privacy explanation and live development/release page.
- Public extension source: Manifest V3 preview in `extension/`.
- **v10.0:** development candidate only. The maintainer reports local testing, but source-level audit has found version-label inconsistencies and import/export workflow issues that must be resolved before it is promoted as a stable release.
- No install-ready v10 package is currently published as a GitHub Release. The website's development page distinguishes source snapshots from verified extension packages.

## Privacy
Real extension activity is stored in `chrome.storage.local`. The extension does not upload browsing history, URLs, page titles or recap data to a server. The website demo uses synthetic sample data only and never connects to extension storage. The public website records privacy-conscious, first-party counts of unique browsers and successful ZIP downloads; its feedback form sends only details a visitor chooses to submit with consent. These website features do not collect browsing activity.

See [the privacy notes](docs/PRIVACY.md).

## Development
Static website: `site/` (Cloudflare Pages output directory; no build command). Extension: `extension/` (Manifest V3). Shared client-side recap engine: `extension/engine.js` and `site/engine.js`.

## Validation
The public preview is not a substitute for a release acceptance run. Before promoting an extension build, validate foreground/focus and idle transitions, service-worker wake/restart, timezone boundaries, card rendering, data migration, and JSON/XML backup round-trips in Chromium. Published release assets and their notes are listed at https://daywrap.pages.dev/news.html.


## Shared external project workspace

See [Shared external project workspace standard](docs/SHARED_EXTERNAL_PROJECT_WORKSPACE_STANDARD.md). GitHub remains canonical for public source and verified releases. Box may hold approved project documentation and QA references after connection and integrity checks; Notion may hold the project wiki and decisions. Keep real browsing history, URLs, page titles, recap exports, user-specific activity, credentials and private screenshots out of both public GitHub and shared workspaces. Preserve the existing Dropbox `Projects/DayWrap` archives unchanged during evaluation. ChatGPT Library is excluded because it is full.

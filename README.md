## Optional TinyFish and Firecrawl research providers — 2027-01-01

TinyFish and Firecrawl are approved optional tools for public documentation research, public reference discovery and supported web inspection. Use explicit connected-account selection via each tool's `link_id`; check balance/allowance, billing period and scope before metered calls. If unavailable, switch to another already-connected account with sufficient allowance and matching permissions, then recheck. Record sanitized account label, capability and usage receipt; never expose account IDs, emails, tokens or cookies.

Keep calls bounded and non-duplicative; quotas do not pool. No paid top-ups, auto-reload, upgrades, overages, quota evasion or credential transfer. If all eligible accounts are blocked, stop. DayWrap's local-first privacy boundary remains unchanged: never send browsing history, URLs, page titles, recap exports, extension activity or private user data to either provider. Only public documentation or deliberately supplied non-sensitive materials may be used. Provider use does not authorize product telemetry changes, user-data uploads, publishing or deployment.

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
1. Download `daywrap-v11.0-final-zip-v2.zip` from https://daywrap.pages.dev and extract it.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable Developer mode, choose **Load unpacked**, and select the extracted `daywrap_v11_0_complete/` directory containing `manifest.json`.
4. Review the requested permissions, finish loading the extension, and pin DayWrap.

The extension tracks foreground active-tab time and uses the browser idle API. Activity is stored locally in `chrome.storage.local`. Monk character motion uses bundled cropped MP4 clips and pose artwork.

## Current project status
- Public website: interactive landing page, synthetic demo studio, privacy explanation and live development/release page.
- Public extension source: Manifest V3 preview in `extension/`.
- **v11.0 — Mindful Flow:** the published 65-file package is available from the website download section as `daywrap-v11.0-final-zip-v2.zip` (~22.78 MB compressed). It includes the Manifest V3 extension, Monk pose artwork and cropped MP4 character clips, Studio Lab, site preview, documentation, tests and audit scripts.
- The Monk's expressive movement is presented through bundled, pre-rendered cropped video clips and pose artwork. These are media sequences, not a procedurally rigged character. The website showcase separately uses reference artwork with layered halo and ambient visual effects.
- Package metadata lists required permissions `storage`, `alarms`, `tabs`, `idle`, `notifications`, with `history` as an optional permission. Review the browser permission prompt during installation.

## Privacy
Real extension activity is stored in `chrome.storage.local`. The extension does not upload browsing history, URLs, page titles or recap data to a server. The website demo uses synthetic sample data only and never connects to extension storage. The public website records privacy-conscious, first-party counts of unique browsers and successful ZIP downloads; its feedback form sends only details a visitor chooses to submit with consent. These website features do not collect browsing activity.

See [the privacy notes](docs/PRIVACY.md).

## Development
Static website: `site/` (Cloudflare Pages output directory; no build command). Extension: `extension/` (Manifest V3). Shared client-side recap engine: `extension/engine.js` and `site/engine.js`.

## Validation
The public preview is not a substitute for a release acceptance run. Before promoting an extension build, validate foreground/focus and idle transitions, service-worker wake/restart, timezone boundaries, card rendering, data migration, and JSON/XML backup round-trips in Chromium. Published release assets and their notes are listed at https://daywrap.pages.dev/news.html.


## Shared external project workspace

See [Shared external project workspace standard](docs/SHARED_EXTERNAL_PROJECT_WORKSPACE_STANDARD.md). GitHub remains canonical for public source and verified releases. Box may hold approved project documentation and QA references after connection and integrity checks; Notion may hold the project wiki and decisions. Keep real browsing history, URLs, page titles, recap exports, user-specific activity, credentials and private screenshots out of both public GitHub and shared workspaces. Preserve the existing Dropbox `Projects/DayWrap` archives unchanged during evaluation. ChatGPT Library is excluded because it is full.

# DayWrap

**DayWrap — Every day deserves a Wrapped.**

DayWrap is a privacy-first browser extension that creates a shareable daily browsing recap card. The first release is local-first: browsing events and daily summaries stay in the browser; there is no analytics backend or account requirement.

**Website:** https://daywrap.pages.dev (the only public website address).

## Repository layout

- `extension/` — Manifest V3 browser extension.
- `site/` — public product landing page, hosted on Cloudflare Pages.
- `docs/` — product, privacy, and release notes.

## MVP principles

- Track foreground browser time from tab activation, window focus, URL changes, and idle-state events.
- Do not count unfocused or idle periods as active browsing; sleeping periods cannot be measured reliably yet.
- Report foreground tab time, not inferred video watch time.
- Do not request browsing history permission in the MVP.
- Keep raw activity and daily summaries in local extension storage.
- Let users hide site names in the popup and exported share card.
- Explain the zombie-tab definition (open and inactive for at least 24 hours).
- Let users configure the idle threshold from 15 to 120 minutes (default 60).
- Generate a 1080 × 1350 daily card locally; no server-side rendering is required.

## Initial permissions

The extension currently requests only `tabs`, `idle`, `storage`, and `alarms`. It does not request browsing history, notifications, or clipboard access.

## Hosting

The public landing page is hosted at `https://daywrap.pages.dev` on the Cloudflare Pages free plan. This is the sole public website hostname. The browser extension itself runs locally and does not require a backend.

## Development

Open `extension/manifest.json` as an unpacked extension in Chromium-based browsers. Load the `extension/` directory.

The static landing page is in `site/` and can be deployed with Cloudflare Pages using `site` as the output directory and no build command.

## Product scope

The current prototype includes daily foreground time, top sites, tab counts, a transparent zombie-tab count, local privacy settings, and daily card generation. Configurable recap scheduling, daily archive controls, browser-archetype labels, and reliable service-worker suspension accounting remain pending. Search-query extraction, social comparison, accounts, subscriptions, and cloud sync are intentionally out of scope until retention and sharing behavior are validated.

## Privacy

DayWrap must never upload browsing history, URLs, page titles, or generated daily activity to a server. Do not commit user activity, browser data, credentials, or secrets to this repository.

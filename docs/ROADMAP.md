# DayWrap roadmap

## Milestone 0 — project foundation

- [x] Public GitHub repository and initial product documentation.
- [x] Static landing page source for Cloudflare Pages.
- [x] Manifest V3 local-first extension foundation.
- [x] Cloudflare Pages project connected to GitHub with the public hostname `daywrap.pages.dev`.

## Milestone 1 — trustworthy daily recap

- [x] Serialize tracker flushes to prevent overlapping storage writes.
- [x] Split tracked time at local midnight so daily totals are assigned to the correct date.
- [x] Use one service-worker initialization path to avoid duplicate initialization races.
- [x] Seed metadata for pre-existing tabs so they are not immediately classified as zombie tabs.
- [x] Implement the hide-sites setting in the popup and exported card.
- [x] Add a configurable idle threshold (15–120 minutes; default 60 minutes).
- [ ] Add configurable recap time (default 9 PM local time).
- [ ] Add local daily archive and retention controls.
- [ ] Add browser-level tests for focus, idle, tab activation, URL changes, suspension, and timezone boundaries.
- [ ] Validate timer accuracy before marketing time totals as precise.

## Milestone 2 — polish and release

- [ ] Inspect popup and 1080 × 1350 card at desktop and common browser scaling.
- [ ] Accessibility, keyboard, contrast, and responsive checks.
- [ ] Chrome Web Store packaging and privacy disclosures.
- [ ] Retention and repeat-sharing validation before monetization.

## Deferred

History permission, search-query extraction, social comparisons, account/backend, cloud sync, subscriptions, AI summaries, and inferred video watch time.

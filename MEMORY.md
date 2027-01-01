## Optional TinyFish and Firecrawl research providers — 2027-01-01

TinyFish and Firecrawl are approved optional tools for public documentation research, public reference discovery and supported web inspection. Use explicit connected-account selection via each tool's `link_id`; check balance/allowance, billing period and scope before metered calls. If unavailable, switch to another already-connected account with sufficient allowance and matching permissions, then recheck. Record sanitized account label, capability and usage receipt; never expose account IDs, emails, tokens or cookies.

Keep calls bounded and non-duplicative; quotas do not pool. No paid top-ups, auto-reload, upgrades, overages, quota evasion or credential transfer. If all eligible accounts are blocked, stop. DayWrap's local-first privacy boundary remains unchanged: never send browsing history, URLs, page titles, recap exports, extension activity or private user data to either provider. Only public documentation or deliberately supplied non-sensitive materials may be used. Provider use does not authorize product telemetry changes, user-data uploads, publishing or deployment.

# MEMORY.md — DayWrap

## 1. Mandatory minimum registration

| Field | Value | Provenance |
|---|---|---|
| Project name | DayWrap | SOURCE-VERIFIED |
| Description | Local-first Chromium browser recap extension and synthetic public sample studio, with separate Lite and Full editions. | SOURCE-VERIFIED |
| GitHub repository | https://github.com/sudipdasin/daywrap | SOURCE-VERIFIED |
| Box folder | PRIVATE — owner-managed project workspace; exact pointer held in AOMC's private source registry and intentionally not published here. | USER-PROVIDED |

## 2. Optional extended configuration

- **Product structure:** DayWrap Lite and DayWrap Full share product features/design but retain separate Monk rendering adapters and media pipelines.
- **Lite Monk:** true vector-animated Monk.
- **Full v11 Monk:** local MP4 clip catalogue/player using pre-rendered footage clips and pose fallback. It is not a vector, procedural 3D, skeletal/mesh, cloth-simulated or phoneme-synced character.
- **Public GitHub source:** main is a legacy Manifest V3 preview; manifest version is 0.2.0 at the scanned main commit. Do not equate this tree with the separate Full v11 candidate archive.
- **Full v11 candidate:** owner-managed Box source archive and correction overlay exist separately. Correction overlay contains replacement README, manifest, roadmap and workflow documentation. The original archive/source were not overwritten. Keep Lite's vector runtime untouched.
- **Website:** https://daywrap.pages.dev. Public demo is synthetic; real extension activity is local-first. Public website package availability is not by itself proof of GitHub release or owner acceptance.
- **Privacy:** extension activity remains in chrome.storage.local; no browsing history, URLs, page titles or recap data uploaded to a server. Public demo uses synthetic data only.
- **Canonical project docs:** docs/PRIVACY.md, docs/WORKFLOW.md, docs/ROADMAP.md, docs/STORAGE-ARCHITECTURE.md, docs/MONK-MEDIA.md, docs/RELEASES.md.
- **CI:** GitHub Actions is owner-authorized default CI. Existing daywrap-build.yml is active; project-specific CI only. Legacy publish-daywrap-v10.yml is active but is not routine CI and must not be invoked or modified without separate release/deploy approval.
- **Cost/security:** free-tier-only; no paid upgrade, overage, secret replication, generic deployment or production mutation.

## 3. Operational checkpoint

- **Status:** public GitHub source main scanned; Full v11 remains a separate owner-managed candidate requiring source reconciliation and browser acceptance.
- **Main source commit:** 9776229c170262824297e7663232a4539edbac63.
- **Candidate branch:** docs/daywrap-memory-actions-20261228.
- **Last completed:** inspected full GitHub tree (51 paths), README, active workflows, manifest, validator, backup test, privacy, workflow, roadmap, Monk media and release docs; checked Actions workflow status and exact run 49865986440.
- **Exact unfinished operation:** read back local memory/workflow update; then continue isolated Full v11 candidate reconciliation and browser acceptance planning. Do not merge or publish until all edition-specific gates pass.
- **Full v11 candidate evidence:** latest 2026-12-27 milestone update reports 12/12 Node tests and all 32 MP4 files ffprobe-inspected. Candidate archive SHA-256 is recorded privately in AOMC. Chromium/Edge end-to-end, focus/minimize/multi-window/sleep-wake/MV3 suspension, import/export UI, packaging/install and visual acceptance remain open.
- **Correction overlay:** replacement files are in the owner-managed Box correction overlay. They have not been applied to the original archive/source. Apply to an isolated working copy, verify manifest permissions/paths, search all Full source for incorrect Monk terminology, rebuild and test.
- **GitHub Actions exact run:** run 49865986440, workflow 454189111, exact head 9776229c170262824297e7663232a4539edbac63, completed/success on 2026-12-16. This does not verify candidate branch or Full v11.
- **Legacy publisher:** workflow 455058606 active; no run invoked.
- **Pending approvals:** no release, production deploy, source promotion or merge authorization is inferred from CI authorization.
- **Immediate next action:** verify candidate branch readback, then proceed with Full v11 source reconciliation and project-specific CI updates one step at a time.
- **Last update:** 2026-12-28.

## 4. Source map

- README.md
- extension/manifest.json
- scripts/validate.mjs
- scripts/test-backup.mjs
- .github/workflows/daywrap-build.yml
- .github/workflows/publish-daywrap-v10.yml (legacy publisher; do not invoke)
- docs/WORKFLOW.md
- docs/PRIVACY.md
- docs/MONK-MEDIA.md
- docs/ROADMAP.md
- docs/RELEASES.md

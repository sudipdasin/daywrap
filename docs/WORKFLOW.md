## Optional TinyFish and Firecrawl research providers — 2027-01-01

TinyFish and Firecrawl are approved optional tools for public documentation research, public reference discovery and supported web inspection. Use explicit connected-account selection via each tool's `link_id`; check balance/allowance, billing period and scope before metered calls. If unavailable, switch to another already-connected account with sufficient allowance and matching permissions, then recheck. Record sanitized account label, capability and usage receipt; never expose account IDs, emails, tokens or cookies.

Keep calls bounded and non-duplicative; quotas do not pool. No paid top-ups, auto-reload, upgrades, overages, quota evasion or credential transfer. If all eligible accounts are blocked, stop. DayWrap's local-first privacy boundary remains unchanged: never send browsing history, URLs, page titles, recap exports, extension activity or private user data to either provider. Only public documentation or deliberately supplied non-sensitive materials may be used. Provider use does not authorize product telemetry changes, user-data uploads, publishing or deployment.

# DayWrap development, build and storage workflow

## Responsibilities

| System | Role | What belongs there |
|---|---|---|
| GitHub `sudipdasin/daywrap` | Canonical source of truth | Reviewed public source, tests, documentation, workflows, tags and release history |
| GitHub Actions | Ephemeral build workspace | Checkout, dependency setup, validation, packaging and browser-test jobs; no long-lived project files |
| GitHub Actions artifacts | Short-lived test handoff | ZIP packages and test reports, retained for 30 days; never treat as the only durable backup |
| GitHub Releases | Durable public distribution | Only verified, versioned public extension/site packages and release notes |
| Box (planned; connection and acceptance test required) | Preferred searchable external workspace | Project documents, approved working files, references and collaboration; only supported file types/actions |
| Dropbox `Projects/DayWrap` | Existing source archive and transition store | Preserve original ZIPs, legacy workspaces, source material and recovery copies; do not delete or bulk-migrate during transition |
| Notion (optional) | Structured project knowledge base | Architecture notes, decisions, roadmap, test summaries and operating documentation; not binary/package storage |
| Cloudflare Pages | Production website hosting | Static public site from `site/`, production branch `main`, URL https://daywrap.pages.dev |
| ChatGPT Library | Not a storage target | Library capacity is full; do not upload project files here |

## Storage policy

1. GitHub is the canonical source for public DayWrap code. External copies never silently override reviewed Git history.
2. Keep user-supplied source archives unchanged in Dropbox until a byte-preserving replacement has been verified. Do not rename an unverified archive to imply it is the accepted source.
3. Box is the preferred next external workspace because it offers a larger free individual storage allowance and a ChatGPT app. It is not active until the user completes the Box connection and the acceptance checks in `docs/STORAGE-ARCHITECTURE.md` pass.
4. Do not migrate or delete Dropbox content merely because Box is connected. First verify folder discovery, document reading, metadata, upload/write behavior, and binary ZIP download integrity. Keep Dropbox as the rollback source throughout.
5. Notion is optional and should contain structured knowledge, not source archives, extension builds, screenshots at scale, or binary assets.
6. ChatGPT Library is full and must not be used as an overflow target. Connected external providers are separate stores; their capabilities depend on the provider app, permissions and current ChatGPT plan.
7. Never create public/shared links as a storage workaround. Share only when explicitly required and with the narrowest available audience.

## Source and asset handling

- Public application source is committed to GitHub. Dropbox and Box copies are not source-of-truth substitutes.
- Preserve every user-supplied source archive in Dropbox unchanged until verified migration is explicitly approved.
- Dropbox's connected content reader may extract text but is not a raw-byte filesystem mount. Do not use extracted text as a substitute for HTML markup, images, fonts, ZIP contents or other binary assets.
- When an archive must be unpacked, use a real filesystem/CI runner that receives the original bytes. Verify archive integrity, list all entries, extract without transformation, and compare the extracted file inventory against the archive.
- Keep original archives and extracted working copies separate. Record source filename, SHA-256, extraction date, and commit/branch receiving reviewed changes.
- Do not put personal browsing histories, recap exports, real URLs/page titles, credentials, private screenshots or user-specific test data in this public repository or public build artifacts.
- Box content is subject to the same privacy and public-repository restrictions. Do not publish private Box content into GitHub or Cloudflare.

## v11.0 Monk media representation

- The published v11.0 package includes Monk pose artwork and cropped, pre-rendered MP4 clips. The clips are the character animation source; the extension plays bundled media locally rather than generating motion from a live character rig.
- Keep descriptions precise: refer to the Monk as an expressive character presented through cropped video clips and pose artwork. Do not describe the package as a fully articulated or procedurally generated character model.
- The public website hero is a separate showcase: it uses reference Monk artwork with layered halo, ambient particles, and decorative accents. Do not imply that the website hero is the extension's MP4 player.

## Build and test flow

- Pull requests and pushes to `main`, `infra/**` and `repair/**` run `.github/workflows/daywrap-build.yml`.
- The workflow validates Manifest V3, required files, local HTML asset references and JavaScript syntax.
- It packages `extension/` and `site/` into separate ZIP files and uploads a GitHub Actions artifact for 30 days.
- Build artifacts are previews, not releases. No workflow automatically publishes a GitHub Release or deploys Cloudflare Pages.
- Add Chromium/Playwright acceptance tests to the same runner when the extension's full source is present. Required scenarios include install/load, service-worker startup, focus/blur, idle transitions, midnight/timezone boundaries, import/export round trips, privacy masking, and visual checks.
- Only promote a package after static checks, unit tests, Chromium behavior tests, and visual inspection pass.

## External-provider connection and automation boundaries

- The Box app must be connected by the user before its actions can be used. A plugin suggestion is not a connection and does not grant access.
- After connection, test a disposable DayWrap sample set: one text document, one HTML file, one JavaScript file, one screenshot and one ZIP. Confirm that content is actually readable where expected and that a downloaded ZIP's SHA-256 matches the original.
- Verify folder listing/search, metadata, upload/create/update capabilities and permission boundaries. Record unsupported actions rather than assuming filesystem semantics.
- Do not configure unattended Box-to-GitHub synchronization until its API/app permissions and a least-privilege automation credential are deliberately provisioned. Never place access tokens in source, client-side code, logs or public artifacts.
- Dropbox's ChatGPT connector session is not available to GitHub Actions as an OAuth credential. This workflow does not claim automatic Dropbox-to-runner synchronization.
- A later automated archive pipeline may use a narrowly scoped provider app credential stored only as a GitHub Actions secret, or an explicit one-way export into Cloudflare R2. Neither is configured by this change.
- Cloudflare R2 is a future binary archive option, not a native ChatGPT file workspace. Do not create buckets, tokens, public buckets or new infrastructure without a separately reviewed requirement.

## Release and deployment gates

- GitHub Release assets are the preferred durable public download channel for verified extension packages.
- Dropbox remains the unchanged legacy/source archive during the Box evaluation.
- Box becomes the preferred external workspace only after connection and acceptance tests; it does not automatically replace the Dropbox archive.
- Cloudflare Pages remains the only production website host. A normal feature PR does not intentionally change DNS, Cloudflare project bindings or secrets.
- Do not change DNS, Cloudflare project bindings, secrets, or production configuration as part of routine source validation.
- Keep repair PRs separate from workflow/infrastructure PRs. Do not merge a repair candidate that lacks original HTML or binary assets.

## Recovery

- A release can be rebuilt from its Git tag and workflow run.
- The original user-provided archives remain in Dropbox during the transition.
- Keep source archive checksums and release commit references together so a future recovery can identify exact inputs and outputs without relying on ChatGPT Library.
- Never remove the Dropbox originals until a verified replacement copy, checksum match and explicit migration approval exist.


## Shared cross-project workspace standard

DayWrap follows the reusable owner-level [Shared External Project Workspace Standard](SHARED_EXTERNAL_PROJECT_WORKSPACE_STANDARD.md). Box is intended for approved project documentation and QA references after connection and file-integrity acceptance; Notion is intended for project decisions, roadmap and structured knowledge. GitHub remains canonical for public source and verified releases. Preserve Dropbox `Projects/DayWrap` originals unchanged during evaluation. Real browsing history, URLs, page titles, recap exports, user-specific activity and private screenshots must never enter public GitHub or shared workspace content. ChatGPT Library remains excluded because its capacity is full.


## Owner-authorized GitHub Actions policy — 2026-12-28

GitHub Actions are owner-authorized as the default CI provider across registered projects. DayWrap already has an active validation workflow: .github/workflows/daywrap-build.yml. It performs manifest/local-asset/HTML-reference/JavaScript validation, backup import validation, and packages extension/site preview ZIP artifacts. It does not deploy or publish a release.

The existing workflow was updated to pin checkout v4.2.2, setup-node v4.4.0 and upload-artifact v4.6.2 to immutable commit SHAs. Checkout credentials are not persisted. The workflow remains least-privilege (contents: read), bounded by concurrency and timeout, and CI-only.

**PR #47 run:** run 52179606493 completed successfully on merge commit f70bab92f1d604b39d36947c5dcecd7e74689d85 (PR head 15f40a6ff20a1af4f90b0a35e98f87c6cf59de3c merged with base 9776229c170262824297e7663232a4539edbac63). The validator reported 23 passed / 0 failed; backup validation reported 9 passed / 0 failed; extension and site preview ZIP artifacts were uploaded (23,189,151 bytes, 30-day retention). This does not include browser integration tests or Full v11 candidate validation.

Observed exact-main run: run 49865986440, workflow 454189111, commit 9776229c170262824297e7663232a4539edbac63, conclusion success (2026-12-16). This is evidence for that exact older commit only, not the current branch candidate or Box Full v11 source.

Legacy publish workflow .github/workflows/publish-daywrap-v10.yml remains active. It has contents:write and pull-requests:write permissions and can publish a legacy v10 package when manually dispatched or when its own workflow file changes on main. Do not invoke or modify it as part of routine CI; it is not the default CI workflow and any release/deployment use requires separate explicit approval.

GitHub Actions repository setting and workflow activation are separate. The validation workflow is observed as active; the repository setting itself was not independently read. Do not infer Full v11 acceptance from this public-source workflow.

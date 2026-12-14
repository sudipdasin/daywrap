# DayWrap development, build and storage workflow

## Responsibilities

| System | Role | What belongs there |
|---|---|---|
| GitHub sudipdasin/daywrap | Canonical source of truth | Reviewed public source, tests, documentation, workflows, tags and release history |
| GitHub Actions | Ephemeral build workspace | Checkout, dependency setup, validation, packaging and browser-test jobs; no long-lived project files |
| GitHub Actions artifacts | Short-lived test handoff | ZIP packages and test reports, retained for 30 days by the workflow |
| GitHub Releases | Durable public distribution | Only verified, versioned extension/site packages and release notes |
| Dropbox Projects/DayWrap | External project storage and archive | Original source ZIPs, private working material, approved screenshots, long-term copies and handoff bundles |
| Cloudflare Pages | Production website hosting | Static public site from site/, production branch main, URL https://daywrap.pages.dev |

ChatGPT Library is not part of this workflow and must not be used as a storage target. Its capacity is already full.

## Source and asset handling

1. Public application source is committed to GitHub. GitHub is the canonical source; Dropbox copies do not silently override it.
2. Preserve every user-supplied source archive in Dropbox unchanged. Never rename an unverified archive to imply it is the accepted source.
3. Dropbox's connected content reader may extract text but is not a raw-byte filesystem mount. Do not use extracted text as a substitute for HTML markup, images, fonts, ZIP contents or other binary assets.
4. When a source archive must be unpacked, use a real filesystem/CI runner that receives the original bytes. Verify archive integrity, list all entries, extract without transformation, and compare the extracted file inventory against the archive.
5. Keep the original archive and extracted working copy separate. Record source filename, SHA-256, extraction date, and commit/branch that receives reviewed changes.
6. Do not put personal browsing histories, recap exports, real URLs/page titles, credentials, private screenshots or user-specific test data in this public repository or its public build artifacts.

## Build and test flow

- Pull requests and pushes to main, infra/** and repair/** run .github/workflows/daywrap-build.yml.
- The workflow validates Manifest V3, required files, local HTML asset references and JavaScript syntax.
- It packages extension/ and site/ into separate ZIP files and uploads a GitHub Actions artifact for 30 days.
- Build artifacts are previews, not releases. No workflow automatically publishes a GitHub Release or deploys Cloudflare Pages.
- Add Chromium/Playwright acceptance tests to the same runner when the extension's full source is present. Required scenarios include install/load, service-worker startup, focus/blur, idle transitions, midnight/timezone boundaries, import/export round trips, privacy masking, and visual checks.
- Only promote a package after static checks, unit tests, Chromium behavior tests, and visual inspection pass.

## Dropbox boundary and automation

Dropbox remains valuable because ChatGPT Library is full. Keep it as the external archive/staging store rather than pretending it is a mounted development disk.

The current Dropbox connector can browse and preview files and extract some document/source text, but its text extraction is not a byte-preserving ZIP transfer. The GitHub Actions runner cannot reuse ChatGPT's Dropbox OAuth session. Therefore this workflow does not claim automatic Dropbox-to-GitHub synchronization and does not embed Dropbox credentials.

For a future unattended transfer, use a dedicated Dropbox app with a narrowly scoped access token stored only as a GitHub Actions secret, or use an explicit one-way export into Cloudflare R2. Do not reuse ChatGPT connector credentials, put tokens in the repository, or create public shared links as a shortcut. Configure this only when the automated archive-import requirement justifies the additional secret and maintenance burden.

## Release and deployment gates

- GitHub Release assets are the preferred durable public download channel for verified extension packages.
- Dropbox keeps the original source archives and private/long-term project copies.
- Cloudflare Pages remains the only production website host. A normal feature PR does not deploy production; merging a website change to main may trigger the existing Pages integration.
- Do not change DNS, Cloudflare project bindings, secrets, or production configuration as part of routine source validation.
- Keep repair PRs separate from workflow/infrastructure PRs. Do not merge a repair candidate that lacks original HTML or binary assets.

## Recovery

A release can be rebuilt from its Git tag and workflow run. The original user-provided archive remains in Dropbox. Keep source archive checksums and release commit references together so a future recovery can identify the exact input and output without relying on ChatGPT Library.

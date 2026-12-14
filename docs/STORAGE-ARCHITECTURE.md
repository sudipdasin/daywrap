# DayWrap external storage architecture

**Status:** staged policy; Box connection and provider acceptance tests are still pending.

## Why this exists

ChatGPT Library is full. DayWrap therefore needs an external project workspace and durable archive path without relying on Library uploads or pretending that a connected app is a mounted filesystem.

## Recommended layout

| Layer | Provider | Purpose | Current status |
|---|---|---|---|
| Canonical source | GitHub `sudipdasin/daywrap` | Public code, tests, docs, workflow and release history | Active |
| Build workspace | GitHub Actions | Reproducible validation and package generation | Active |
| Durable public packages | GitHub Releases | Verified extension/site downloads only | Use for approved releases |
| Primary searchable project workspace | Box | Documents and approved working files accessible through the Box ChatGPT app | Not connected; acceptance tests required |
| Legacy archive and rollback | Dropbox `Projects/DayWrap` | Existing ZIPs, original inputs, legacy folders and recovery copies | Connected; preserve unchanged |
| Optional project wiki | Notion | Decisions, roadmap, architecture, test notes and project knowledge | Not connected; optional |
| Binary object archive (future) | Cloudflare R2 | Low-cost durable machine-managed object storage | Not configured; not a ChatGPT-native workspace |
| Production hosting | Cloudflare Pages | Public site at `daywrap.pages.dev` | Active |

## Box workspace structure (create only after Box connection)

Use a clean project root with these logical folders:

- `DayWrap/00-Project-Control` — README, storage policy, decision log and status.
- `DayWrap/01-Product-Docs` — requirements, architecture, roadmap and release notes.
- `DayWrap/02-Source-References` — approved source references and checksums; GitHub remains canonical for code.
- `DayWrap/03-Design-and-Visuals` — approved design references and non-sensitive screenshots.
- `DayWrap/04-Test-Reports` — sanitized test reports, acceptance results and QA notes.
- `DayWrap/05-Releases` — release manifests and verified package copies; GitHub Releases remain the public distribution point.
- `DayWrap/06-Archive` — superseded non-sensitive working documents, never the only copy of canonical source.
- `DayWrap/99-Private-Excluded` — do not create or use this as a place to store personal browsing data in a shared or connected workspace. Personal activity data stays local/private and out of this project repository.

Do not create this tree in Box until the user has connected Box. Do not copy Dropbox folders wholesale into it. Populate it selectively after file-level verification.

## Provider acceptance checklist

Run after Box is connected, using disposable test files first:

1. Search for the project root and list its folders.
2. Read a small Markdown/text document and verify the extracted content.
3. Read HTML and JavaScript files; confirm source text is not stripped or rewritten.
4. Retrieve a screenshot and confirm it is an actual image, not just metadata.
5. Download a ZIP and verify archive integrity and SHA-256 against the uploaded original.
6. Upload a disposable text file and verify it appears at the intended destination.
7. Test create/update/rename/move only inside the disposable test area.
8. Confirm permissions and sharing defaults; do not create public links.
9. Record unsupported actions and provider limitations.
10. Only after all required checks pass, consider Box the primary working-file store. Dropbox remains the rollback archive until a separately approved migration is completed.

## Operating rules

- Do not use ChatGPT Library for project storage; its capacity is full.
- Do not assume a Box connection equals full Dropbox-style filesystem or raw-binary access.
- Do not assume Box free-tier capacity or upload limits are permanent; verify current account limits in Box before a large transfer.
- Keep GitHub source public only where content is intentionally public. No browsing histories, personal URLs, personal recap exports, credentials, private screenshots or user-specific activity records.
- Keep Dropbox originals unchanged. A future migration must be copy → verify file count and checksums → document mapping → obtain approval → only then consider retiring redundant copies.
- Do not add provider tokens to repository files, browser code, issues, PR descriptions, build artifacts or logs.
- Notion is optional. Use it only if a dedicated structured wiki adds value; it is not a substitute for Box or Dropbox binary storage.
- Cloudflare R2 can later hold encrypted/private machine-managed archives, but it does not by itself provide a native ChatGPT workspace. Avoid adding it until the Box path is evaluated.

## Decision

**Use GitHub + GitHub Actions + Box (after connection and validation) + Dropbox (unchanged archive) + Cloudflare Pages.** Add Notion only if a searchable project wiki is wanted. Keep Library out of the storage design.

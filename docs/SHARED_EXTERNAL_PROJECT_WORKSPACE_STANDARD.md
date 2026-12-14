# Shared external project workspace standard

**Purpose:** Reusable external workspace for projects because ChatGPT Library capacity is full. Box and Notion are connected and dedicated project folders/pages have been provisioned; file migration remains a separate verified copy operation.

## Provider roles

| Layer | Service | Responsibility |
|---|---|---|
| Canonical source | Project's GitHub repository | Reviewed source code, issues, pull requests, version history and tagged releases |
| Searchable file workspace | Box | Project documents, approved reference files, working files, small/medium assets and searchable content |
| Structured knowledge | Notion | Project home pages, decisions, requirements, roadmaps, task databases, test summaries and links to canonical artifacts |
| Existing archive / staging | Existing project-specific provider, including Dropbox where already in use | Preserve original archives and legacy files; do not bulk-migrate or delete during initial rollout |
| Build and release | GitHub Actions (currently available) and GitHub Releases | Project-scoped validation, tests, builds, QA and verified releases |
| Secondary / paused CI | CircleCI | Do not invoke or depend on CircleCI before 2026-12-17; after that date, verify quota reset and a fresh successful run first |
| Binary/object archive | Existing approved object store (Cloudflare R2 where selected) | Large media, large archives and machine-generated binary backups; private by default |
| ChatGPT Library | Excluded | Do not use as project overflow storage; it is full |

## CI and automation policy — current override (2026-12-15)

This dated status supersedes older notes that GitHub Actions is blocked or unavailable.
- GitHub Actions usage is available again. Prefer it for authorized project-scoped PR validation, tests, builds, packaging and QA.
- Availability is not blanket authorization for fleet-wide workflow enablement or dispatch.
- CircleCI usage is exhausted until 2026-12-17. Do not trigger CircleCI or rely on CircleCI checks during this pause. Preserve its configuration for later review rather than deleting it solely due to a temporary quota pause.
- On/after 2026-12-17, verify that usage has actually reset before relying on CircleCI.
- Do not bypass branch protection. If a required CircleCI check blocks a PR, use a reviewed GitHub Actions equivalent where feasible; otherwise report the blocker accurately.
- Record exact commit SHA, workflow run, job conclusions and artifact evidence. TinyFish remains prohibited.

## Shared workspace layout

After Box authorization, create one isolated top-level folder per project. Do not create a single mixed-content folder shared by every project.

```text
Box/
  Projects/
    <Project>/
      00-Control/
      01-Requirements-and-Architecture/
      02-Working-Documents/
      03-References/
      04-Design-and-Visuals/
      05-QA-and-Test-Reports/
      06-Release-Manifests/
      07-Archive/
```

Use the matching project-specific page in Notion:

- Project home and status
- Architecture and decisions
- Requirements and roadmap
- Task / issue index (GitHub remains authoritative for code issues and PRs)
- QA and release evidence index
- Links to the Box project folder and canonical GitHub repository

Notion is a knowledge index, not a binary file vault. Its free-plan upload cap is small; keep ZIPs, videos, installers, screenshots at scale and other binary assets in Box or the project's approved archive instead.

## Access and isolation

- Reuse the same Box and Notion accounts across projects, but keep each project in its own top-level folder/page hierarchy.
- Grant access only to the owner and explicitly authorized collaborators. Do not make project folders public or create anyone-with-link shares as a convenience.
- Never place tokens, API keys, private keys, passwords, recovery codes, OAuth exports, raw personal data or production secrets in Box, Notion, GitHub or build artifacts. Secrets remain in their designated provider secret stores.
- Keep personal browsing history, private AI conversations, private profile data and confidential customer data out of public repositories and shared project workspaces unless a project has an explicit encrypted/private data-handling design and the user has approved that exact dataset and destination.
- Do not sync a private project's documents into a public repository or public Notion page.
- Keep project-level access boundaries even when the same provider account is used.

## Data integrity and migration

1. GitHub remains canonical for source code. Box/Notion are supporting workspaces, not alternate source-of-truth repositories.
2. Preserve all existing Dropbox archives and other legacy sources unchanged during initial rollout.
3. Use copy → inventory → checksum (for binary files) → verify readability → record mapping. Never use text extraction as a substitute for original HTML, image, video, font, ZIP or other binary bytes.
4. Test one disposable sample of each relevant type before migration: Markdown/text, HTML, JavaScript, screenshot/image, ZIP and representative project media.
5. Record provider, project path, original filename, size, checksum where applicable, migration date and canonical Git commit/release reference.
6. Do not remove an original until a verified replacement and explicit migration approval exist.
7. Do not assume a connected ChatGPT app is a mounted filesystem or supports every upload, download, rename, move, binary or folder operation. Verify actual app capabilities and account limits before relying on them.

## Capacity and content routing

- Box free individual accounts have historically offered about 10 GB storage and a 250 MB per-file upload cap; verify the live account quota before large transfers.
- Keep large generated video, raw media, full repository archives and files exceeding provider limits in the existing project archive or approved private object storage. Do not compress/re-encode or transform source files merely to fit Box.
- Notion free is intended for lightweight documentation and structured knowledge, not bulk storage.
- GitHub Releases hold verified public distribution packages; private artifacts remain private and time-limited CI artifacts are not long-term backups.
- No provider is assumed to auto-sync with another. Automations require a supported API, least-privilege authorization, integrity checks, logs without secrets and a tested recovery path.

## Rollout state

- Box and Notion connections are verified for the owner account.
- Dedicated Box project folders and Notion project pages are provisioned for the six projects.
- Provisioning is not file migration; existing Dropbox sources remain untouched.
- Dropbox: existing connections and original project folders remain untouched.
- ChatGPT Library: excluded because capacity is full.

## Acceptance gate before using as the primary workspace

- Confirm Box and Notion connections in ChatGPT.
- Confirm the correct owner account and project isolation.
- Verify Box folder listing/search, text and source-file reading, metadata, upload/write support, and ZIP binary integrity by checksum.
- Verify Notion can create/update the project home page and structured databases.
- Verify sharing defaults are private and no public links were created.
- Record provider limitations and preserve the legacy archive as rollback.

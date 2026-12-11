# Project workflow and repository safety

This repository is public. Treat every committed byte, filename, issue, release, and build artifact as publicly readable.

## Source of truth and completion

- GitHub repository `sudipdasin/daywrap` is the canonical source of truth for public application source and documentation.
- Commit every coherent, verified change and synchronize the final state with the default branch.
- Use short-lived working branches for substantial changes; merge completed work into the default branch after validation.
- Do not leave completed work stranded in an unmerged branch, local workspace, chat attachment, or personal Library.
- Before finishing a task, verify the default branch contains the intended changes and that no required commits remain only on a working branch.
- Keep the Cloudflare Pages production project aligned with the intended default-branch commit; verify deployment status after website changes.

## Private project workspace and staging

- Use the maintainer-designated private Dropbox project folder as the working and staging location for project files, media, test artifacts, and non-public materials.
- Retrieve and stage project assets directly through Dropbox where supported; do not use ChatGPT Library as a project asset store.
- Do not treat Dropbox staging copies as the canonical source for public source code. Promote reviewed public source changes into GitHub.
- Keep private drafts, unreleased media, test data, credentials, and operational notes in private storage only.

## Public-repository security

Never commit or publish:
- passwords, API keys, access tokens, cookies, private keys, OAuth credentials, recovery codes, or environment files containing secrets;
- personal browsing data, URLs, page titles, user activity, exported recap cards, or private test profiles;
- private Dropbox paths, shared links, file identifiers, or private project contents;
- user-identifying logs, screenshots, crash dumps, or datasets unless explicitly reviewed and sanitized for public release.

Use placeholders and documented setup instructions instead of real credentials. Review staged diffs and filenames for sensitive content before every commit and merge. If a secret is exposed, treat it as compromised: revoke or rotate it, remove it from current tracked content, and follow up on repository history exposure rather than assuming a later deletion is sufficient.

## Validation and release discipline

- Prefer small, reversible changes and preserve repository history; do not force-push.
- Run available static checks and tests, then perform real-browser behavior checks for extension lifecycle, focus, idle, tab events, storage, and date boundaries.
- Do not claim a behavior is verified merely because code was committed.
- Merge only after the change is validated to the extent possible in the available environment. If a required browser/device test cannot be run, state that limitation clearly and keep the change unmerged until it can be checked.
- Keep design exploration separate from implementation until a design direction is selected.

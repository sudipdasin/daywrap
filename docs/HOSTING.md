# Cloudflare Pages deployment

The `daywrap` Pages project is configured on the Cloudflare Pages free plan.

- Canonical public website: `https://daywrap.pages.dev`
- Production branch: `main`
- Git source: `sudipdasin/daywrap`
- Build command: none (static site)
- Output directory: `site`

A push to `main` publishes the static landing page. The extension remains in `extension/` and is not served as a website.

DayWrap uses `daywrap.pages.dev` as its only public website address. Do not add a custom domain or alternate hostname unless the user explicitly changes this instruction.

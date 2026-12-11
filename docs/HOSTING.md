# Cloudflare Pages deployment

The `daywrap` Pages project is configured in the Cloudflare account on the free Pages plan.

- Production branch: `main`
- Git source: `sudipdasin/daywrap`
- Build command: none (static site)
- Output directory: `site`
- Public Pages hostname: `https://daywrap.pages.dev`

A push to `main` should publish the static landing page. The extension remains in `extension/` and is not served as a website.

Custom free subdomain target: `daywrap.is-a.dev`. The is-a.dev maintainers require a human-written registration request and explicitly do not accept AI-generated pull requests. After the user submits and the request is merged, attach the custom hostname to this Pages project and follow Cloudflare's domain validation instructions.

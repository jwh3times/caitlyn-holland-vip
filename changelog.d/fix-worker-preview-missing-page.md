### Fixed

- A pull request's Worker preview no longer fails verification for a missing 404 page it does serve.
  Cloudflare gives the site's own 404 page only to a browser opening a page, so
  `scripts/verify-preview.mjs` now asks the way a browser does.
- `AGENTS.md` and `worker-preview-cleanup.yml` name the Actions policy that lets the cleanup start
  when a pull request closes, which GitHub blocks on public repositories by default.

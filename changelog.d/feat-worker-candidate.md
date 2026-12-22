### Added

- A `Deploy Worker` workflow, started by hand on `main`, builds and tests the static export once,
  then publishes it to Cloudflare Workers Static Assets at a `workers.dev` address only. Cloudflare
  Pages still serves caitlyn.holland.vip (jwh3times/holland-vip#368).
- Each Worker deployment carries a public `build.json` that names its commit, build and workflow
  run. The workflow fails unless the deployment serves that exact build, stays out of search and
  loads no analytics, and the live site does not serve the build (jwh3times/holland-vip#368).
- `npm run preview:worker` serves the finished export in the local Workers runtime, with its headers
  and redirects, at `http://localhost:41901`. Set `PLAYWRIGHT_BASE_URL` to run the browser tests
  against a deployment or a server already running (jwh3times/holland-vip#368).

### Changed

- `public/_redirects` now declares the permanent redirects for addresses such as `/index.html`,
  which Cloudflare Pages already gave on its own. The build also requires a header rule that keeps
  `workers.dev` addresses out of search; it never applies to the site's own domain
  (jwh3times/holland-vip#368).

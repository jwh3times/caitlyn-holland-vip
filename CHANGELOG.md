# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Branches never edit this file: each writes its entries to `changelog.d/`, and
`.github/workflows/version.yml` stamps them into the section for the version its
merge mints.

## [Unreleased]

No unreleased changes.

## [1.19.17] - 2027-01-01

### Security

- `minimatch` moves from 11.0.9 to 11.0.33 and `@isaacs/nonrecursive-glob-match` from 1.1.0 to
  1.1.15, which clears both moderate `npm audit` findings (GHSA-69rp-mmxg-f33g,
  GHSA-3924-r96c-gp9w, GHSA-p9q2-3w37-w9wr, GHSA-49wm-jrhm-7jr8, GHSA-2mvf-44v5-7m6v and
  GHSA-x3pc-7mcg-p4r2). `brace-expansion` moves from 5.1.0 to 5.1.6 with them. All three are
  development-only transitive dependencies, nothing from them ships in the static export, and the
  fix is a lockfile-only change. The high-severity `ws` findings under `wrangler` remain, because
  npm offers no fix for them short of downgrading `wrangler`.

## [1.19.16] - 2027-01-01

### Changed

- chore(deps-dev): bump `oxlint` from `1.99.0` to `1.100.0` in the npm-minor-and-patch group (#406)

## [1.19.15] - 2026-12-28

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#403)

## [1.19.14] - 2026-12-28

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 2 updates (#402)

## [1.19.13] - 2026-12-27

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#400)

## [1.19.12] - 2026-12-27

### Fixed

- When `Deploy Worker` cannot use the CI run it was asked to recover, or that run's export is no
  longer kept, the run says to try again with a CI run that passed on `main`, not with the same one.

## [1.19.11] - 2026-12-27

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#396)

## [1.19.10] - 2026-12-27

### Added

- A `Worker Monitor` workflow checks daily, or by hand, that the Worker on `workers.dev` still serves
  the build published last, and that it works over HTTP and in a browser. It holds no credentials.
- An open issue labelled `publishing-paused` holds every publication to the Worker except a recovery.
  To resume, close it and start `Deploy Worker` with the purpose `redeploy`: closing it publishes
  nothing by itself.
- When `Deploy Worker` or `Worker Monitor` fails, the run says which operation failed, what the Worker
  serves now, and what to do next.
- CI can be started by hand on `main`, to build an export when the last one is no longer kept.

### Changed

- `Deploy Worker` publishes the export CI built on `main`, unchanged, by itself once CI passes there.
  It tests the export first without credentials, asks again right before the upload whether publishing
  is paused or a newer build has passed, and skips output the Worker already serves. By hand it
  either publishes the newest passed build again or, while publishing is paused, recovers an earlier
  one. The live site stays on Cloudflare Pages.
- The check after a publication also fails when the Worker is not at the address the `WORKER_URL`
  variable names. Once the live domain is routed to the Worker, it must serve that exact build too.
- CI keeps the exports it builds on `main` for 90 days instead of seven, and `build.json` includes a
  fingerprint that is the same for two builds that show the same site, hosted the same way.

## [1.19.9] - 2026-12-27

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#393)

## [1.19.8] - 2026-12-27

### Fixed

- A pull request's Worker preview no longer fails verification for a missing 404 page it does serve.
  Cloudflare gives the site's own 404 page only to a browser opening a page, so
  `scripts/verify-preview.mjs` now asks the way a browser does.
- `AGENTS.md` and `worker-preview-cleanup.yml` name the Actions policy that lets the cleanup start
  when a pull request closes, which GitHub blocks on public repositories by default.

## [1.19.7] - 2026-12-27

### Added

- A `Worker Preview` workflow publishes the export CI built for a pull request to Cloudflare Workers,
  at a `workers.dev` address of its own, and keeps one comment on the pull request with the links,
  the tested commit and the result. It fails unless both addresses serve that exact build with
  `noindex`, no analytics and no bindings. A fork's or Dependabot's pull request gets a preview only
  when a maintainer starts the workflow with the commit they reviewed. The live site is not touched.
- A `Worker Preview Cleanup` workflow removes a pull request's preview when it closes and, daily, any
  preview left without an open pull request.

### Changed

- CI's `static-site` artifact includes `build.json`, which names the commit, build and workflow run
  it came from.

### Security

- Nothing from a pull request runs with the preview credentials: the workflows use only `main`'s code
  and check that the export holds nothing but static files. The previews have a Worker of their own,
  and each run stops if its credentials can reach the production Worker or Cloudflare Pages.

## [1.19.6] - 2026-12-25

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 2 updates (#391)

## [1.19.5] - 2026-12-23

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#390)

## [1.19.4] - 2026-12-23

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#389)

## [1.19.3] - 2026-12-22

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

## [1.19.2] - 2026-12-22

### Security

- The content security policy now blocks all form submissions (`form-action 'none'`), since the
  site has no forms (jwh3times/holland-vip#364).
- The build and the live-site check now fail when the policy contains a directive the site does
  not declare, such as `worker-src`, or when `X-DNS-Prefetch-Control` is missing or not `on`
  (jwh3times/holland-vip#364).

## [1.19.1] - 2026-12-22

### Changed

- chore: bump `actions/create-github-app-token` from `3.4.0` to `3.5.0` in the actions-minor-and-patch group (#384)

## [1.19.0] - 2026-12-21

### Added

- Choose one of five topics in “Get In Touch” to fill in your email subject. “Just saying hi”
  is the default. Email and LinkedIn remain available with JavaScript turned off (#374).
- The footer now signs off with “xo, Caitlyn.” Use “Back to top” to return both keyboard focus
  and the view to the top of the page (#374).

## [1.18.0] - 2026-12-21

### Added

- Read about Caitlyn’s interests outside work in “The rest of my story.” Choose “Tell me something
  fun” to cycle through four facts. Screen readers announce each change, and all four facts appear
  together in print and with JavaScript disabled (#373).

## [1.17.0] - 2026-12-21

### Added

- Jump to Leadership from the desktop or mobile menu. In “Where I raise my hand,” filter Caitlyn’s
  nine entries by Communities, Programs or Meredith College. Each filter shows its count. Print
  and JavaScript-disabled views show all nine entries (#372).

## [1.16.0] - 2026-12-21

### Added

- Explore Caitlyn’s four SAS roles on a timeline, newest first. Select a start year with the mouse
  or arrow keys, or choose “Show all roles” to read the full history. All four roles appear in
  print and with JavaScript disabled (#371).

### Changed

- The Toolbox groups all 17 skills into leadership and technical chips, keeping keywords such as
  Python and Playwright visible (#371).

## [1.15.1] - 2026-12-21

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#377)

## [1.15.0] - 2026-12-21

### Added

- Choose one of five “How I lead” topics to read how Caitlyn puts it into practice. Flip each
  CliftonStrengths card to see what that strength means to her (#370).
- Read all ten explanations together in print or with JavaScript disabled. Keyboard users can
  operate both controls, and the cards flip without animation when reduced motion is on (#370).

## [1.14.0] - 2026-12-21

### Added

- Explore seven words Caitlyn uses to describe herself by clicking or using the keyboard. The
  words pause while the button has focus and advance only on request with reduced motion (#369).

### Changed

- Give the homepage and navigation the Amethyst & Gold look, with an arched monogram and a
  summary of Caitlyn’s time at SAS, years leading teams and leadership roles (#369).

### Fixed

- Show the full homepage and all seven words when JavaScript is off, so visitors can read the
  site without getting stuck on the loading screen (#369).

## [1.13.19] - 2026-12-21

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 5 updates (#375)

## [1.13.18] - 2026-12-21

### Changed

- Refresh the light and dark themes with Amethyst & Gold colors, self-hosted Playball, Poppins
  and Jost fonts, and a larger gold theme toggle that’s easier to tap (#368).

## [1.13.17] - 2026-12-21

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#366)

## [1.13.16] - 2026-12-18

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 3 updates (#365)

## [1.13.15] - 2026-12-18

### Changed

- chore(deps-dev): bump `prettier` from `3.10.2` to `3.10.3` in the npm-minor-and-patch group (#364)

## [1.13.14] - 2026-12-17

### Changed

- chore(deps-dev): bump `vite` from `8.3.5` to `8.4.4` (#363)

## [1.13.13] - 2026-12-16

### Changed

- chore(deps-dev): bump `jsdom` from `31.2.0` to `31.3.0` in the npm-minor-and-patch group (#362)

## [1.13.12] - 2026-12-15

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#361)

## [1.13.11] - 2026-12-15

### Changed

- chore(deps): bump `lucide-react` from `1.90.0` to `1.91.0` in the npm-minor-and-patch group (#360)

## [1.13.10] - 2026-12-15

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#359)

## [1.13.9] - 2026-12-14

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 5 updates (#358)

## [1.13.8] - 2026-12-13

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#356)

## [1.13.7] - 2026-12-13

### Security

- CI: the `Version` workflow's release job declares `environment: release`, and the release GitHub
  App's private key is an environment secret of `release` instead of a repository secret, which a
  workflow on any branch could read. The environment's deployment-branch policy admits only `main`.
  The workflow header and `docs/agents/merging.md` say where the key lives.

## [1.13.6] - 2026-12-12

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#354)

## [1.13.5] - 2026-12-12

### Changed

- The agent guidance for proving Playwright tests names port 3200, so `test-prover` itself refuses
  a run while the port is busy and names it. The proving command no longer checks the port by hand.

## [1.13.4] - 2026-12-11

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#353)

## [1.13.3] - 2026-12-11

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#352)

## [1.13.2] - 2026-12-11

### Changed

- `next dev`, including the dev server local Playwright runs start, no longer writes Next.js's
  upgrade-reminder block into `AGENTS.md`: `next.config.ts` sets `experimental.agentUpgrade: false`
  beside the existing `agentRules: false`, so local runs leave the working tree clean. This also
  turns off the Next.js CLI's upgrade reminders; Dependabot remains how Next.js upgrades arrive.
  ADR-0014 records the decision, and a unit test fails if the flag is dropped or the block is
  committed.

## [1.13.1] - 2026-12-11

### Changed

- The agent guidance records what the site's copy leaves out of Caitlyn's résumé: employer-internal
  figures, SAS-internal shorthand, and her phone number, work email and city.

## [1.13.0] - 2026-12-11

### Added

- The About section lists Caitlyn's leadership and accomplishments record (programs, community
  roles and board seats, most recent first) and her top five CliftonStrengths in rank order.
- The Hero shows a one-line tagline of its own, so the page no longer repeats the About biography.

### Changed

- The site's copy matches Caitlyn's current résumé: a new biography and meta description for her
  Engineering Enablement role, the corrected degree, and refreshed search keywords.
- The Experience section shows four roles, each with its division, corrected dates and highlights,
  under "13+ years".
- The Skills section groups Leadership and Technical skills, and drops skills the résumé no longer
  claims.

### Removed

- The Certifications column in About, folded into the leadership and accomplishments record.

### Fixed

- Before hydration, keyboard users could tab to the theme toggle's hidden placeholder button; it is
  now out of the tab order.

## [1.12.136] - 2026-12-11

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 4 updates (#346)

## [1.12.135] - 2026-12-11

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#345)

## [1.12.134] - 2026-12-08

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#344)

## [1.12.133] - 2026-12-08

### Changed

- chore(deps): bump `lucide-react` from `1.87.0` to `1.88.0` in the npm-minor-and-patch group (#343)

## [1.12.132] - 2026-12-08

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#342)

## [1.12.131] - 2026-12-07

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#339)

## [1.12.130] - 2026-12-07

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 8 updates (#341)

## [1.12.129] - 2026-12-07

### Changed

- chore: bump `actions/setup-node` from `7.1.0` to `7.2.0` in the actions-minor-and-patch group (#340)

## [1.12.128] - 2026-12-04

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 3 updates (#338)

## [1.12.127] - 2026-12-03

### Changed

- Local runs use this project's own ports, so it can run beside other local projects without a
  port collision. `npm run dev` and Playwright's server now listen on 3200 instead of the Next.js
  default 3000, and `npm run preview` serves the static export on 41900. The e2e proof command in
  `docs/agents/test-proof.md` serves on 3200 and refuses a busy port 3200. `AGENTS.md` lists the
  ports under a new Local ports section. No site behavior changes.

## [1.12.126] - 2026-12-02

### Changed

- chore(deps): bump `lucide-react` from `1.83.0` to `1.84.0` in the npm-minor-and-patch group (#336)

## [1.12.125] - 2026-12-01

### Changed

- chore(deps): bump `lucide-react` from `1.82.0` to `1.83.0` in the npm-minor-and-patch group (#335)

## [1.12.124] - 2026-11-30

### Changed

- chore(deps-dev): bump `cross-spawn` from `7.0.6` to `7.1.2` (#334)

## [1.12.123] - 2026-11-30

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 6 updates (#333)

## [1.12.122] - 2026-11-30

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#332)

## [1.12.121] - 2026-11-28

### Changed

- The Oxlint research doc's recheck log has a 2026-11-28 entry. Oxlint 1.95.0 still has no native
  `nextjs/no-location-assign-relative-destination` rule. The upstream pull request that adds it
  has never had its CI run, because Oxc requires a maintainer to approve CI on a fork pull
  request. The decision to keep `@next/eslint-plugin-next` is unchanged (#119).

## [1.12.120] - 2026-11-28

### Changed

- `docs/agents/test-proof.md` now gives one command that proves a Playwright test in a scratch
  worktree. It used to say that couldn't be done. Each run refuses a busy port 3000, builds the
  static export with webpack, serves it, runs the test against that build and stops the server.
  Tests that depend on styling are still proven from the checkout, because the webpack build
  doesn't compile Tailwind (#327).

## [1.12.119] - 2026-11-28

### Added

- `favicon.ico` (16 and 32 px), for browsers and crawlers that request it by default.
- 192 and 512 px app icons and a padded maskable icon in the web manifest, for installed copies of
  the site. The iOS home-screen icon is now opaque and full-bleed.

### Changed

- The favicon is a new "code sparkle" mark, a sparkle between code brackets on the site's purple
  gradient. It replaces the placeholder blue "C". The mark is drawn as shapes rather than text, so
  it looks the same on every platform.

## [1.12.118] - 2026-11-28

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#322)

## [1.12.117] - 2026-11-28

### Changed

- Every remaining description of the **AI Config Parity** CI job now says which of its steps it
  means:
  - `AGENTS.md`'s generated-file paragraph calls `sync:agents:check` and `check-skills.mjs` two of
    the job's steps and links to the full list under CI/CD.
  - The Next.js agent-rules note no longer claims the job never reads the rest of `AGENTS.md`. Its
    docs check reads the file's links, anchors and headings, so the managed block could fail the job
    only by adding a broken link.
  - The generated-config check in `docs/agents/workspace.md` is labelled as part of the job, not the
    whole job.
  - The workflow's `node --test` step is renamed from "Test the sync script and the neutrality lint"
    to "Test the canonical scripts". The job name and required check are unchanged (#324).

## [1.12.116] - 2026-11-28

### Changed

- The `AGENTS.md` description of the **AI Config Parity** CI job now names all five of its steps in
  order: the canonical scripts' `node --test` suites, the neutrality lint, the docs check, the
  generated-mirror check and the skills-lock check. It points to the Shared skills list instead of
  naming two of the nine test files, so a new suite can no longer make it stale. It also corrects
  what the steps check: the mirror check also covers the marked `shared:` blocks, the guard hooks
  and `docs/agents/guard.md`. And it drops the false claim that `Format Check` catches an
  unformatted `.agents/` source, since installed skills are excluded from formatting. The `scripts/`
  fast check in the open-pr settings now runs `guard.test.mjs` too, matching the workflow exactly.
  No site behavior changes (#285).

## [1.12.115] - 2026-11-28

### Security

- `minimatch` moves from 10.2.5 to 11.0.9 (GHSA-g3hv-75wg-m249, a denial of service through
  glob-part amplification), so `npm audit` reports no vulnerabilities. It was reachable only through
  development tooling, and nothing from it ships in the static export. The fix is a lockfile-only
  refresh of the transitive ESLint tree that the `@next/eslint-plugin-next` lint bridge pulls in:
  `eslint` moves from 10.8.0 to 10.16.0 and `@eslint/config-array` from 0.23.5 to 0.23.7, both of
  which now depend on a patched `minimatch`, along with their own in-range dependencies.
  `package.json` is unchanged and gains no override. `serve-handler` keeps its own `minimatch`
  3.1.5, which the advisory no longer covers (#250).

## [1.12.114] - 2026-11-28

### Removed

- The `compression` override in `package.json` is gone. `serve` 14.2.8 depends on the patched
  `compression` 1.8.2 itself, so the override added in 1.12.39 for GHSA-vc2v-76pw-4v95 no longer
  changed anything. `compression` still resolves to 1.8.2, the lockfile is unchanged, and
  `npm run preview` serves the export as before. `AGENTS.md` and the Dependabot settings no longer
  describe the override (#230).

## [1.12.113] - 2026-11-28

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#318)

## [1.12.112] - 2026-11-27

### Changed

- chore(deps): bump the `npm-minor-and-patch` group across 1 directory with 2 updates (#319)

## [1.12.111] - 2026-11-26

### Changed

- The Tailwind pairing check in `tests/unit/tailwind-config.test.ts` now reads `package-lock.json`
  instead of comparing `package.json` ranges: `tailwindcss` and `@tailwindcss/webpack` must both be
  installed at the top level at one version, with no second, nested `tailwindcss`. A Dependabot
  bump that raises only the loader's range now passes **Coverage** with no alignment commit, while a
  Tailwind major arriving as two PRs still fails each one alone. The merging guide and the
  Dependabot settings drop the manual range-alignment step. No site behavior changes (#266).

## [1.12.110] - 2026-11-25

### Changed

- ADR-0007 (`docs/adr/0007-node-runtime-pin-tracks-types-node.md`) records, in a dated update, that
  Node 26 entered LTS at v26.13.0 on 2026-10-28, so its "Current release" consequence no longer
  applies, and that every Node 26 release bundles npm 11: tightening the `devEngines` npm range to
  `12.x` now waits on `.nvmrc` moving to a Node major that bundles npm 12 (#215). The decision and
  its original text are unchanged, and no site behavior changes (#263).

## [1.12.109] - 2026-11-25

### Fixed

- The human follow-up settings (`docs/agents/human-follow-up.md`) now say where the dated wiki
  capture taken after a wiki push is described: "Capture a wiki backup" in the private companion's
  `private/RECOVERY.md`. They used to point at "the recovery procedure", which sent readers to the
  public `docs/agents/private-workspace.md`, which has no capture step. No site behavior changes
  (#280).

## [1.12.108] - 2026-11-25

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#313)

## [1.12.107] - 2026-11-25

### Fixed

- `Post-deploy Smoke`'s `Live-site CSP Browser` job no longer fails a healthy deployment when the
  live site drops one connection. The hosted CSP benchmark (`npm run benchmark:csp -- --url=…`)
  now retries a request whose connection fails before any response arrives (such as an
  `ECONNRESET`), up to three attempts with a short backoff, and logs each retry. Any HTTP response
  is still checked on the first attempt, so a wrong status, header or page still fails the run
  (#303).

## [1.12.106] - 2026-11-25

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#311)

## [1.12.105] - 2026-11-24

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#310)

## [1.12.104] - 2026-11-24

### Changed

- The merging guide (`docs/agents/merging.md`) records the `Cloudflare Pages` check that stays
  "Building" on GitHub after its deployment finished: how to recognise it, how to confirm the
  deployment read-only before asking whether to merge, and that a stale check on a `main` commit
  fails `Live-site Smoke`'s deployment wait.

## [1.12.103] - 2026-11-24

### Changed

- chore(deps): bump the `npm-minor-and-patch` group with 5 updates (#299)

## [1.12.102] - 2026-11-24

### Changed

- chore(deps-dev): bump `@testing-library/jest-dom` from `7.0.1` to `8.0.0` in the testing-library group (#298)

## [1.12.101] - 2026-11-24

### Changed

- chore: bump the `actions-minor-and-patch` group across 1 directory with 2 updates (#297)

## [1.12.100] - 2026-11-24

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#308)

## [1.12.99] - 2026-11-23

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#307)

## [1.12.98] - 2026-11-23

### Changed

- docs: add the test-proof settings and the Due board field (#306)

## [1.12.97] - 2026-11-23

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#305)

## [1.12.96] - 2026-11-23

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#304)

## [1.12.95] - 2026-11-23

### Added

- `docs/agents/guard.md` lists the commands and paths the shared `scripts/guard.mjs` guard stops in
  this repository on top of its shared rules: `npx skills update`, force-staging or submoduling the
  private companion, force-staging an ignored env file, printing the 1Password service-account
  token, and protected local paths (`private/`, env files, local Claude settings,
  `node_modules/`). The Doc map names it. No site behavior changes.

## [1.12.94] - 2026-11-23

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#301)

## [1.12.93] - 2026-11-23

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#300)

## [1.12.92] - 2026-11-22

### Changed

- Take the latest shared skills and scripts from `jwh3times/skills` (#296)

## [1.12.91] - 2026-11-22

### Changed

- `THIRD_PARTY_NOTICES.md` no longer lists the `jwh3times/skills` skills by hand. The list had gone
  stale, missing `land` and `dependabot`, so it now points to the `shared-skills` block in
  `AGENTS.md`. The attribution and license notices are unchanged. No site behavior changes.

## [1.12.90] - 2026-11-22

### Changed

- `AGENTS.md`, `CLAUDE.md` and the Doc map in `docs/agents/docs.md` no longer list the
  `jwh3times/skills` skills by hand. Those lists had gone stale, missing `land` and `dependabot`, so
  each now points to the `shared-skills` block in `AGENTS.md`, which the install keeps current. No
  site behavior changes.

## [1.12.89] - 2026-11-22

### Added

- `docs/agents/dependabot.md` holds what the shared `dependabot` skill reads to review this
  repository's Dependabot PRs: the Node 26 and npm 11 or 12 install CI runs, where the dependencies
  are used, the facts a review must not get wrong (static export, the `@types/node` and `.nvmrc`
  pairing of ADR-0007, the Tailwind and Vitest packages that move together), and the gates and
  known fixes for each kind of bump, among them the Tailwind range alignment that unblocked #265
  and #269. The Doc map lists it. No site behavior changes.

## [1.12.88] - 2026-11-22

### Changed

- Take the latest shared skills and scripts from jwh3times/skills (#292)

## [1.12.87] - 2026-11-21

### Changed

- Take the latest shared skills and scripts from jwh3times/skills (#291)

## [1.12.86] - 2026-11-21

### Changed

- Take the latest shared skills and scripts from jwh3times/skills (#290)

## [1.12.85] - 2026-11-21

### Changed

- Take the latest shared skills and scripts from jwh3times/skills (#289)

## [1.12.84] - 2026-11-21

### Changed

- Take the latest shared skills and scripts from jwh3times/skills (#288)

## [1.12.83] - 2026-11-20

### Changed

- chore(deps): bump the npm-minor-and-patch group across 1 directory with 3 updates (#287)

## [1.12.82] - 2026-11-19

### Changed

- chore: take the latest shared skills (#286)

## [1.12.81] - 2026-11-19

### Changed

- The changelog scheme moves from `per-merge` to `stamp-on-tag` (ADR-0013, superseding ADR-0003). A
  branch no longer predicts the version its merge will mint: `/ship` writes its entries to its own
  `changelog.d/<branch-slug>.md` fragment and never edits `CHANGELOG.md`. After each merge to
  `main`, `version.yml` runs the new `scripts/stamp-changelog.mjs`, which turns every untagged
  merge's fragments (or, with none, its PR title) into a dated section, pushes one
  `chore(release): v<x.y.z> [skip ci]` commit through the release GitHub App the `No Push to Main`
  ruleset lets bypass it, tags each merge commit, and creates its GitHub Release from that section.
  Open PRs now merge in any order without renumbering, and Dependabot merges get a section without
  a backfill.
- The `Changelog Version` check keeps its required name but now verifies the branch's fragments
  and fails when a branch edits a released section, a `## [Unreleased]` entry or a fragment
  already on `main`. Dependabot PRs pass it without the old author exemption.
- The shared `ship`, `docs-updater` and `end-session` skills are reinstalled from
  `jwh3times/skills` with `stamp-on-tag` support, and `skills-lock.json` now records the source
  commit of all six shared skills.

## [1.12.80] - 2026-11-18

### Changed

- Bumped `lucide-react` from 1.72.0 to 1.73.0, `@playwright/test` from 1.65.0 to 1.65.1, and
  `serve` from 14.2.7 to 14.2.8 in the npm-minor-and-patch group (dependabot, PR #278).

## [1.12.79] - 2026-11-18

### Changed

- The project's Claude Code permission allowlist in `.claude/settings.json` gains 15 read-only rules
  drawn from recent sessions: project-board and label reads (`gh project item-list`, `field-list`,
  `view`; `gh label list`), `cygpath`, `npm view` and `npm ls`, three exact `git fetch -q` forms,
  and the Context7 and Cloudflare documentation lookup tools. Nothing that writes, or that could run
  arbitrary code, was added. The dead `Bash(bash scripts/next-version.sh)` rule, which named a script
  that no longer exists, is removed.

## [1.12.78] - 2026-11-18

### Changed

- Merge procedure is now written down for every agent in the new `docs/agents/merging.md`: when a
  merge is authorized, how to delete a merged branch and confirm it is gone, how to tell a spent
  branch, and the Dependabot group-PR traps (a partner range left behind, a rebasing PR replaced by
  a new number). `AGENTS.md` and the docs map point to it.
- `docs/agents/triage-labels.md` records how an issue waiting on an upstream release is labelled and
  re-triaged, and `docs/agents/human-follow-up.md` adds the dated wiki capture after each wiki push.

## [1.12.77] - 2026-11-16

### Changed

- Bumped `lucide-react` from 1.71.0 to 1.72.0, `@testing-library/user-event` from 14.6.9 to
  14.6.10, `jsdom` from 31.0.0 to 31.0.1, and `prettier` from 3.9.10 to 3.10.1 in the
  npm-minor-and-patch group (dependabot, PR #277).

## [1.12.76] - 2026-11-13

### Changed

- Bumped `lucide-react` from 1.70.0 to 1.71.0, `next` and `@next/eslint-plugin-next` from 16.4.5
  to 16.4.6, `@testing-library/user-event` from 14.6.8 to 14.6.9, and `oxlint` from 1.92.0 to
  1.93.0 in the npm-minor-and-patch group (dependabot, PR #276).

## [1.12.75] - 2026-11-12

### Changed

- `/what-next` puts an active handoff first: when `handoff_map.json` names one for this repository,
  the report leads with it and recommends `/lets-go`, and one whose document has not reached this
  machine is shown as pending. It still changes nothing, and a machine without the handoffs config
  skips the check.

## [1.12.74] - 2026-11-12

### Added

- `/what-next`, a shared skill from `jwh3times/skills`, reports what to work on next. It reads the
  open issues, open PRs and the board, and ranks the work by the board's manual order, per the new
  `Priority order` setting in `docs/agents/issue-tracker.md`. It names one item and the command
  that takes it, and changes nothing on GitHub. The development flow's routing points at it when
  nothing is chosen yet.

## [1.12.73] - 2026-11-12

### Changed

- Bumped `@vitejs/plugin-react` from 6.2.1 to 6.3.0 (dependabot, PR #273).

## [1.12.72] - 2026-11-10

### Changed

- The installed-skills check (`scripts/check-skills.mjs`) reads the version 2 `skills-lock.json`
  that `skills` CLI 1.8.0 writes, whose hashes no longer depend on line endings, so the shared
  skills install with the current CLI instead of a pinned 1.7.4 (#271). The lock is now version 2;
  no skill's content changed.

## [1.12.71] - 2026-11-10

### Changed

- Bumped `serve` from 14.2.6 to 14.2.7 (dependabot, PR #270).

## [1.12.70] - 2026-11-09

### Changed

- Bumped `lucide-react` from 1.67.0 to 1.70.0, `next` and `@next/eslint-plugin-next` from 16.4.4
  to 16.4.5, `@playwright/test` from 1.64.1 to 1.65.0, `tailwindcss` and `@tailwindcss/webpack`
  from 4.3.4 to 4.3.5, and `oxlint` from 1.90.0 to 1.92.0 in the npm-minor-and-patch group, with the
  `tailwindcss` range aligned by hand (PR #269).

## [1.12.69] - 2026-11-09

### Changed

- Bumped `jsdom` from 30.1.3 to 31.0.0 (dependabot, PR #268).

## [1.12.68] - 2026-11-06

### Changed

- Bumped `lucide-react` from 1.66.0 to 1.67.0, `next` and `@next/eslint-plugin-next` from 16.4.3
  to 16.4.4, `tailwindcss` and `@tailwindcss/webpack` from 4.3.3 to 4.3.4, and `vitest` and
  `@vitest/coverage-v8` to 5.1.0 in the npm-minor-and-patch group, with the `tailwindcss` and
  `vitest` ranges aligned by hand (PR #265).

## [1.12.67] - 2026-11-05

### Changed

- Bumped `@vitejs/plugin-react` from 6.1.2 to 6.2.1 (dependabot, PR #264).

## [1.12.66] - 2026-11-03

### Changed

- Bumped `lucide-react` from 1.65.0 to 1.66.0 (dependabot, PR #262).

## [1.12.65] - 2026-11-02

### Changed

- `end-session` now closes every session with the same report: what it did, the docs it searched and
  updated, open PRs and security alert counts, and the human steps owed before the next session.

## [1.12.64] - 2026-11-02

### Changed

- Bumped `lucide-react` from 1.62.0 to 1.65.0 and `@types/node` from 26.6.5 to 26.6.6 in the
  npm-minor-and-patch group (PR #260).

## [1.12.63] - 2026-11-01

### Added

- `THIRD_PARTY_NOTICES.md` carries the MIT license notice of the installed `mattpocock/skills`
  skills, which install without it.

## [1.12.62] - 2026-11-01

### Changed

- The forked agent skills give way to one `mattpocock/skills` snapshot pinned by commit, the same in
  every repository that shares `jwh3times/skills`, adding `/implement`, `/code-review`, `/triage`,
  `/wayfinder` and the rest, and this repository takes the shared development flow (ADR-0012).
  `scripts/check-skills.mjs` fails CI when an installed skill differs from `skills-lock.json`, and
  the rules the fork carried moved to `AGENTS.md` and `docs/agents/`.

## [1.12.61] - 2026-10-31

### Changed

- The shared-skills text in `AGENTS.md` now comes from `jwh3times/skills`: `scripts/sync-agents.mjs`
  writes it between marked lines, and its check fails when it drifts. The shared skills are
  refreshed to match.

## [1.12.60] - 2026-10-31

### Changed

- The version, changelog, docs and sync scripts are now the canonical ones from `jwh3times/skills`,
  and the shared skills are refreshed to match. **Changelog Version** also requires a section for
  every released build, so a Dependabot merge must be backfilled by the next human PR. CI now runs
  `node scripts/check-docs.mjs`: local links and anchors must resolve, and the doc map must list
  every document.

## [1.12.59] - 2026-10-31

### Changed

- The Oxlint native-rule research now records the 2026-10-31 recheck: the rule is still absent from
  `oxlint@1.90.0`, and its earlier claim that no pull request proposed the rule was wrong, since
  oxc-project/oxc#26301 was already open. The no-go decision stands until the rule ships in a
  release.

## [1.12.58] - 2026-10-31

### Changed

- `AGENTS.md` now describes Node 26 as an LTS line, which it has been since v26.13.0, instead of a
  pre-LTS Current release. The pin itself is unchanged.

## [1.12.57] - 2026-10-30

### Changed

- Bumped `lucide-react` from 1.61.0 to 1.62.0 and `oxlint` from 1.89.0 to 1.90.0 in the
  npm-minor-and-patch group (PR #246).

## [1.12.56] - 2026-10-30

### Changed

- The agent settings now map `LICENSE`, mark it and `CODE_OF_CONDUCT.md` `owner-only`, and mark the
  dated research `amend-only`, as the other repositories do; a stale `.claude/agents/` path is gone.
  `/end-session` deletes the build output it lists instead of leaving it by default, and handles
  worktrees and scratch files through its own rules.

## [1.12.55] - 2026-10-30

### Changed

- The shared agent skills are refreshed from `jwh3times/skills`, which now give most settings a
  default, so the ones that matched leave `docs/agents/`. `/end-session` runs the generated-config
  check every time, not only when agent sources changed, and ends by proving both repositories
  clean and pushed. `/ship` bumps with `--allow-same-version`, so a re-run lands on the same
  version; `/handoff` names `npm run bootstrap:private` for a machine without `private/`, and
  `/lets-go` offers it.

## [1.12.54] - 2026-10-30

### Changed

- The shared agent skills are refreshed from `jwh3times/skills`. Agents commit in `private/` only
  after asking, by one procedure every repository shares, which also confirms the companion is
  private before pushing; the `ship` value of `Companion commit policy`, which left companion work
  to no skill, is gone. `/ship` reports an open PR that claims the same version again, and
  `/lets-go` installs from a changed lockfile.

## [1.12.53] - 2026-10-28

### Changed

- The shared agent skills are refreshed from `jwh3times/skills`: code spans that broke across a
  line in the skills and their settings now stay on one line. No behavior changes.

## [1.12.52] - 2026-10-28

### Changed

- The shared agent skills are refreshed from `jwh3times/skills`, whose settings now carry
  defaults: a repository writes a setting only to override one. `/ship`'s release commit becomes
  `docs: update docs and changelog for v<version>` (it was `chore: prepare release v<version>`),
  and `docs/agents/releases.md` drops that setting and the `Unreleased` placeholder, which match
  the defaults. New human follow-up wiki pages are named `<Topic>-<YYYY-MM-DD>`.
- `/ship`'s fast checks run `npm run coverage` (the unit suite under the 80% **Coverage** gate)
  whenever a path it covers changes, not only when a manifest, `scripts/` or `vitest.config.ts`
  does, so a source change that would fail **Coverage** is caught before the push.

## [1.12.51] - 2026-10-27

### Changed

- The shared agent skills are refreshed from `jwh3times/skills`: `/end-session` records work it
  discovers as an issue on the board, per the new `New work` setting in
  `docs/agents/issue-tracker.md`, and `npm run lint:agents`' script also lints another checkout
  when given its root, and names the root it linted.

## [1.12.50] - 2026-10-27

### Changed

- The `ship`, `end-session`, `handoff` and `lets-go` agent skills now install from the shared
  `jwh3times/skills` repository instead of being maintained here, and the `docs-updater` agent
  becomes a skill installed the same way (ADR-0011; ADR-0006 still covers the forked
  `mattpocock/skills` set). What the skills need to know about this repository lives in settings
  files under `docs/agents/`, which each skill proposes on its first run. `/handoff` and `/lets-go`
  read how the Handoffs folder reaches each machine from that machine's
  `~/.config/handoffs/config`, and `scripts/handoff-map.mjs` is gone.
- The AI Config Parity CI job now also runs `npm run lint:agents`, which rejects agent and skill
  sources that would read wrongly from their mirrored copies.

## [1.12.49] - 2026-10-27

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.4.2 to 16.4.3 in the npm-minor-and-patch
  group (dependabot, PR #241).

## [1.12.48] - 2026-10-26

### Added

- A binding development flow for AI coding agents in `docs/agents/dev-flow.md`, summarized in
  `AGENTS.md`. Every code change now starts from a ready issue — an open `ready-for-agent` spec or
  ticket, or a `bug` issue worked through `/diagnosing-bugs` — and an agent with none stops before
  its first edit and routes the user to the skill that produces one. The human starts every phase;
  at a phase boundary the agent names the next command and waits. Dependency bumps, docs- and
  agent-config-only changes, release preparation, and an explicit user waiver are exempt, and the
  doc lists which paths count as code.

### Changed

- Branches are named `<type>/<issue#>-<slug>`, and a PR body's first line links its issue with
  `Closes #N` or `Part of #N`. The `ship` skill now suggests that branch name and writes that line,
  `end-session` uses it in place of `Fixes #N`, the pull request template opens with it, and
  `CONTRIBUTING.md` describes both for human contributors.

## [1.12.47] - 2026-10-26

### Changed

- Bumped `lucide-react` from 1.60.0 to 1.61.0 in the npm-minor-and-patch group (dependabot, PR
  #239).

## [1.12.46] - 2026-10-25

### Security

- Bumped the transitive development dependency `fast-uri` from 3.1.8 to 3.1.9, a lockfile-only
  change that resolves GHSA-w74x-v6f9-j3xg, GHSA-wjr9-j795-jxcr, GHSA-xhq7-xmqj-769h, and
  GHSA-333x-w4r6-6crp (dependabot, PR #238).

## [1.12.45] - 2026-10-25

### Changed

- Bumped `lucide-react` from 1.58.0 to 1.60.0 and `oxlint` from 1.88.0 to 1.89.0 in the
  npm-minor-and-patch group (dependabot, PR #237).

## [1.12.44] - 2026-10-22

### Changed

- Bumped the transitive development dependency `vite` from 8.0.16 to 8.3.5, a lockfile-only change
  (dependabot, PR #235).

## [1.12.43] - 2026-10-22

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.4.0 to 16.4.2, `react` and `react-dom` from
  19.3.0 to 19.3.1, `lucide-react` from 1.56.0 to 1.58.0, `@axe-core/playwright` from 4.13.0 to
  4.14.0, `@playwright/test` from 1.64.0 to 1.64.1, `@vitest/coverage-v8` from 5.0.4 to 5.0.5,
  `jsdom` from 30.1.2 to 30.1.3, and `oxlint` from 1.87.0 to 1.88.0 in the npm-minor-and-patch
  group (dependabot, PR #234).

## [1.12.42] - 2026-10-16

### Changed

- Bumped `lucide-react` from 1.55.0 to 1.56.0, `@testing-library/user-event` from 14.6.7 to
  14.6.8, and `@vitest/coverage-v8` from 5.0.3 to 5.0.4 in the npm-minor-and-patch group
  (dependabot, PR #233).

## [1.12.41] - 2026-10-14

### Changed

- Bumped `lucide-react` from 1.54.0 to 1.55.0 and `prettier` from 3.9.9 to 3.9.10 in the
  npm-minor-and-patch group (dependabot, PR #232).

## [1.12.40] - 2026-10-13

### Changed

- The `ship` skill's fast checks now run `npm run test:unit` when the branch changes
  `package.json` or `package-lock.json`. Unit tests assert on the manifest itself, so a dependency
  change could pass formatting, lint, and type-checking and still fail CI's `Coverage` job after
  the PR was open — as the `compression` override in 1.12.39 did. Branches that leave the manifest
  alone skip the suite as before; coverage, the build, and Playwright remain CI's job.

## [1.12.39] - 2026-10-13

### Security

- Patched three open Dependabot alerts, all in development-only transitive dependencies; nothing
  from them ships in the static export. `compression` moves from 1.8.1 to 1.8.2
  (GHSA-vc2v-76pw-4v95, a memory leak when a response closes early), reachable only through the
  local `npm run preview` server. `serve` 14.2.6 pins `compression` to exactly 1.8.1 and has no
  newer release, so `package.json` gains an `overrides` entry forcing 1.8.2; drop it once `serve`
  depends on a patched `compression` itself.
- `brace-expansion` moves from 5.0.9 to 5.0.12 and from 1.1.18 to 1.1.21 (GHSA-q2hr-2g5m-vwhr,
  quadratic-time brace expansion), and `fast-uri` from 3.1.7 to 3.1.8 (GHSA-hrr3-gc8f-f4qj).
  These are lockfile-only transitive bumps inside the existing ranges. The patched `compression`
  adds one new transitive package, `destroy` 1.2.0.
- `braces` 3.0.3 (GHSA-vfj7-8cjw-p6xm), pulled in by `@next/eslint-plugin-next` through
  `fast-glob`, stays as it is: no patched release exists.

## [1.12.38] - 2026-10-13

### Changed

- Bumped `lucide-react` from 1.52.0 to 1.54.0, `next` and `@next/eslint-plugin-next` from 16.3.8
  to 16.4.0, `@playwright/test` from 1.63.0 to 1.64.0, and `@types/node` from 26.6.4 to 26.6.5 in
  the npm-minor-and-patch group (dependabot, PR #228).

## [1.12.37] - 2026-10-13

### Changed

- Bumped the pinned `actions/setup-node` from 7.0.0 to 7.1.0 and `actions/upload-artifact` from
  7.0.1 to 7.0.2 in the CI and smoke workflows (dependabot, PR #227).

## [1.12.36] - 2026-10-09

### Changed

- Bumped `@vitejs/plugin-react` from 6.1.1 to 6.1.2 and `oxlint` from 1.86.0 to 1.87.0 in the
  npm-minor-and-patch group (dependabot, PR #226).

## [1.12.35] - 2026-10-08

### Changed

- Bumped `lucide-react` from 1.51.0 to 1.52.0 and `jsdom` from 30.1.1 to 30.1.2 in the
  npm-minor-and-patch group (dependabot, PR #225).

## [1.12.34] - 2026-10-07

### Security

- Bumped the transitive dependency `sharp` from 0.35.4 to 0.35.5, a lockfile-only change that
  resolves GHSA-wq5f-xc86-pv6w (dependabot, PR #224).

## [1.12.33] - 2026-10-07

### Security

- Bumped the transitive dependency `source-map-js` from 1.2.1 to 1.2.2, a lockfile-only change
  that resolves GHSA-68fv-2mgg-jv7q (dependabot, PR #223).

## [1.12.32] - 2026-10-07

### Changed

- Bumped `lucide-react` from 1.49.0 to 1.51.0 in the npm-minor-and-patch group (dependabot, PR
  #222).

## [1.12.31] - 2026-10-05

### Changed

- Bumped `lucide-react` from 1.48.0 to 1.49.0, `next` and `@next/eslint-plugin-next` from 16.3.7
  to 16.3.8, `@types/node` from 26.6.3 to 26.6.4, and `@vitest/coverage-v8` and `vitest` from
  5.0.2 to 5.0.3 in the npm-minor-and-patch group (dependabot, PR #221).

## [1.12.30] - 2026-10-02

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.3.6 to 16.3.7 and `oxlint` from 1.85.0 to
  1.86.0 in the npm-minor-and-patch group (dependabot, PR #220).

## [1.12.29] - 2026-09-29

### Changed

- Bumped `@types/node` from 26.6.2 to 26.6.3 in the npm-minor-and-patch group (dependabot, PR
  #219).

## [1.12.28] - 2026-09-28

### Changed

- Bumped `lucide-react` from 1.47.0 to 1.48.0, `next` and `@next/eslint-plugin-next` from 16.3.5
  to 16.3.6, `@vitest/coverage-v8` and `vitest` from 5.0.1 to 5.0.2, and `prettier` from 3.9.8 to
  3.9.9 in the npm-minor-and-patch group (dependabot, PR #218).

## [1.12.27] - 2026-09-25

### Changed

- Replaced `scripts/sync-ai.mjs` with the cross-repo `scripts/sync-agents.mjs`, shared verbatim
  with other repositories and tested by its own `node:test` suite
  (`node --test scripts/sync-agents.test.mjs`). `npm run sync:ai` is now `npm run sync:agents`, and
  the new `npm run sync:agents:check` verifies the mirrors without writing. The `AI Config Parity`
  job runs the suite and the check instead of regenerating and diffing the working tree.
- Mirror output changed once: only `SKILL.md` and Codex TOML files carry the new
  `# GENERATED — do not edit.` banner, and every other skill file (other markdown, YAML, scripts)
  is now copied byte-for-byte. The sync now also prunes orphaned `.codex/agents` files and copies
  binary assets as raw bytes.
- `.claude/skills/` and `.codex/agents/` are excluded from Prettier, so formatting can no longer
  drift generated files; `sync:agents` still formats the `.agents/` markdown sources first.

## [1.12.26] - 2026-09-25

### Changed

- Bumped `jsdom` from 30.1.0 to 30.1.1 and `oxlint` from 1.83.0 to 1.85.0 in the
  npm-minor-and-patch group (dependabot, PR #216).

## [1.12.25] - 2026-09-22

### Changed

- The toolchain policy now accepts npm 12 as well as npm 11. Before this, `npm ci`, `npm install`
  and `npm run` failed with `EBADDEVENGINES` on a Node 26 install whose npm had been upgraded to 12.
  npm 12 was verified to leave `package-lock.json` byte-for-byte unchanged, so the lockfile-churn
  guard the pin exists for still holds. The range is `11.x || 12.x` rather than a strict `12.x`
  because every Node 26 release still bundles npm 11 and Cloudflare Pages takes npm from the Node
  version with no override, so CI and deploys keep running on the bundled npm 11 with no workflow
  or dashboard change. ADR-0007 records when to tighten the range.

## [1.12.24] - 2026-09-22

### Changed

- Bumped `@types/node` from 26.6.1 to 26.6.2 in the npm-minor-and-patch group (dependabot, PR
  #213).

## [1.12.23] - 2026-09-21

### Changed

- Bumped `lucide-react` from 1.46.0 to 1.47.0, `@types/node` from 26.5.1 to 26.6.1, `jsdom` from
  30.0.1 to 30.1.0, and `prettier` from 3.9.6 to 3.9.8 in the npm-minor-and-patch group
  (dependabot, PR #212).

## [1.12.22] - 2026-09-20

### Fixed

- The Oxlint native-rule research doc no longer tells a future recheck to watch a signal that
  cannot fire. Its revisit trigger waited for the Oxc umbrella tracker to mark
  `nextjs/no-location-assign-relative-destination` implemented, but that issue was closed as
  completed in July 2025 — before the rule entered Next.js's recommended set — so its state will
  stay `closed` whether or not the rule ever ships, and only the CI-maintained table inside it
  still moves. The trigger now names the native rule source directory and the official rule table,
  requires a published Oxlint release rather than an unreleased `main`, and carries a dated recheck
  log. The parity-fixture requirement is unchanged, so the bar for removing the
  `@next/eslint-plugin-next` bridge has not moved, and no lint configuration changed.

## [1.12.21] - 2026-09-19

### Changed

- Bumped `lucide-react` from 1.45.0 to 1.46.0, `@vitest/coverage-v8` and `vitest` from 5.0.0 to
  5.0.1, and `oxlint` from 1.82.0 to 1.83.0 in the npm-minor-and-patch group (dependabot, PR
  #205).

## [1.12.20] - 2026-09-18

### Fixed

- `/end-session` no longer points its memory step at a directory belonging to an earlier
  checkout location. It had named the per-project memory slug as an absolute path from the old
  OneDrive checkout; that directory still exists and still holds a full copy of every memory as
  it stood then, so a session that trusted the skill silently read stale facts instead of
  failing. The step now describes how the slug follows the current checkout, warns that
  superseded directories survive on disk, and treats `MEMORY.md` as the list of what exists
  rather than naming individual memories inline, which went stale as soon as one was added.
- `/end-session` can now finish cleaning up a branch that was squash-merged before the
  merge-commit policy. Its merged-PR lookup called such a branch spent while `git branch -d`
  refused it — `-d` only accepts one while its remote-tracking ref survives, and the step's own
  `git fetch --prune` removes that ref — leaving the session with no permitted action. A `-d`
  refusal on a branch the lookup named spent is now resolved by comparing the local tip against
  the merged PR's head commit; equal tips prove every commit reached the PR and permit
  `git branch -D` in that case alone. The step no longer claims that a `-d` refusal always means
  the branch holds commits that never reached its PR.

## [1.12.19] - 2026-09-18

### Changed

- Every PR now lands as a merge commit: squash and rebase merging are disabled on the GitHub
  repository, so a merge commit is the only method offered. The policy is forward-looking —
  branches merged before it remain squashed and are not ancestors of `main`.
- `/end-session` and `/handoff` no longer claim the repository squash-merges its PRs. The
  merged-PR lookup stays `/end-session`'s primary branch test, because it is correct under either
  merge method, but its rationale now matches the policy: ancestry is a fair test for anything
  merged under it and unreliable only for the squash-era branches that predate it, which is the
  class the non-fast-forward warning describes.

## [1.12.18] - 2026-09-18

### Fixed

- `/end-session` now identifies spent branches correctly. It had treated
  `git branch --merged main` as the primary test and called squash-merged branches a rare edge
  case on the grounds that this repository merges PRs with merge commits; it squash-merges them,
  so a spent branch's rewritten commits are not ancestors of `main` and that test missed nearly
  every branch it was meant to delete. The merged-PR lookup is now the primary test, run over
  every local branch, with `git branch --merged main` as a secondary pass for merge-commit and
  never-PR'd branches.
- The skill now states that a squash-merged branch is spent: pushing further work to it is
  rejected as non-fast-forward, and because `/ship` forbids force-pushing, the fix is a fresh
  branch cut from an updated `origin/main`.

## [1.12.17] - 2026-09-17

### Changed

- Bumped `@testing-library/dom` from 10.4.1 to 10.4.2 in the grouped minor/patch dependabot update.

## [1.12.16] - 2026-09-16

### Added

- `scripts/handoff-map.mjs`, ported from ApexRacers, reads and writes this repository's entry in
  the shared `handoff_map.json`. It finds the Handoffs folder from `--dir`, `HANDOFFS_DIR`, or the
  Proton Drive desktop client's folder, matches map keys case- and punctuation-insensitively, and
  changes only this repository's entry.

### Changed

- `/handoff` and `/lets-go` now work without the Proton Drive desktop client. On Fedora, where
  Proton ships no sync client, `HANDOFFS_DIR` is a local mirror that both skills pull from and
  push to `/my-files/Documents/Handoffs` through the `proton-drive` CLI, at exactly the points
  where the map or a document is read or written. Both skills now edit the map only through the
  script instead of by hand.
- `docs/agents/handoffs.md` no longer lists a wrong Fedora folder path. It describes the
  desktop-client and CLI-mirror transports and how to choose between them.

## [1.12.15] - 2026-09-16

### Changed

- Bumped `tailwind-merge` from 3.6.0 to 3.7.0 in the grouped minor/patch dependabot update.

## [1.12.14] - 2026-09-15

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.3.4 to 16.3.5 and `lucide-react` from
  1.44.0 to 1.45.0 in the grouped minor/patch dependabot update.

## [1.12.13] - 2026-09-15

### Added

- A `/lets-go` agent skill that resumes work handed off from the owner's other machine. It looks
  up this repository's active handoff in the shared Proton Drive `handoff_map.json`, reads the
  document, and sets the map entry back to `null` before any work starts, so the same handoff
  cannot be picked up twice. It then updates the checkout to the handoff's branch and continues
  from the recorded next action. If that branch was never pushed from the other machine, it stops
  and says so.
- A `docs/agents/handoffs.md` reference shared by both handoff skills, covering the Handoffs
  folder path on Windows and Fedora, document naming, the map format, and narrow map-editing
  rules that leave other repositories' entries untouched.

### Changed

- `/handoff` now parks a session for the other machine rather than leaving a document in the
  local temp directory. It first alerts on any work not merged to `main` and separates local-only
  work, which the other machine cannot see, from pushed but unmerged branches and open PRs. It
  then writes the handoff document to Proton Drive, registers it in the handoff map, and closes
  out with `/end-session`. When Proton Drive is unavailable, it keeps the document in the temp
  directory, warns, and stops before touching the map.
- `/end-session` can now be invoked by an agent, so `/handoff` can run it as its final step. A
  handoff no longer counts as the user continuing on the current branch, so the close-out can
  return this checkout to `main`.

## [1.12.12] - 2026-09-14

### Changed

- Bumped `react` and `react-dom` from 19.2.8 to 19.3.0, `@types/react` from 19.2.18 to 19.3.0,
  `lucide-react` from 1.42.0 to 1.44.0, and `@types/node` from 26.5.0 to 26.5.1 in the grouped
  minor/patch dependabot update.

## [1.12.11] - 2026-09-11

### Changed

- Bumped `lucide-react` from 1.41.0 to 1.42.0, `@types/node` from 26.4.1 to 26.5.0, and `oxlint`
  from 1.81.0 to 1.82.0 in the grouped minor/patch dependabot update.

## [1.12.10] - 2026-09-09

### Changed

- Classify research findings before publishing them. The research skill previously saved every
  output to the public `docs/research/` directory and left confidentiality to whatever
  surrounding guidance the caller had read. It now routes by content: public-safe findings to
  `docs/research/`, findings that would leak private material to the companion repository,
  unpublished vulnerability details to a draft security advisory rather than any research file,
  and credentials to neither repository. The step links the canonical destination policy and the
  secret-prevention scan instead of restating them.

## [1.12.9] - 2026-09-09

### Changed

- Correct the supported-versions policy. Every merge to `main` is tagged and published as a
  GitHub Release, so the policy no longer claims that no released versions exist; it states that
  the supported version is the commit currently deployed and that no earlier tag receives
  backports.
- Describe the dependency-review job by what it enforces. It fails on known vulnerabilities of
  high or critical severity and reviews no licenses, because no license policy is configured.
- Name all eight checks required to merge in the contributor guide, including the previously
  omitted `AI Config Parity` and `CodeQL`, and note that the Cloudflare Pages check reports
  without blocking. The end-to-end description now matches the desktop Chromium and Mobile Chrome
  projects that CI actually runs.

### Added

- A `npm run sync:ai` item in the pull-request checklist, matching the `AI Config Parity` check.

## [1.12.8] - 2026-09-09

### Changed

- Correct ADR-0010's account of the public/private repository split. The separation keeps the
  histories independent and prevents an accidental gitlink, but it is not a containment
  guarantee: a forced add, a copied excerpt, or a paste into a public issue still publishes
  private prose.
- State that a private GitHub repository provides access control and issues but not security
  advisories, which GitHub offers on public repositories only. This resolves a contradiction
  with the existing consequence that unpublished vulnerabilities belong in this public
  repository's draft advisories.
- Qualify the companion visibility check to match the bootstrap script: it runs when the script
  clones and under `--verify`, while an ordinary run leaves an existing checkout unverified.

## [1.12.7] - 2026-09-09

### Security

- Restore the accepted inline-script compatibility policy and Cloudflare Analytics allowlist,
  preserving the other CSP hardening directives. Document the limitation and its rationale;
  no Cloudflare configuration changes are included.
- Validate unchanged exported headers instead of generating production script hashes. Align
  smoke checks and CI with the compatibility policy while retaining the experimental hash
  benchmark and hostname-isolation research.

### Added

- Hosted Chromium CSP monitoring and real React error-boundary recovery checks.

## [1.12.6] - 2026-09-09

### Changed

- Updated the transitive baseline-browser-mapping dependency from 2.10.43 to 2.11.21
  through Dependabot.

## [1.12.5] - 2026-09-08

### Security

- Generate script CSP hashes from every completed static export, including fallback pages,
  replacing broad inline script permission while preserving theme initialization and navigation.
  Builds fail if the complete header line exceeds Cloudflare Pages' 2,000-character limit.
- Validate generated headers in Chromium during CI and require script hashes in deployed smoke
  checks. Add regression coverage and hosted Chromium, Firefox, and WebKit validation.

## [1.12.4] - 2026-09-08

### Changed

- Updated lucide-react to 1.41.0 and Playwright to 1.63.0.

## [1.12.3] - 2026-09-07

### Changed

- Updated lucide-react to 1.40.0, Testing Library user-event to 14.6.7, Node typings to
  26.4.1, and Oxlint to 1.81.0.

## [1.12.2] - 2026-09-07

### Changed

- Updated Vitest and its V8 coverage provider to 5.0.0.

## [1.12.1] - 2026-09-07

### Changed

- Required agent completion, shipping, session close-out, and handoff workflows to record
  remaining human actions as private follow-up issues on the shared board, with linked,
  step-by-step private wiki instructions and verified publication. Updated docs-updater and
  ticket-writing guidance to reuse existing records and apply the standing authorization.
- Clarified the private wiki exception to the issue-only tracking policy and session close-out
  commit/push restrictions, while keeping issue status canonical and credentials out of Git.

## [1.12.0] - 2026-09-06

### Added

- Added `bootstrap:private -- --verify` to check an existing companion's worktree root, fetch
  and push destinations, and current PRIVATE visibility against an independently supplied locator.
  Verification leaves files, staged content, branches, and remotes untouched, including linked
  and dirty worktrees, and refuses missing, unsafe, or mismatched repositories.

### Changed

- Clarified that ordinary bootstrap leaves existing checkouts unverified, and documented the
  explicit verification path for cross-device recovery.

## [1.11.8] - 2026-09-06

### Security

- Strengthened deployed-site smoke checks to validate security-header values on the homepage
  and missing-page response, alongside their status/content and sitemap/robots availability.
- Run smoke checks after the official Cloudflare Pages check succeeds for each pushed `main`
  commit, retaining daily and manual checks and failing on deployment failure or timeout.
- Added regression coverage for weak policies, response failures, bounded retries, and deployment
  check identity so header presence alone cannot pass the monitor.

## [1.11.7] - 2026-09-06

### Added

- Added `npm run benchmark:csp` to evaluate build-generated script hashes against the static
  export in browsers, checking hydration, themes, mobile navigation, fallback pages, and blocked
  unapproved scripts without changing production headers.
- Recorded CSP platform constraints and local browser measurements, including the remaining
  WebKit and hosted-preview validation needed before adopting the candidate policy.

## [1.11.6] - 2026-09-06

### Security

- Ignore environment files and common credential exports at root and nested paths, with explicit
  exceptions for sanitized environment templates and regression tests for the ignore behavior.
- Document local secret scanning before publication, including staged changes, repository history,
  and separate wiki checkouts, with clear limits on manual scanning and ignore-rule protection.

## [1.11.5] - 2026-09-05

### Security

- Pinned external GitHub Actions to verified full commit SHAs, retaining readable version
  comments and existing Dependabot updates so CI and release jobs use reviewed revisions.
- Locked the local preview server to `serve` 14.2.6 and invoke its installed executable, so
  `npm run preview` no longer resolves and installs an unlocked package through `npx`.

## [1.11.4] - 2026-09-04

### Changed

- Made GitHub the single tracker for every work item across the public repository and its private
  companion: issues carry the record, a private project board views them with Status, Gate, and
  Area fields, and draft security advisories carry unpublished vulnerabilities. No Markdown file in
  either repository is a backlog, a roadmap, or a status report any more, and `docs/research/` is
  now explicitly for standing research that backs a live decision rather than assessments of what
  work remains.

### Removed

- Removed the two superseded repository assessment reports from `docs/research/`. Both described
  closed issues as open work, and the newer one duplicated the tracker it was assessing.

## [1.11.3] - 2026-09-04

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.3.3 to 16.3.4 in the grouped minor/patch
  dependabot update.

## [1.11.2] - 2026-09-03

### Changed

- Bumped `lucide-react` from 1.37.0 to 1.38.0 in the grouped minor/patch dependabot update.

## [1.11.1] - 2026-09-02

### Added

- Added a public-safe assessment of the public and private repositories, their documentation,
  GitHub issues, and project boards that confirms portability work is complete and prioritizes the
  next available work.

## [1.11.0] - 2026-09-02

### Added

- Added `npm run sync:main` to switch both the public repository and optional private companion
  to `main` and fast-forward them from `origin/main` in one command, while refusing dirty or
  diverged worktrees rather than stashing changes or creating merge commits.

## [1.10.0] - 2026-09-02

### Added

- Added dedicated Skills and Experience sections with desktop and mobile navigation anchors, improving the page's content hierarchy and scanability while preserving existing deep links.

## [1.9.0] - 2026-09-02

### Added

- Added richer search and social metadata plus script-safe Person JSON-LD so search engines can understand Caitlyn's professional profile from the static site.

## [1.8.0] - 2026-09-02

### Added

- Added `npm run preview` for serving and inspecting the completed static export locally, with documentation distinguishing content preview from deployed Cloudflare-header verification.

### Removed

- Removed the misleading `npm start` command because `next start` cannot serve this project's static-export output.

## [1.7.7] - 2026-09-02

### Changed

- Expanded CI browser coverage from desktop Chromium to both desktop Chromium and Mobile Chrome (Pixel 5), exercising the full Playwright suite with mobile user-agent, touch, and viewport emulation on every change.

## [1.7.6] - 2026-09-02

### Changed

- Centralized navigation, timeline, badge, skip-link, and footer accent styling behind variant-compatible semantic theme utilities while preserving the established light and dark palette values.

## [1.7.5] - 2026-09-02

### Changed

- Documented why the static export's CSP permits inline scripts for the `next-themes` pre-paint script and cannot use a per-request nonce, without changing the deployed security-header policy.

## [1.7.4] - 2026-09-02

### Added

- Added deterministic cross-browser end-to-end coverage proving that a user-selected theme and its accessible toggle state survive a page reload.

## [1.7.3] - 2026-09-02

### Added

- Added a public-safe repository-state assessment that reconciles the public and private companion documentation, Issues, milestones, and project-board state into an ordered backlog.

### Fixed

- Made the shipping and session-close workflows portable to remote environments by using GitHub MCP operations when the `gh` CLI is unavailable and removing machine-specific shell assumptions.
- Prevented older remote Node/npm toolchains from silently rewriting lockfile metadata by enforcing Node 26/npm 11 before npm commands, with regression coverage binding the runtime, typings, and package-manager policy.
- Added `AI Config Parity` to the active main-branch ruleset while preserving its seven existing required checks, and corrected the documented inventory.

## [1.7.2] - 2026-09-01

### Changed

- Updated `lucide-react` from 1.35.0 to 1.37.0 (dependabot, `npm-minor-and-patch` group).

## [1.7.1] - 2026-08-31

### Changed

- Updated `lucide-react` from 1.34.0 to 1.35.0, `next` and `@next/eslint-plugin-next` from 16.3.2 to 16.3.3, `@testing-library/react` from 16.3.2 to 16.3.3, `@types/node` from 26.3.0 to 26.4.0, and `@vitejs/plugin-react` from 6.1.0 to 6.1.1 (dependabot, `npm-minor-and-patch` group).

## [1.7.0] - 2026-08-30

### Added

- Added daily and on-demand post-deployment smoke checks for the live homepage, expected content, security headers, sitemap, and robots file so delivery failures surface independently of build-time CI.

## [1.6.4] - 2026-08-28

### Fixed

- Corrected the test-driven-development skill, which still described the superseded split test layout and told agents unit tests belong in `test/`; it now documents `tests/unit/` and `tests/e2e/` against the runners' actual discovery configuration, including which misplaced-file mistake fails loudly and which one silently never runs.
- Corrected the end-of-session skill, which described the private companion directory as untracked notes that never reach a commit and named documents that have since been reorganized; it now describes an independent private repository with its own remote, and routes new follow-ups to an issue instead of a private markdown list.
- Corrected the skill provenance counts in the agent guidance: sixteen skills, fourteen vendored, and two authored in this repository rather than one.

### Changed

- Replaced the multi-context glossary and decision-record boilerplate in the domain-modeling skill with this repository's actual single-context layout.
- Added a changelog item to the pull request template, covering the required check most likely to be missed.

## [1.6.3] - 2026-08-28

### Added

- Added ADR-0010 recording the two-repository private-workspace architecture — the public repository, its independent private companion, and 1Password as the credential manager and bootstrap index — which previously existed only as an implementation plan and a research note.
- Documented CodeQL default setup and the seven checks the `No Push to Main` ruleset requires, including why no `codeql.yml` belongs in the repository.

### Changed

- Consolidated the agent documentation: the triage-label vocabulary and the sub-issue/blocking mechanics now live in one issue-tracker reference that also names the GitHub MCP fallback where the `gh` CLI is unavailable, and the domain-docs guide describes this repository's single-context layout instead of a multi-context one it never had.
- Pointed the contributing guide's conventions at `AGENTS.md`, where they are authored, rather than at the `CLAUDE.md` import wrapper.

### Removed

- Removed the completed implementation plans and design specs under `docs/superpowers/`, the derived backlog in `docs/IMPLEMENTATION_PLAN.md`, and the research note ADR-0010 supersedes. The backlog's live proposals became issues #148–#153 so that every open action has exactly one canonical tracker.

## [1.6.2] - 2026-08-28

### Changed

- Generalized the owner recovery runbook so it documents restoring the project on Linux, macOS, and Windows rather than Windows alone, pairing POSIX and PowerShell commands only where the shell syntax differs, naming the per-platform 1Password CLI installation paths, recording the GitHub MCP substitute where the `gh` CLI is unavailable, and directing recovery to match the pinned Node version before installing dependencies.

## [1.6.1] - 2026-08-28

### Changed

- Updated `lucide-react` from 1.33.0 to 1.34.0, `@types/node` from 26.2.0 to 26.3.0, and `oxlint` from 1.79.0 to 1.80.0 (dependabot, `npm-minor-and-patch` group).

## [1.6.0] - 2026-08-27

### Added

- Added an idempotent `npm run bootstrap:private` command that retrieves the optional companion repository locator from 1Password or an explicit argument, validates credential-free GitHub URLs, verifies private visibility, and safely clones it into `private/`.

### Changed

- Consolidated automated tests under `tests/unit/` and `tests/e2e/`, with explicit Vitest and Playwright discovery boundaries and updated project guidance.

## [1.5.13] - 2026-08-25

### Changed

- Updated `next` and `@next/eslint-plugin-next` from 16.3.1 to 16.3.2 and `@testing-library/user-event` from 14.6.5 to 14.6.6.

## [1.5.12] - 2026-08-25

### Added

- Added a public-safe owner recovery runbook and supporting analysis for restoring the public site repository and its independent private working-document companion with scoped 1Password automation.

### Changed

- Made the root private-workspace and machine-local agent-settings boundaries portable through repository-owned ignore rules and concise agent/human recovery pointers.

### Fixed

- Stopped Next.js from dirtying clean development and production checkouts by ignoring and untracking its generated `next-env.d.ts` file, as required by the installed Next.js documentation.

## [1.5.11] - 2026-08-24

### Changed

- Expanded Oxlint's React Compiler coverage, enabled unused-disable reporting, and applied the JavaScript/TypeScript rules to `.mjs` files.
- Updated `lucide-react` from 1.31.0 to 1.33.0, `@vitejs/plugin-react` from 6.0.5 to 6.1.0, `@vitest/coverage-v8` and `vitest` from 4.1.10 to 4.1.11, and `oxlint` from 1.78.0 to 1.79.0.

### Fixed

- Preserved the original error as the cause when the Tailwind development benchmark reports captured server output.

## [1.5.10] - 2026-08-21

### Changed

- Bumped the development dependency `@testing-library/user-event` from 14.6.4 to 14.6.5 (dependabot, `npm-minor-and-patch` group).

## [1.5.9] - 2026-08-21

### Changed

- The `end-session` skill's workspace cleanup now covers git branches, not just files: once the checkout is clean it returns to `main`, fast-forwards it from `origin` (pruning remote-tracking refs for branches deleted after their PR merged), and deletes the local branches whose work already landed on `main` — including squash- or rebase-merged ones, confirmed against merged PR state. Branches with an open or unmerged PR, branches held by another worktree, and any branch `git branch -d` refuses are reported and kept; force-deletion is now explicitly off-limits. The close-out report names the branches deleted and the branch the checkout is left on.

## [1.5.8] - 2026-08-20

### Added

- Added the `end-session` agent skill, a close-out pass for a work session: it flushes what the session learned into the per-project memory files, updates the gitignored `private/` working notes, brings GitHub issue tracking current, and tidies stray local files. It records and tidies only — it never commits, pushes, or merges, so a finished branch still goes through `ship`.

## [1.5.7] - 2026-08-17

### Changed

- Bumped three dependencies in the `npm-minor-and-patch` group (dependabot): `next` and `@next/eslint-plugin-next` from 16.3.0 to 16.3.1, and `@testing-library/user-event` from 14.6.3 to 14.6.4.

## [1.5.6] - 2026-08-16

### Added

- Added automated WCAG 2.1 A/AA accessibility audits to the Playwright suite for the homepage's default state, open mobile navigation, and dark theme.

### Fixed

- Increased light-theme muted-text contrast to meet WCAG AA and made theme-toggle browser tests target the visible accessible control consistently on mobile viewports.

## [1.5.5] - 2026-08-14

### Security

- Updated the transitive `nanoid` dependency from 3.3.17 to 3.3.18, resolving a high-severity advisory where custom generators can loop indefinitely when the requested size is zero. `nanoid` reaches the tree through `postcss` under both `next` and `@vitejs/plugin-react`, and both declare ranges the patched release already satisfies, so this is a lockfile-only change with no dependency overrides. The site is a static export, so the affected code only ever ran in the build toolchain and was never served to visitors.

## [1.5.4] - 2026-08-14

### Added

- Documented the research behind keeping the `@next/eslint-plugin-next` lint bridge: Oxlint 1.78.0 still ships no native `nextjs/no-location-assign-relative-destination`, so the write-up records the no-go decision, the configuration to adopt once the native rule lands, the Next.js behavior a replacement must match, the dependency cleanup that removal would trigger, and the conditions for revisiting it.

## [1.5.3] - 2026-08-14

### Changed

- Bumped the development linter `oxlint` from 1.77.0 to 1.78.0 (dependabot, `npm-minor-and-patch` group).

## [1.5.2] - 2026-08-13

### Changed

- Bumped `lucide-react` from 1.30.0 to 1.31.0 and the development dependency `@testing-library/jest-dom` from 7.0.0 to 7.0.1 (dependabot, `npm-minor-and-patch` group).

## [1.5.1] - 2026-08-12

### Changed

- Removed the redundant Next.js `experimental.useTypeScriptCli` setting now that Next.js 16.3 defaults production builds to the project-local TypeScript 7 CLI, retaining type-error enforcement while documenting and testing the upstream default.

## [1.5.0] - 2026-08-12

### Added

- Added a repeatable Tailwind integration benchmark that records cold and warm production/development timings plus emitted CSS hashes, with the first controlled comparison and its primary-source research captured in the repository.

### Changed

- Replaced the Tailwind PostCSS integration with Tailwind's first-party webpack loader through Turbopack. The measured medians improved by 14–27% across the recorded scenarios while the minified production CSS remained byte-for-byte identical, and the unused PostCSS configuration and direct dependencies were removed.

## [1.4.3] - 2026-08-11

### Changed

- Removed the obsolete global PostCSS override now that Next.js directly requires a patched release, allowing the framework to use its exact tested PostCSS version while the Tailwind pipeline continues to use the current compatible release.

## [1.4.2] - 2026-08-11

### Changed

- Simplified the Tailwind CSS v4 PostCSS pipeline by removing the redundant direct Autoprefixer dependency and its orphaned packages, aligning the Tailwind package floors, and moving class-based dark-mode selection into CSS so the existing theme toggle continues to control `dark:` utilities.

## [1.4.1] - 2026-08-11

### Changed

- Disabled the Next.js 16.3 agent-rules generator with `agentRules: false`, so starting the dev server — directly or through the Playwright end-to-end suite — no longer appends a tool-written block to `AGENTS.md` and leaves the working tree dirty. `AGENTS.md` stays entirely hand-authored, and the block's pointer to the version-matched bundled Next.js docs is now re-stated there by hand, alongside the reasoning and a regression test.

## [1.4.0] - 2026-08-11

### Added

- An architecture decision record covering the Node runtime pin: why the runtime moved up to 26 rather than the typings moving back to 24, and the three consequences worth remembering — the pre-LTS support window, Cloudflare Pages resolving `.nvmrc` on its own, and a future `@types/node` major only being mergeable alongside a matching `.nvmrc` bump.

### Changed

- The Node version required to develop, test, and build the site moved from 24 to 26. `.nvmrc` is the single source for all five CI jobs, the Cloudflare Pages build, and local development, so contributors should run `nvm use` after pulling. Node 26 is currently a _Current_ release rather than Active LTS; because the site is a static export, Node runs only in CI, on the Pages builder, and on developer machines, and never serves production traffic.
- `.nvmrc` and `@types/node` now name the same major. Previously the runtime was pinned to 24 while the typings resolved to 26.x, which let the compiler advertise Node 26 APIs that neither CI nor the Cloudflare build could execute. The two are treated as one decision from here on and move together in either direction.

## [1.3.1] - 2026-08-11

### Changed

- Dependency updates from dependabot's grouped minor/patch pull request: `lucide-react` 1.29.0 → 1.30.0 and `@types/node` 26.1.2 → 26.2.0.

## [1.3.0] - 2026-08-09

### Added

- The ship workflow now evaluates every branch as a major, minor, or standard build-number release before computing its tag. It adjusts the package-version floor for new release lines, remains idempotent when re-run, and includes the decision and rationale in the pull request and final report.

## [1.2.1] - 2026-08-09

### Changed

- Updated the direct `lucide-react` dependency from 1.28.0 to 1.29.0 via Dependabot.

## [1.2.0] - 2026-08-09

### Changed

- Upgraded the project from TypeScript 6 to the TypeScript 7 native compiler and explicitly configured Next.js to use its local TypeScript CLI for production type-checking.
- Replaced the remaining TypeScript-dependent React lint compatibility plugins with Oxlint's native React, Hooks, and React Compiler rules, removing ESLint and the incompatible `typescript-eslint` dependency chain while retaining the one Next.js rule that still requires a compatibility bridge.

## [1.1.30] - 2026-08-09

### Changed

- Replaced ESLint as the project's lint runner with Oxlint while preserving the existing rule contract through native rules and compatibility bridges for the remaining React and Next.js checks. This removes the lint workflow's dependency on `typescript-eslint` and its TypeScript parser ahead of the planned TypeScript 7 transition; the compiler itself remains on TypeScript 6 in this release.
- Added a safe-autofix command, moved the lint configuration to `.oxlintrc.json`, and updated dependency automation for the new toolchain. ESLint remains installed only as a peer dependency of the compatibility plugins until Oxlint implements those rules natively.

## [1.1.29] - 2026-08-09

### Removed

- Eleven of the twenty-six vendored agent skills, leaving fifteen. The set was written for a backend product with a real domain model, and on a statically exported personal site the unused majority cost context and made skill selection ambiguous rather than helpful. Three removals fixed active hazards: a setup skill that had already run and would duplicate configuration into a second file if run again, a wizard skill reachable automatically whose entire purpose is credential and environment-variable provisioning this site has none of, and a review skill that both duplicated and name-collided with the editor's built-in review command.
- The two one-line interview shims, folded into the interview skill itself. The variant that recorded terminology and decisions as it went was the one a human had to invoke by name, so the record was never written automatically — which is why the glossary and decision records did not exist until this release. The surviving skill is automatically reachable and now carries that behavior.

### Changed

- The surviving skills now describe this repository rather than a generic one: where unit tests and end-to-end tests each live and how a file in the wrong directory fails, the coverage threshold and typecheck command a build must satisfy, that a prototype page becomes publicly reachable once merged because the site is statically exported, and the package manager actually in use. Several pointed at files and commands that do not exist here — a script path that resolved nowhere, a skill deleted in this release, and a promise of research running in the background while you keep working, which the tooling does not do.
- The issue tracker guide dropped the pull-request triage flag, whose only reader was a removed skill, and narrowed its dependency section to the parent-child and blocking-edge mechanics that still have a consumer.
- Skill provenance is now recorded as history rather than as a constraint: the lock file marks which skills have deliberately diverged from what was originally fetched, so a future re-install cannot quietly overwrite local edits without that being a visible choice.

### Added

- A decision record for the vendored-skill policy, covering why these are forked and owned locally rather than tracked upstream, what was removed, and the cost that choice carries — upstream improvements now have to be read and applied by hand.

## [1.1.28] - 2026-08-09

### Added

- A `CONTEXT.md` glossary at the repo root defining the project's vocabulary — the site's terms (section, profile, CTA tone, theme token, mounted guard) and the configuration machinery's terms (source versus mirror, skill versus agent, parity, minted version, floor) — so agent output stops drifting between synonyms for the same concept.
- Architecture decision records under `docs/adr/` covering the five decisions a reader would otherwise reverse-engineer or re-litigate: the static-export deployment and everything it forbids, the two opposite directions the AI-config trees sync in, the changelog naming the version its own merge will mint, the one-letter difference between the unit and end-to-end test directories, and the theme access seam. Both artifacts were already described as existing in the project guidance; they now do.

### Fixed

- The project guidance described continuous integration as five jobs when it defines six, omitting the job that regenerates the AI-config mirrors and fails on drift. A branch touching skill or agent definitions could therefore be prepared with no indication that a gate would reject it. The guidance now also records that the same job fails on an unformatted source file, which previously surfaced as an unexplained failure in a job that appeared unrelated.
- The documentation-maintenance subagent detected theme work by searching for a hook no component has called since the theme interface was introduced, so it silently matched nothing and could not see the components it exists to keep documented. It now matches the real interface, and recognizes edits to skill and agent definitions as requiring a mirror regeneration.
- The same subagent enumerated continuous-integration jobs with a search that also matches every step within them, giving no way to separate the two — the likely origin of the incorrect job count. It now reads job keys directly.
- Guidance stated that no file under the Codex configuration directory may be edited because all of it is generated, which forbade maintaining the one file there that is hand-authored and has no source to regenerate from.
- Versioning documentation claimed a new major/minor line begins at build zero; it begins at whatever build the manifest's version names. The manifest version is also now described as the lower bound it is, rather than implying it tracks the current release.
- Authored skill sources were marked as generated content, collapsing them by default in review and hiding real edits. The marking now applies to the generated mirrors instead.
- Added the mirror-regeneration command to the README command table, and pointed a script comment at the ship skill's authored source rather than its generated copy.

## [1.1.27] - 2026-08-09

### Changed

- Replaced repeated CTA-link styling at six call sites with a semantic `CtaLink` interface that owns link rendering, class composition, tone, and size mapping. Button CTA variants are now constrained to their padding-based sizes, making invalid gradient/standard-size combinations unrepresentable in TypeScript.

## [1.1.26] - 2026-08-09

### Changed

- Centralized the site's shared name, URL, description, and biography behind one profile interface. Metadata, sitemap, navigation, footer, page sections, and their tests now read the same facts, preventing identity and biography copy from drifting while single-reader contact and résumé details remain local.
- Added a parity test for the static web manifest so its unavoidable duplicate profile fields cannot silently diverge from the shared profile.

## [1.1.25] - 2026-08-09

### Changed

- Deepened the theme module behind a single public interface: `<Theme>` now owns the `next-themes` provider policy, while `useThemeToggle()` encapsulates the mounted guard, resolved theme state, and toggle action so consumers remain rendering-focused without duplicating hydration-sensitive behavior.

## [1.1.24] - 2026-08-09

### Changed

- Deepened the `scripts/sync-ai.mjs` module around a single `syncAll({ root, write })` interface. Discovery, mirroring, and orphan pruning now stay beneath the supplied repository root, making destructive cleanup testable against isolated temporary trees instead of the real checkout; script coverage now participates in the existing 80% gate.

## [1.1.23] - 2026-08-08

### Added

- Agent-skill configuration scaffolding from the `setup-matt-pocock-skills` skill: a new `## Agent skills` section in `AGENTS.md`, plus `docs/agents/issue-tracker.md` (GitHub Issues via the `gh` CLI), `docs/agents/triage-labels.md` (the default five-role label vocabulary), and `docs/agents/domain.md` (single-context `CONTEXT.md`/`docs/adr/` layout). Skills like `triage`, `to-tickets`, `to-spec`, and `/wayfinder` now read these instead of falling back to unconfigured defaults.

## [1.1.22] - 2026-08-07

### Added

- Vendored 25 third-party agent skills from [`mattpocock/skills`](https://github.com/mattpocock/skills) — including `tdd`, `code-review`, `diagnosing-bugs`, `codebase-design`, `domain-modeling`, `research`, and `wizard`. Sources live in `.agents/skills/`, and `skills-lock.json` records each skill's upstream path and content hash.

### Changed

- **Skills are now authored under `.agents/skills/` and mirrored into `.claude/skills/`** — the reverse of the previous direction. `.agents/` is the single source of truth for every skill, including the repo's own `ship` skill, which moved from `.claude/skills/ship/` to `.agents/skills/ship/`. Agent definitions are unaffected and still go `.claude/agents/*.md` → `.codex/agents/*.toml`, because that direction is a format conversion rather than a copy.
- `npm run sync:ai` now mirrors the **entire** skill directory instead of `SKILL.md` alone, so auxiliary files (`agents/openai.yaml`, `scripts/*.sh`, reference docs) are covered by drift detection for the first time. Markdown and YAML mirrors carry an `AUTO-GENERATED` banner naming their source; shell scripts are copied verbatim so their shebang stays on line 1 and are drift-checked by content.
- `npm run sync:ai` now prunes mirrors whose source no longer exists, so deleting a skill from `.agents/` removes its `.claude/` copy instead of leaving an orphan that drift detection could not see.
- The `AI Config Parity` CI job now checks `.codex`, `.claude/skills`, and `.agents`.
- Applied `npm run format` across the repository. Only the newly vendored skill files changed; no previously tracked file was reformatted.

## [1.1.21] - 2026-08-07

### Security

- Resolved the open Dependabot alerts for `postcss` (GHSA-6g55-p6wh-862q and its incomplete-fix follow-up), where an attacker-controlled `sourceMappingURL` could read arbitrary `.map` files when `from` is unset. The `postcss` devDependency and the `overrides` pin both move from `^8.5.15` to `^8.5.23`; the lockfile now resolves `postcss` 8.5.26 everywhere.
- Cleared the remaining advisories reported by `npm audit`: `brace-expansion` (two DoS advisories, via `eslint` → `minimatch`) and `sharp` < 0.35.0 (inherited libvips CVEs, via `next`). `next` moves from 16.2.9 to 16.3.0 and `sharp` to 0.35.3, both within the existing semver ranges. `npm audit` now reports 0 vulnerabilities.

## [1.1.20] - 2026-08-07

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.2.12 to 16.3.0, `@testing-library/user-event` from 14.6.1 to 14.6.3, and `@types/react` in the npm-minor-and-patch group (dependabot, PR #84).

## [1.1.19] - 2026-08-03

### Changed

- Bumped `@playwright/test` from 1.62.0 to 1.62.1, `@types/react` from 19.2.17 to 19.2.18, and `@vitejs/plugin-react` from 6.0.4 to 6.0.5 in the npm-minor-and-patch group (dependabot, PR #83).

## [1.1.18] - 2026-07-30

### Changed

- Bumped `lucide-react` from 1.27.0 to 1.28.0 in the npm-minor-and-patch group (dependabot, PR #82).

## [1.1.17] - 2026-07-29

### Changed

- Bumped `@eslint-react/eslint-plugin` from 5.13.1 to 5.18.0, `eslint` from 10.6.0 to 10.8.0, `typescript-eslint` from 8.63.0 to 8.65.0, and `@types/node`, `globals`, `jsdom` in the npm-minor-and-patch group (dependabot, PR #81).

## [1.1.16] - 2026-07-27

### Changed

- Bumped `jsdom` from 29.1.1 to 30.0.0 (dependabot, PR #79).

## [1.1.15] - 2026-07-27

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.2.11 to 16.2.12, `lucide-react` from 1.26.0 to 1.27.0, and `@playwright/test` from 1.61.1 to 1.62.0 in the npm-minor-and-patch group (dependabot, PR #78).

## [1.1.14] - 2026-07-23

### Added

- Single source of truth for AI coding-tool configuration. `AGENTS.md` is now the canonical, tool-neutral project guide, and `CLAUDE.md` imports it via `@AGENTS.md` plus a short Claude-specific section, so shared guidance is authored once. A new `scripts/sync-ai.mjs` generator (`npm run sync:ai`) derives the Codex mirrors `.codex/agents/docs-updater.toml` and `.agents/skills/ship/SKILL.md` from the authored `.claude/` agent and skill sources.
- `AI Config Parity` CI job that regenerates the Codex mirrors and fails if the committed copies have drifted from their `.claude/` sources, so the two tools' configuration can no longer silently diverge.

### Changed

- The `docs-updater` agent and the `ship` skill now maintain `AGENTS.md` instead of `CLAUDE.md`, and `ship` regenerates and verifies Codex mirror parity as part of its pre-push fast checks. `README.md` now points developers to `AGENTS.md` for conventions and lists the new parity check among the CI gates.

## [1.1.13] - 2026-07-23

### Changed

- Bumped `lucide-react` from 1.25.0 to 1.26.0 in the npm-minor-and-patch group (dependabot, PR #76).

## [1.1.12] - 2026-07-22

### Changed

- Bumped `next` and `@next/eslint-plugin-next` from 16.2.10 to 16.2.11, `react` and `react-dom` from 19.2.7 to 19.2.8, and `@vitejs/plugin-react` from 6.0.3 to 6.0.4 in the npm-minor-and-patch group (dependabot, PR #75).

## [1.1.11] - 2026-07-21

### Changed

- Bumped `prettier` from 3.9.5 to 3.9.6 in the npm-minor-and-patch group (dependabot, PR #72).

## [1.1.10] - 2026-07-21

### Fixed

- The `Changelog Version` CI job now decides the dependabot exemption from the PR author (`github.event.pull_request.user.login`) instead of `github.actor`. `github.actor` is whoever triggered the run, so clicking "Update branch" on a dependabot PR — or re-running its checks — made the actor a human and revoked the exemption, failing a required check on a PR that by policy carries no changelog entry. The exemption now holds for the life of the PR regardless of who triggers the run.
- `.prettierignore` now excludes `.claude/settings.local.json`. The file is gitignored so CI never saw it, but `prettier --check .` did, so every local `npm run format:check` — including the one the `ship` skill runs as a gate before pushing — failed on a file that is not part of the repository.
- The `ship` skill's backfill step (step 2) now identifies a dependabot release from the merge's second parent (`git log -1 --format=%an "v<version>^2"`) rather than the merge commit itself. A merge commit is always authored by the human who clicked Merge, so the old check never matched `dependabot[bot]` and would have attributed every bot release to a human. Step 2 also now spells out the commands for reading what a tag changed, and notes that an empty `package.json` diff means a lockfile-only transitive bump.

## [1.1.9] - 2026-07-21

### Changed

- Bumped the transitive dependency `brace-expansion` from 5.0.6 to 5.0.7 in `package-lock.json` (dependabot, PR #73).

## [1.1.8] - 2026-07-21

### Changed

- Bumped `@testing-library/jest-dom` from 6.9.1 to 7.0.0 (dependabot, PR #71).

## [1.1.7] - 2026-07-17

### Changed

- Bumped `lucide-react` from 1.24.0 to 1.25.0, `@tailwindcss/postcss` from 4.3.2 to 4.3.3, and `autoprefixer` from 10.5.3 to 10.5.4 in the npm-minor-and-patch group; `tailwindcss` also moved to 4.3.3 within the existing `^4.3.1` range, so only the lockfile changed for it (dependabot, PR #70).

## [1.1.6] - 2026-07-16

### Added

- `ship` skill (`.claude/skills/ship/SKILL.md`) that refreshes docs, computes the version the merge will mint, writes the CHANGELOG entry, runs fast checks, and opens or updates the PR.
- `scripts/next-version.sh` — single source of truth for the next SemVer build, shared by the version workflow, the changelog CI guard, and the ship skill.
- `Changelog Version` CI job that fails a PR whose `CHANGELOG.md` does not name the version the merge will mint (dependabot PRs exempt). It is a required check on the "No Push to Main" ruleset, so it blocks the merge.
- This `CHANGELOG.md`, seeded with the `v1.1.x` release history.
- `.gitattributes` normalizing text files to LF, matching the `endOfLine: "lf"` policy in `.prettierrc`. Previously `core.autocrlf=true` checked files out as CRLF, so `prettier --check .` failed on a fresh clone and `git status` reported unmodified files as changed on Windows.

### Changed

- `.github/workflows/version.yml` now computes the build number via `scripts/next-version.sh` instead of an inline script.
- `AGENTS.md` and `CLAUDE.md` now document the ship skill and the `Changelog Version` job in place of the removed Stop hook.
- `.prettierignore` now excludes the gitignored `.superpowers/` agent scratch directory, which `prettier --check .` was failing on.
- `.claude/settings.json` now allowlists the read-only commands the ship skill runs (`npx tsc --noEmit`, `git tag -l`, `git merge-base`, `git branch --show-current`, `gh pr list`/`view`), so shipping prompts only for the operations that change something.

### Removed

- The docs-freshness `Stop` hook in `.claude/settings.json`; docs are now refreshed at ship time by the ship skill instead of after every response turn.

## [1.1.5] - 2026-07-15

### Changed

- Added `npm` and `github-actions` labels to the respective Dependabot update groups in `.github/dependabot.yml` (PR #68).

## [1.1.4] - 2026-07-15

### Changed

- Changed the Dependabot schedule time from 07:00 to 05:00 (`America/New_York`) for both the npm and GitHub Actions update groups in `.github/dependabot.yml` (PR #67).

## [1.1.3] - 2026-07-15

### Changed

- Bumped `autoprefixer` from 10.5.2 to 10.5.3 in the npm-minor-and-patch group (dependabot, PR #66).

## [1.1.2] - 2026-07-14

### Changed

- Bumped `actions/setup-node` from v6 to v7 across all four jobs in `.github/workflows/ci.yml` (dependabot, PR #65).

## [1.1.1] - 2026-07-10

### Changed

- Bumped `lucide-react` from 1.23.0 to 1.24.0 and `prettier` from 3.9.4 to 3.9.5 in the npm-minor-and-patch group (dependabot, PR #64).

## [1.1.0] - 2026-07-09

### Added

- `AGENTS.md`, a coding-agent guidance file mirroring `CLAUDE.md`, covering project overview, commands, CI/CD, architecture, theming, styling, and development patterns.

### Changed

- `.github/workflows/version.yml` now tags merges to `main` with standard three-part SemVer `v<major>.<minor>.<build>` release tags and creates a GitHub Release for each tag, replacing the previous 4-part build-tag scheme (PR #63).

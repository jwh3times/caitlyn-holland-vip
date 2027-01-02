# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, Codex, and others) working in this repository.

## Project Overview

Personal website for Caitlyn Holland built with Next.js 16 (App Router), React 19, TypeScript 7, and Tailwind CSS v4. The site is configured for **static export** (`output: "export"` in [next.config.ts](next.config.ts)): it builds to `./out/` and deploys to **Cloudflare Pages** at caitlyn.holland.vip, with security headers copied unchanged into `out/_headers` from [public/\_headers](public/_headers). There is no backend, no API routes, and no server-side rendering — everything is client-side or statically rendered.

Tailwind v4 is loaded via `@import "tailwindcss"` in [app/globals.css](app/globals.css), where theme tokens and custom utilities are configured; there is no `tailwind.config.ts`. Next.js compiles CSS through `@tailwindcss/webpack` using the Turbopack `*.css` rule in [next.config.ts](next.config.ts), with no PostCSS configuration.

## Commands

### Development

```bash
npm run dev          # Start dev server at http://localhost:3200
npm run build        # Build for production (outputs to ./out as static export)
npm run preview      # Serve a completed ./out export at http://localhost:41900
npm run preview:worker # Serve ./out in the local Workers runtime at http://localhost:41901
npm run lint         # Oxlint
npm run lint:fix     # Oxlint safe autofixes
npx tsc --noEmit     # TypeScript 7 native CLI type-check
npm run format       # Prettier write
npm run format:check # Prettier check (the CI "Format Check" job runs this)
npm run bootstrap:private # Clone the optional private companion into ignored private/
npm run sync:main    # Update clean public/private checkouts to origin/main (missing private is skipped)
```

Run `npm run build` before either preview command. `npm run preview` serves the completed static
export using the local `serve` dependency installed by `npm ci` from the lockfile. It serves
content only and does not apply Cloudflare's `out/_headers`; deployed-header validation
remains the responsibility of the post-deploy smoke workflow. `npm run preview:worker` does apply
`_headers` and `_redirects`, as Workers Static Assets would.

### Local ports

Every repository on the maintainer's machine has its own host ports so that any mix of them can
run at once; the machine-wide map is `C:\dev\PORTS.md` there (other checkouts may not have it).
This repository has no web-stack slot and no Supabase block. It owns the private block
**41900–41999**: take any new port from it, the lowest unused first, and add it to this table.

| Port  | Service                                                    | Set in                                                                         |
| ----- | ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 3200  | `npm run dev` (`next dev -p 3200`); Playwright's `baseURL` | `package.json` `dev`; `playwright.config.ts`; `docs/agents/test-proof.md`      |
| 41900 | `npm run preview` (`serve out -l 41900`)                   | `package.json` `preview`                                                       |
| 41901 | `npm run preview:worker` (`wrangler dev --port 41901`)     | `package.json` `preview:worker`; `.github/workflows/deploy-worker.yml`         |
| —     | The benchmarks pick a free port each run                   | `benchmarks/hash-csp.mjs`, `benchmarks/tailwind-integration.mjs` (`listen(0)`) |

`next dev -p` stops with an error when its port is taken. `serve` 14 does not: it silently moves
to a random port (its `--no-port-switching` flag is a no-op), so check the URL it prints.

Lint rules live in [.oxlintrc.json](.oxlintrc.json). Oxlint owns the core, TypeScript, React, React Compiler, and React Hooks checks natively; one unsupported Next.js navigation rule still runs through `@next/eslint-plugin-next` (no native `nextjs/no-location-assign-relative-destination` rule exists yet — see [the Oxlint research](docs/research/oxlint-native-location-assign-rule.md)). ESLint is only a transitive compatibility dependency of that plugin, not the lint runner. Next.js 16.3 defaults production type-checking to the project-local TypeScript 7 CLI; keep `useTypeScriptCli` unset unless a future Next.js upgrade changes that default. See [the compatibility research](docs/research/nextjs-typescript-cli-stability.md).

Node version is pinned in [.nvmrc](.nvmrc) — run `nvm use` to match CI and Cloudflare. The pin
is **Node 26**, an LTS line since v26.13.0; `@types/node` is
held on the matching `26.x` typings line so the compiler cannot promise APIs the runtime lacks.
The `devEngines` policy in [package.json](package.json) rejects `npm install`, `npm ci`, and
`npm run` before they start when the active Node/npm major does not match the pinned toolchain:
Node 26 with npm 11 or 12. Both npm lines write an identical lockfile; npm 11 is what Node 26
bundles, so CI and Cloudflare use it, while npm 12 is accepted locally. Switch runtimes before
dependency work rather than accepting lockfile churn.
See [ADR-0007](docs/adr/0007-node-runtime-pin-tracks-types-node.md) — the pin and the typings move
together, in either direction.

### Testing

There are two test layers: **Vitest + Testing Library** for fast unit/component tests, and **Playwright** for end-to-end browser tests. `npm test` is the Playwright suite, so `npm run test:unit` is the inner loop. There is no `typecheck` script: use `npx tsc --noEmit`.

The directory separates the runners and the suffix decides whether a file runs at all ([ADR-0009](docs/adr/0009-test-suites-share-tests-root.md)). A `.spec.ts` under `tests/unit/` misses Vitest's `include` and is outside Playwright's `testDir`, so it **silently never runs**. A Vitest-style `.test.ts` under `tests/e2e/` is picked up by Playwright's default `testMatch` and fails against a browser.

#### Unit tests (Vitest)

Vitest tests live in [tests/unit/](tests/unit/), mirroring the tested source areas (`tests/unit/app/`, `tests/unit/components/`, `tests/unit/lib/`, `tests/unit/scripts/`); a test for a repo-root file such as [next.config.ts](next.config.ts), or for the static files in `public/`, sits at `tests/unit/` root too (e.g. `tests/unit/next-config.test.ts`, `tests/unit/icons.test.ts`), not in one of those subdirectories. They run in jsdom with [vitest.setup.ts](vitest.setup.ts), except a file that starts with `// @vitest-environment node`, as the Workers runtime test does. Coverage is collected with V8 across `app/`, `components/`, `lib/`, and `scripts/**/*.mjs`, and is **gated at 80%** (statements/branches/functions/lines) in [vitest.config.ts](vitest.config.ts); `app/layout.tsx`, the logic-free `components/sections/index.ts` barrel and the canonical scripts under [Shared skills](#shared-skills), which have their own `node --test` suites, are excluded.

```bash
npm run test:unit        # Run unit tests once
npm run test:unit:watch  # Watch mode
npm run coverage         # Run with V8 coverage (enforces the 80% thresholds)
```

#### End-to-end (Playwright)

The dev server starts automatically — `playwright.config.ts` defines a `webServer` that runs `npm run dev` on `localhost:3200`. Set `PLAYWRIGHT_BASE_URL` to test a deployment, or a server already running, instead.

```bash
npm test              # Run all Playwright tests (alias: npm run test:e2e)
npm run test:ui       # Playwright with interactive UI
npm run test:headed   # Run tests in headed browser
npm run test:debug    # Debug Playwright tests

# Run a single file / test / project
npx playwright test tests/e2e/homepage.spec.ts
npx playwright test --project=chromium
```

E2E specs in [tests/e2e/](tests/e2e/) cover homepage rendering, navigation, theme toggling and persistence across reloads, the mobile menu, SEO metadata, the favicon links and Person JSON-LD, and WCAG 2.1 A/AA accessibility audits for the default page, open mobile disclosure, dark theme, and an interactive state with a leadership practice selected, a strength card flipped and an earlier SAS role selected. The homepage tests follow all five navigation links on desktop and mobile. They verify that keyboard selection changes the email subject, both contact links remain available without JavaScript and “Back to top” returns focus and scroll to the page start. They check that interest cards stay still on hover under reduced motion, that Enter advances the fun fact and that the facts appear without a button when JavaScript is disabled. In print and with JavaScript disabled, they check that all four SAS roles and all nine leadership entries appear without timeline controls or filters. At 375px wide, the homepage test checks for horizontal overflow after fonts load and verifies that the theme toggle measures at least 44 × 44 CSS pixels. Theme tests emulate a light system color scheme so stored user choices and accessible toggle state are deterministic. Locally all five browser/device projects run; **CI runs the desktop Chromium and Mobile Chrome (Pixel 5) projects with one worker**.

## CI/CD

Keep workflow actions pinned to full commit SHAs with version comments. The GitHub Actions
entry in [.github/dependabot.yml](.github/dependabot.yml) maintains their updates.

- **Validation — [.github/workflows/ci.yml](.github/workflows/ci.yml)** — runs on push/PR to `main`, and by hand, with **six** jobs: `Format Check` (`npm run format:check`), `Coverage` (`npm run coverage` — **fails below the 80% thresholds** and uploads a `coverage-report` artifact), `Build & Lint` (`npm run lint` + `npm run build` + accepted compatibility CSP validation in Chromium, uploads the export with its `out/build.json` identity as the `static-site` artifact, kept 7 days for a PR and 90 otherwise), `Playwright Tests` (needs Build & Lint; installs Chromium and runs the desktop Chromium and Mobile Chrome projects with one CI worker), `AI Config Parity` (runs the `node --test` suites of the canonical scripts listed under [Shared skills](#shared-skills) — the workflow step lists each file — then `npm run lint:agents`, which fails on a skill or agent source that would read wrongly in either tool, then `node scripts/check-docs.mjs`, which fails on a broken local link or anchor, or a doc map that misses a document or lists a path that matches nothing, then `npm run sync:agents:check`, which fails on any stale, missing, or orphaned file under `.codex/agents` or `.claude/skills`, a stale marked `shared:` block in this file, stale guard hooks in `.claude/settings.json`, or a malformed `docs/agents/guard.md`, then `node scripts/check-skills.mjs`, which fails when an installed skill differs from `skills-lock.json` or the lock from the install commands under [Shared skills](#shared-skills)), and `Changelog Version` (PRs only; runs [scripts/check-changelog.mjs](scripts/check-changelog.mjs), which fails when a `changelog.d/` fragment is malformed or the branch edits a released section, a `## [Unreleased]` entry or a fragment already on `main` — the name predates [ADR-0013](docs/adr/0013-stamp-changelog-on-tag.md) and stays because the ruleset requires it). **A PR fails CI if formatting drifts — run `npm run format` before committing.**
- **Dependency review — [.github/workflows/dependency-review.yml](.github/workflows/dependency-review.yml)** — on PRs, fails on vulnerable dependency changes.
- **Code scanning — CodeQL default setup** — configured repository-side (Settings → Code security), scanning JavaScript/TypeScript and Actions. There is **no `codeql.yml` on purpose**: an advanced-config workflow conflicts with default setup, so do not add one. Its `CodeQL` check is required to merge even though nothing in the repo declares it.
- **Versioning — [.github/workflows/version.yml](.github/workflows/version.yml)** — on every merge (push) to `main`, runs [scripts/stamp-changelog.mjs](scripts/stamp-changelog.mjs), which turns the `changelog.d/` fragments each untagged merge added (or, with none, its PR title) into its dated [CHANGELOG.md](CHANGELOG.md) section, commits that with `[skip ci]` through the release GitHub App the ruleset lets bypass it, tags the merge commit, and creates a GitHub Release using standard SemVer `v<major>.<minor>.<build>` (e.g. `v1.2.7`) ([ADR-0013](docs/adr/0013-stamp-changelog-on-tag.md)). It computes the build number with [scripts/next-version.mjs](scripts/next-version.mjs). The `package.json` `version` is the major/minor/build floor; for an existing major/minor line the build increments from the highest matching tag, and a new line starts at the floor's own build — bump the floor to `1.2.3` with no `v1.2.*` tags and the first tag on that line is `v1.2.3`, not `v1.2.0`. The floor is a lower bound only, never a record of the current release, so it legitimately sits far behind the latest tag.
- **Deployment — Cloudflare Pages** — builds directly from the repo on push to `main` (build command `npm run build`, output dir `out`, Node version from [.nvmrc](.nvmrc)). No workflow in the repo deploys Pages — CI is a parallel quality gate, not a deploy gate. Its `Cloudflare Pages` check reports on the PR.
- **Worker deployment — [.github/workflows/deploy-worker.yml](.github/workflows/deploy-worker.yml)** — publishes the `static-site` export CI built on `main`, unchanged, to Workers Static Assets for the hosting migration ([jwh3times/holland-vip#363](https://github.com/jwh3times/holland-vip/issues/363)): by itself when CI passes there, or by hand to redeploy or recover a build. An open issue labelled `publishing-paused` holds it. How to pause, resume, redeploy and recover: [docs/agents/merging.md](docs/agents/merging.md#the-worker). It does not touch production: [wrangler.jsonc](wrangler.jsonc) gives the Worker no route, custom domain, binding or script, only its `workers.dev` address. `Choose Build` runs [scripts/publish-gate.mjs](scripts/publish-gate.mjs), which skips an automatic run when a newer build of `main` has passed or the Worker already serves the same output, told by the `fingerprint` that [scripts/build-manifest.mjs](scripts/build-manifest.mjs) puts in `out/build.json`. `Test Export` runs Playwright against the export in the local Workers runtime, without credentials. `Publish & Verify` decides again right before the upload, which uses the credentials of the `caitlyn-production` environment, whose deployment-branch policy must admit only `main` (the workflow's own `main` condition does not bind a copy of it on another branch). [scripts/verify-worker.mjs](scripts/verify-worker.mjs) then fails unless the Worker is published on the `workers.dev` address the `WORKER_URL` repository variable names, serves that exact build there with `noindex` and without analytics, and `caitlyn.holland.vip` does not serve it (or does, once `wrangler.jsonc` routes that domain to the Worker). The CSP evaluator and Playwright run against the deployment last. The `worker-deployment-record` artifact keeps the Worker version and deployment IDs beside the manifest, also when verification fails. A green run is not parity with production: compare the deployment with Caitlyn's baseline as holland-vip's [site parity guide](https://github.com/jwh3times/holland-vip/blob/main/docs/site-parity.md) says. Keep Workers Builds disconnected from this repository.
- **Worker monitor — [.github/workflows/worker-monitor.yml](.github/workflows/worker-monitor.yml)** — daily and by hand on `main`, checks over HTTP and in Chromium that the Worker still serves the build on the last `worker-deployment-record`, with that build's own tests. It holds no credentials and takes turns with the publisher. `smoke.yml` checks the live site.
- **Worker previews — [.github/workflows/worker-preview.yml](.github/workflows/worker-preview.yml)** — when CI passes on one of this repository's own PRs, publishes that run's `static-site` export unchanged as a Worker Preview on `workers.dev`, verifies it, and keeps one PR comment with its links, tested commit and result. For a fork's or Dependabot's PR, a maintainer starts it by hand on `main` with the PR number and the full SHA they reviewed. Everything it runs comes from `main`, never from the PR: a PR's own `wrangler.jsonc` change does not show in its preview, and a PR that adds a file type [scripts/validate-preview-export.mjs](scripts/validate-preview-export.mjs) does not list, or changes the headers together with their check, fails there until the check is on `main`. Previews live on a separate Worker, `caitlyn-holland-vip-preview`, because Cloudflare has no role that may publish a Worker's previews but not deploy it. The `caitlyn-preview` environment holds a token for that Worker alone, and its deployment-branch policy must admit only `main`; [scripts/verify-preview.mjs](scripts/verify-preview.mjs) stops the run if the token reaches the production Worker or Pages. [worker-preview-cleanup.yml](.github/workflows/worker-preview-cleanup.yml) removes a PR's preview when it closes and, daily, any preview without an open PR. It runs on `pull_request_target` with the same credentials, so never check out the PR there. GitHub blocks that trigger on public repositories unless an Actions policy allows it: the policy `Worker Preview Cleanup triggers` (Settings → Actions → Policies) lists this workflow's three triggers, so add a new one there too. Neither workflow is a required check.
- **Post-deploy smoke — [.github/workflows/smoke.yml](.github/workflows/smoke.yml)** — runs on pushes to `main`, daily, and on manual dispatch. Push runs wait for the official Cloudflare Pages check on the exact pushed commit to succeed; daily/manual runs check the live site immediately. `Live-site Smoke` runs [scripts/smoke.mjs](scripts/smoke.mjs) without installing dependencies: homepage and missing-page status/content, significant values in seven security headers (including the accepted compatibility script policy), and HTTP 200 responses from sitemap and robots. The dependent `Live-site CSP Browser` job installs dependencies, builds the route inventory, and runs the hosted compatibility evaluator in Chromium, including the React error boundary and recovery. The evaluator's Node fetches of the hosted pages go through [scripts/fetch-with-retry.mjs](scripts/fetch-with-retry.mjs), which retries only a request that fails at the network level (three attempts in all) and returns any HTTP response at once, so a wrong status or header still fails on the first attempt. Deployment failures, timeouts, and failed checks fail the workflow; this is a post-deploy monitor, not a deployment gate.
- **Required checks** — the `No Push to Main` ruleset requires eight: the six `ci.yml` jobs above,
  `CodeQL`, and `Dependency Review`. `main` is protected; never push to it directly.
- **Merge method** — PRs merge as merge commits; squash and rebase merging are disabled on the
  repository. This is enforced by repository settings, not by anything in this repo. When to merge,
  deleting the branch, and Dependabot's group-PR traps: [docs/agents/merging.md](docs/agents/merging.md).

## Architecture

**Single-page layout.** `app/page.tsx` composes the full page from seven sections (`HeroSection` → `AboutSection` → `SkillsSection` → `ExperienceSection` → `LeadershipSection` → `OffTheClockSection` → `ContactSection`) wrapped by `Navigation` and `Footer`. All sections are in [components/sections/](components/sections/) and exported via [components/sections/index.ts](components/sections/index.ts). [Navigation](components/navigation.tsx) links to `#about`, `#skills`, `#experience`, `#leadership` and `#contact`. The `#off-the-clock` anchor is available by direct link only.

**About.** [AboutSection](components/sections/AboutSection.tsx) renders the biography and education.
Its two client components use keyboard-accessible buttons.
[HowILead](components/sections/HowILead.tsx) lets visitors select one practice at a time and
announces its explanation through a status region. Each ranked [CliftonStrengths](components/sections/CliftonStrengths.tsx)
card flips independently, with no transition under reduced motion. Keep the explanations and
meanings in the same arrays for both views. In print and without JavaScript, [globals.css](app/globals.css)
hides `.about-interactive` and shows all the text in `.about-static`.

**Skills and Experience.** [SkillsSection](components/sections/SkillsSection.tsx) groups the
Toolbox chips into Leadership and Technical lists at `#skills`.
[ExperienceSection](components/sections/ExperienceSection.tsx) renders all role details at
`#experience`. Keep roles newest first and start years unique. The first role is selected by
default and the start year identifies each role. [ExperienceTimeline](components/sections/ExperienceTimeline.tsx)
sizes the radio labels by months in each role, counting the current role through the build month.
“Show all roles” disables the radios and preserves the selection. In print and without JavaScript,
[globals.css](app/globals.css) hides the controls and overrides Tailwind’s `hidden` rule in the
base layer to show every role.

**Leadership.** [LeadershipSection](components/sections/LeadershipSection.tsx) owns the nine
entries in “Where I raise my hand” at `#leadership`. [LeadershipFilters](components/sections/LeadershipFilters.tsx)
uses the same list for the filter counts and the cards. All is selected initially. Visitors can
narrow the list to Communities, Programs or Meredith College. In print and without JavaScript,
[globals.css](app/globals.css) hides the filters and shows every entry.

**Off the clock.** [OffTheClockSection](components/sections/OffTheClockSection.tsx) renders four
first-person interest cards. [FunFacts](components/sections/FunFacts.tsx) shows the first fact
initially. “Tell me something fun” advances through the list, wraps to the first fact and announces
each change through a polite status region. In print and without JavaScript, [globals.css](app/globals.css)
shows all facts together and hides the button. Card tilt and star twinkles run only when visitors
allow motion. Keep family details out, mention Disney and Harry Potter in text only and name a
book only if Caitlyn supplies the title (#373).

**Contact and footer.** [ContactSection](components/sections/ContactSection.tsx) renders
[ContactTopics](components/sections/ContactTopics.tsx) at `#contact`. Exactly one of five topic
buttons reports `aria-pressed="true"`. Its label becomes the URL-encoded email subject, initially
“Just saying hi”. In print and without JavaScript, [globals.css](app/globals.css) hides the picker
and keeps the email and LinkedIn links. The [footer](components/footer.tsx) pairs “xo, Caitlyn”
in Playball with the copyright line. Keep the `#top` target on the root `<html>` element in
[app/layout.tsx](app/layout.tsx) with `tabIndex={-1}` so “Back to top” moves keyboard focus as
well as scrolling.

**Hero.** [HeroSection](components/sections/HeroSection.tsx) owns the two tenure figures and
uses `leadershipCount` from [LeadershipSection](components/sections/LeadershipSection.tsx) for the third.
[HeroWord](components/sections/HeroWord.tsx) advances every four seconds. Focus or a reduced-motion
preference pauses rotation while keeping manual activation available. With JavaScript disabled,
CSS shows all descriptors together and hides the button. Keep the homepage visible without
JavaScript when changing loading boundaries. [Homepage tests](tests/e2e/homepage.spec.ts) cover
both reduced motion and disabled JavaScript.

**Static-export constraints:** no API routes or `getServerSideProps`; images are `unoptimized` ([next.config.ts](next.config.ts)); all routes must be known at build time; no runtime environment variables. `next.config.ts` has no `headers()` block (ignored by static export anyway).

**Security headers:** [public/\_headers](public/_headers) is copied unchanged by `next build`.
`npm run build` then runs [scripts/validate-export-headers.mjs](scripts/validate-export-headers.mjs)
to check that `out/_headers` matches the source, the homepage and 404 exports exist, and the
security baseline and Cloudflare's 2,000-character line limit hold; it does not rewrite headers.
That baseline is `validateSecurityHeaders` in [scripts/smoke.mjs](scripts/smoke.mjs), shared with the
live-site check. It rejects a CSP directive the policy does not declare, so a CSP change goes in
both files. The validator also requires exactly one rule after the site-wide one: `noindex` on
`workers.dev`, which never matches the site's own domain. A rule cannot tell a page from a 404, so a
header set for a path also reaches the error page there.
[public/\_redirects](public/_redirects) holds the redirects Pages gives by itself, which Workers
Static Assets would answer with a temporary 307; a new page needs its own set.
[tests/unit/worker-hosting.test.ts](tests/unit/worker-hosting.test.ts) serves both files with
`wrangler.jsonc` in the real Workers runtime.
Script `unsafe-inline` is an accepted CSP limitation for Next.js bootstrap/hydration,
the next-themes pre-paint initializer, and Cloudflare JavaScript Detections, aligned with
holland.vip's accepted compatibility policy. The Analytics script host and beacon connections
are explicitly allowed; `base-uri 'self'`, `object-src 'none'`, `form-action 'none'`, and
framing restrictions remain. Inline styles remain allowed for theme transitions.
Static export does not force this exception: hashes are feasible but conflict with changing
edge scripts. Revisit stronger script policy for both sites together; generic CSP advice alone
does not justify a runtime server or per-request nonces.

Before changing the script CSP, read the [hash-policy evaluation](docs/research/static-export-hash-csp.md)
for measured browser compatibility and Cloudflare acceptance criteria. After building, run
`npm run benchmark:csp -- --policy=compatibility` to validate the accepted policy in Chromium,
Firefox, and WebKit, including error-boundary recovery; CI selects this mode with Chromium.
Add `--url=<url>` to check a hosted deployment of the same routes. The benchmark's default
remains the experimental hash policy, not the production policy; `--preview-output=<directory>`
prepares a separate hash-policy preview export. Retain the benchmark and research when changing
the production policy.

**Theme system:** `next-themes` drives dark/light mode behind the public interface in [components/theme-provider.tsx](components/theme-provider.tsx). Its children-only `Theme` provider owns the fixed `next-themes` configuration and wraps the app in [app/layout.tsx](app/layout.tsx) (with `suppressHydrationWarning` on `<html>`); theme-aware controls consume `useThemeToggle()` instead of importing `next-themes` directly. The hook centralizes the `useSyncExternalStore` mounted guard and returns `{ mounted, isDark, toggle }` — consumers must render server-matching fallback UI until `mounted` is true because `next-themes` reads `localStorage` client-side only.

**Styling conventions:**

- Tailwind v4 (`@import "tailwindcss"` syntax, not the v3 `@tailwind` directives)
- Tailwind's `dark` variant is class-based via `@custom-variant` in `globals.css`, matching the
  `.dark` class managed by `next-themes`; keep theme and utility configuration in CSS.
- **Tailwind integration changes:** read the compatibility analysis, benchmark method, and recorded
  results in [docs/research/tailwind-webpack-nextjs-benchmark.md](docs/research/tailwind-webpack-nextjs-benchmark.md), then retain the regression coverage in [tests/unit/tailwind-config.test.ts](tests/unit/tailwind-config.test.ts).
- [app/globals.css](app/globals.css) defines the Amethyst & Gold theme tokens for light and dark mode.
  Pair each fill with its foreground (`bg-accent` with `text-on-accent`, `bg-gold` with `text-on-gold`
  for the theme toggle and interest icons, `bg-band` with `text-on-band` for the hero figures and footer). Skill badges use `bg-soft text-accent`.
  Keep the light and dark `themeColor` values in [app/layout.tsx](app/layout.tsx) aligned with `--background`.
- The layout loads Jost for body copy, Playball for the name and section titles (`font-display`),
  and Poppins for navigation, buttons and labels (`font-ui`). Use `section-title` for section headings
  and `section-label` for uppercase labels.
- Use `motion-safe:` for hover scaling. The reduced-motion rule in `globals.css` neutralizes
  animations and transitions and turns off smooth scrolling.
- Always compose class names with the `cn()` helper from [lib/utils.ts](lib/utils.ts) (`clsx` + `tailwind-merge`) — no raw string concatenation.
- Icons: `lucide-react` for UI icons.

## Development Patterns

- New reusable primitives go in `components/ui/`; new page sections go in `components/sections/` and are re-exported from the index barrel.
- Use [components/ui/button.tsx](components/ui/button.tsx) `CtaLink` for CTA navigation (`tone`: `primary`/`secondary`; `size`: `md`/`lg`) and `Button` for button actions. The variant composer is internal; gradient `Button` variants must be paired with `cta`/`ctaLg` sizes.
- Use `"use client"` only where client interactivity is needed.
- Use the semantic CSS-variable classes — never hardcode colors.
- A throwaway route is not throwaway. Cloudflare Pages deploys `out/` on every push to `main` ([ADR-0001](docs/adr/0001-static-export-cloudflare-pages.md)), so a `/prototype` route merged to `main` is live on the public site, and gating its switcher on `NODE_ENV` hides the bar, not the page. Prefer changing an existing page. A separate page stays on its `prototype/<name>` branch, never merged: promote the winning variant into a real route instead. This repo is npm-only, so a prototype starts with `npm run <name>`.
- Unit-test coverage is gated at 80% in CI, so new components generally need a matching test under `tests/unit/` (mirroring the source path).
- Shared profile facts (`name`, `siteUrl`, `description`, `tagline`, `bio`) live in [lib/profile.ts](lib/profile.ts) and feed metadata, the sitemap, and repeated page copy: the Hero shows the `tagline` and About the `bio`. Experience, skills, education, CliftonStrengths, the leadership record, email, and LinkedIn stay local to their owning sections. [public/manifest.json](public/manifest.json) remains static, with its duplicated profile fields kept aligned by [tests/unit/lib/profile.test.ts](tests/unit/lib/profile.test.ts).
- Site metadata lives in the [app/layout.tsx](app/layout.tsx) `Metadata` export. The layout also
  embeds the static, script-safe Person JSON-LD serialized by
  [lib/structured-data.ts](lib/structured-data.ts); its professional facts must stay aligned with
  the published page copy. Unit tests cover the serializer, and the SEO Playwright spec asserts
  the rendered metadata and structured-data script.
- The site's professional copy follows Caitlyn's résumé (#347), with two exceptions the owner set. It leaves out
  employer-internal figures (hour counts, cost percentages, initiative counts) and SAS-internal
  shorthand. It never publishes her phone number, work email or city, on the page or in the
  JSON-LD. Keep the personal email and LinkedIn links in `ContactTopics`.
- The site icons live in `public/`. [public/icon.svg](public/icon.svg) is the source mark, and
  `favicon.ico`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` and
  `apple-touch-icon.png` were generated from it once and committed: no script or build step
  regenerates them, so a change to the SVG means regenerating and committing the rasters too.
  [public/manifest.json](public/manifest.json) and the `Metadata.icons` export declare them, and
  [tests/unit/icons.test.ts](tests/unit/icons.test.ts) holds each declaration to its file's size
  and a single purpose, and the apple-touch and maskable icons to opaque PNGs.

## Agent configuration & docs automation

This repo supports multiple AI coding tools from a **single source of truth**, so each fact
is edited once:

- **Shared project guidance** lives in this file, `AGENTS.md`. Claude Code reads it through an
  `@AGENTS.md` import in [CLAUDE.md](CLAUDE.md); other tools read `AGENTS.md` directly.
- **Skills** are installed under **`.agents/skills/<name>/`** and mirrored to
  `.claude/skills/<name>/` by `npm run sync:agents`. The **whole skill directory** is mirrored —
  `SKILL.md` plus every auxiliary file (`agents/openai.yaml`, `scripts/*.sh`, reference
  docs) — so all of it is covered by drift detection. All of them install and are never edited
  here: the ones [Shared skills](#shared-skills) lists from
  [`jwh3times/skills`](https://github.com/jwh3times/skills)
  ([ADR-0011](docs/adr/0011-shared-skills-install-from-jwh3times-skills.md)), and the rest from one
  pinned [`mattpocock/skills`](https://github.com/mattpocock/skills) snapshot
  ([ADR-0012](docs/adr/0012-third-party-skills-install-from-one-pinned-snapshot.md)); see
  [Shared skills](#shared-skills). [skills-lock.json](skills-lock.json) records each one, and
  `scripts/check-skills.mjs` holds the installed copies to it.
- **Agents** go the other way: authored under **`.claude/agents/*.md`** and generated into
  `.codex/agents/*.toml` by the same command. This direction is `.claude`-first because it is
  a format conversion (markdown + YAML frontmatter → TOML), not a copy. None is authored today —
  the last, `docs-updater`, became a skill under ADR-0011 — but the sync converts any that are
  added.

Never edit a generated file — that means anything under **`.claude/skills/`** or
**`.codex/agents/`**. Re-install or edit the source, then run `npm run sync:agents`
([scripts/sync-agents.mjs](scripts/sync-agents.mjs)). Each
mirrored `SKILL.md` and each Codex TOML carries a `# GENERATED — do not edit.` banner naming its
source; every other skill file is copied byte-for-byte and drift-checked by content. The sync
also **prunes** mirrors whose source is gone (in both generated trees), so deleting a skill from
`.agents/` removes its `.claude/` copy. The generator, the neutrality lint (`npm run lint:agents`) and the other canonical scripts (see
[Shared skills](#shared-skills)), `.agents/skills/` and the generated trees are in `.prettierignore`
so formatting cannot drift them.
The one exception is [.codex/config.toml](.codex/config.toml) — hand-authored Codex
configuration with no generating source, safe to edit directly. Two of the `AI Config Parity` CI
job's steps ([CI/CD](#cicd) lists them all) guard the generated trees: `npm run sync:agents:check`
fails if any mirror differs from what is committed, and `node scripts/check-skills.mjs` if any
installed skill differs from its lock.

### Next.js agent rules — auto-generation is off

`next dev` writes managed blocks into `AGENTS.md`: from Next.js 16.3 an agent-rules block —
delimited by HTML comments named `BEGIN:nextjs-agent-rules` / `END:nextjs-agent-rules` — and from
16.4 a second, independent upgrade-reminder block (`BEGIN:nextjs-agent-upgrade` /
`END:nextjs-agent-upgrade`). On 16.5 it re-synchronizes both on every startup, coding agent in the
environment or not, unless the config turns them off. **This repo opts out of both** in
[next.config.ts](next.config.ts): `agentRules: false` for the first — see
[ADR-0008](docs/adr/0008-nextjs-agent-rules-opt-out.md) — and `experimental.agentUpgrade: false`
for the second, which also silences the CLI's upgrade reminders — see
[ADR-0014](docs/adr/0014-nextjs-upgrade-reminder-block-opt-out.md). Apart from the marked
`shared:` blocks `scripts/sync-agents.mjs` writes, `AGENTS.md` stays hand-authored, so no unrelated
diff picks up a dirty `AGENTS.md`.
Do not remove either flag, and do not commit either block if you see it — restore the flag instead.
[tests/unit/next-config.test.ts](tests/unit/next-config.test.ts) guards both halves of that, for
each block.

Note what the opt-outs do **not** touch: `npm run sync:agents` and the `AI Config Parity` CI
job cover `.agents/`, `.claude/skills/`, `.codex/agents/` and the marked `shared:` blocks here.
Beyond those blocks and their markers, the job reads the rest of `AGENTS.md` only in its docs
check, for its local links, anchors and headings, never for its prose. So either block could fail the job only by adding a broken link, and in
practice it was never a parity failure — only a dirty working tree.

The agent-rules block's actual advice is worth keeping, so it lives here by hand instead (the
upgrade block's only asks agents to follow the reminders the opt-out turns off):

> **Next.js 16 differs from most training data.** Before writing Next.js code, read the relevant
> guide under `node_modules/next/dist/docs/` (mirrors the structure of nextjs.org/docs, and is
> version-matched to the installed `next`). Heed deprecation notices. Appending `.md` to any
> nextjs.org/docs URL returns the same content over the network.

The `docs-updater` skill keeps the docs in line with the code, following the documents and
triggers in [docs/agents/docs.md](docs/agents/docs.md). Docs are refreshed when you **ship a
branch**: the `open-pr` skill runs `docs-updater` (scoped to the branch diff) as part of opening a PR
— alongside evaluating whether the changes warrant a major, minor, or standard build-number
release, adjusting the package-version floor when needed, writing the branch's changelog entries to
its own `changelog.d/` fragment (never to [CHANGELOG.md](CHANGELOG.md), which `version.yml` stamps
after the merge), filing the branch's human follow-ups, running the fast checks listed in
[docs/agents/open-pr.md](docs/agents/open-pr.md), and pushing. `end-session` runs it too, on the
session's work. Say "ship it" when a branch is ready for review. The `Changelog Version` CI job
then verifies the fragment and that no released section changed. `open-pr` uses GitHub MCP
operations when `gh` is unavailable, so remote agents follow the same workflow and completion
criteria rather than skipping GitHub work.

## Agent skills

### Shared skills

<!-- shared:shared-skills -->

`end-session`, `handoff`, `lets-go`, `open-pr`, `land`, `dependabot`, `docs-updater`, `what-next`,
`test-prover`, `ci-triage`, `records-audit`, `memory-audit`, `deliver` and `tldr` install from
`jwh3times/skills`. Never edit them here. Reinstalling overwrites a local edit.
A fix goes upstream, and what they need to know about this repository goes in the settings files
under `docs/agents/`. Most skills propose missing settings on first run. To opt in to `deliver`,
the maintainer must write both held-path lists and allow runs in the merging guide on `main`.
See `.agents/skills/deliver/settings/delivery.md`.

The other shared skills come from one `mattpocock/skills` snapshot, pinned by commit: v1.3.2 plus
the unreleased upstream commits up to `4cf254eb8a`. It is the same in every repository, and its
skills are never edited here either: what they need to know goes in this file or `docs/agents/`.
Moving to a newer snapshot is a change in `jwh3times/skills`. Keep
`.agents/skills/` out of every formatter: `scripts/check-skills.mjs` fails when an installed copy
differs from `skills-lock.json`, or the lock from these commands.

Re-running the install is the update; never run `npx skills update`, which leaves `.claude/skills/`
linked to its source instead of copied:

```bash
npx skills add jwh3times/skills -s end-session -s handoff -s lets-go -s open-pr -s land -s dependabot -s docs-updater -s what-next -s test-prover -s ci-triage -s records-audit -s memory-audit -s deliver -s tldr -a codex --copy -y
npx skills add mattpocock/skills#4cf254eb8ad1036500595515332f8b3030c25cce \
  -s ask-matt -s code-review -s codebase-design -s diagnosing-bugs -s domain-modeling -s grill-me \
  -s grill-with-docs -s grilling -s implement -s improve-codebase-architecture -s prototype \
  -s research -s setup-matt-pocock-skills -s tdd -s teach -s to-questionnaire -s to-spec \
  -s to-tickets -s triage -s wait-what -s wayfinder -s wizard -s writing-for-agents \
  -a codex --copy -y
node scripts/sync-agents.mjs
```

`scripts/sync-agents.mjs`, `lint-agent-neutrality.mjs`, `check-docs.mjs`, `check-skills.mjs`,
`guard.mjs`, and `sync-main.mjs`, `next-version.mjs`, `check-changelog.mjs` and
`stamp-changelog.mjs` where this repository carries them, are canonical in `jwh3times/skills` with
their tests: fix them there, then copy them here.
`sync-agents.mjs` also writes the marked blocks in this file: change them in `jwh3times/skills`, not
here. It registers `guard.mjs` in `.claude/settings.json` and `.codex/hooks.json` to stop commands and
edits these rules forbid. In Codex, review and trust the entry in `/hooks` after installation and
whenever the entry changes. Codex skips untrusted hooks and lets `ask` through. This repository's
own additions go in `docs/agents/guard.md`.

<!-- /shared:shared-skills -->

### Development flow

<!-- shared:development-flow -->

The flow skills are this repository's binding process for changing code. Read
`.agents/skills/open-pr/settings/dev-flow.md` (the routing, exemptions and issue linking) and
`docs/agents/dev-flow.md` (what this repository adds) before the first edit of a change, and
whenever no ready issue exists. `/ask-matt` maps the flow itself.

- **The gate.** Every code edit starts from a ready issue: an open `ready-for-agent` issue whose
  body is a `/to-spec` spec, a `/to-tickets` ticket or a Filing drift record (labelled
  `documentation`, with `## What's wrong`, `## What's needed` and `## Done when`), or that carries a
  `/triage` brief, or a `bug` issue worked through `/diagnosing-bugs`, which needs the number and
  no spec. With none, stop before the first edit and route the user. Reading code, running tests
  and answering questions need no issue.
- **Private work.** A ready issue in the private tracker counts. Its number stays out of the branch,
  the PR, commits and public issues, and it is closed by hand after the merge.
- **The human starts every phase.** `/wayfinder`, `/grill-with-docs`, `/to-spec`, `/to-tickets`,
  `/implement` and `/triage` stay user-invoked. At a phase boundary, name the next command, say in
  one line why, and wait. Inside a phase, use `/tdd`, `/code-review`, `/diagnosing-bugs`,
  `/domain-modeling`, `/codebase-design`, `/prototype` and `/research` whenever they fit. One
  exception, where `/deliver` is installed: a user who types it starts a delivery run, which takes
  the tickets on its list, and only those, from `/implement` to `/land` without stopping. No agent
  starts one.
- **Exempt from the gate:** dependency bumps, changes touching only docs and agent config, release
  prep, and an explicit user waiver recorded in the PR body as `Flow waived by the user: <reason>`.
- **Linking.** Branches are `<type>/<issue#>-<slug>`; the PR body opens with `Closes #N` or
  `Part of #N`.
- **The flow ends at `/open-pr`.** `/implement` stops at a commit; `/open-pr` refreshes the docs,
  writes the changelog and the PR body, and opens the PR (Claude Code's built-in `/ship` is a
  different command, outside this flow). When the user says to merge it, `/land` merges it
  and confirms its release. `/dependabot` reviews the open Dependabot PRs and hands the ones the
  user names to `/land`; nothing merges a Dependabot PR on its own. `/ask-matt` also routes to
  `/pr`, `/retro` and `/implement-spec`, which are not installed here.
- **Tests are proven, reds are read.** Before `/implement` commits a change that adds or changes
  tests, and in `/code-review`, run `/test-prover`: in a scratch worktree it reverts the fix and
  breaks its guards, and every new test must go red. `/open-pr` runs it too. `/land` and
  `/dependabot` read a red check with `/ci-triage`, which never re-runs anything.
  `/records-audit` checks the board, the trackers, the follow-up wiki and the changelog against
  each other; run it weekly, and `/what-next` says when it is due.
- **`/handoff` is the shared skill.** It parks the session for the next one, on either machine or
  harness, closes it out with `/end-session`, and `/lets-go` resumes it. It does not write the
  portable file `/ask-matt` describes, so a `/prototype` detour stays in the session or uses a
  branch.
- **A wizard is not the record.** A step only a human can take follows the `## Procedure` in
  `.agents/skills/open-pr/settings/human-follow-up.md`, whose instructions stand without the script.
- **Research goes where it is safe to keep.** `/research` findings that would expose private
  material go to the private companion, where there is one, never to an ignored folder with no
  repository behind it. Details of an unpublished vulnerability are a draft advisory, never a
  research file.

<!-- /shared:development-flow -->

### Secret-file prevention

Before publishing changes, adding environment templates, or reviewing repositories for
credentials, follow [docs/agents/secret-prevention.md](docs/agents/secret-prevention.md). It covers
sanitized template exceptions, manual local scanning, and the limits of ignore rules.

### Private workspace and cross-device recovery

When handling private working documents, ignored project knowledge, credential recovery, or
cross-device setup, read [docs/agents/private-workspace.md](docs/agents/private-workspace.md).
For recovery verification, use `npm run bootstrap:private -- --verify` with an independently
retrieved locator as described there; ordinary bootstrap leaves existing checkouts unverified.
`private/` is a separate private Git repository; keep its contents out of public outputs and the
outer repository's history. The reasoning is [ADR-0010](docs/adr/0010-private-workspace-is-a-separate-repository.md).

### Ending a session

`/end-session` is the close-out counterpart to `/open-pr`: it flushes what a session learned into
the per-project memory files, the private companion repository at `private/`, and GitHub issues, then
tidies the local workspace — files and artifacts, and, once the checkout is clean, the branches
themselves: returning to an up-to-date `main` (a `--ff-only` pull) and deleting local branches
already merged there, leaving pushed-but-unmerged branches alone. It records and tidies only: ordinary repository commits and PRs still go through `open-pr`.
Publishing required human follow-up instructions to the separate private wiki is its explicit
commit/push exception, alongside the local `main` fast-forward. Source:
[.agents/skills/end-session/SKILL.md](.agents/skills/end-session/SKILL.md). It is
model-invocable so `/handoff` can run it as its final step.

### Cross-device handoffs

`/handoff` parks a session for the owner's other machine. It alerts on work not merged to
`main`, writes the handoff document to the Handoffs folder, registers it in the shared
`handoff_map.json` through `.agents/skills/handoff/handoff-map.mjs`, and then runs
`/end-session`. `/lets-go` claims this repository's active handoff from the map, sets its entry
back to `null`, updates the checkout, and continues the work. How the folder reaches each machine —
a synced Proton Drive folder, or a local mirror moved by the `proton-drive` CLI — is that machine's
`~/.config/handoffs/config`, which the skills propose on first run
(`.agents/skills/handoff/machine-config.md`). This repository's map key is in
[docs/agents/handoffs.md](docs/agents/handoffs.md).

### Issue tracker

GitHub is the only tracker: this repo's Issues, the private
[project board](https://github.com/users/jwh3times/projects/9) that views them and the private
companion's issues together, and draft security advisories for unpublished vulnerabilities. Each
live action has exactly one canonical issue, and **no Markdown file in either repository is a
backlog, a roadmap, or a status report** — anything that would need editing to stay true as work
progresses belongs on an issue. The private wiki `human-todo` page is the required exception for linked
human follow-up instructions; issue status remains canonical. `docs/research/` is for standing research that backs a live
decision, never an assessment of what work remains.

Work them through the `gh` CLI (or the GitHub MCP tools where `gh` is unavailable). The
destination table, the board's Status/Gate/Area fields, the conventions, the triage label vocabulary
(`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), and the
sub-issue/blocking mechanics are all in `docs/agents/issue-tracker.md`.

**Required human follow-ups:** Before reporting completed work, shipping, or ending a session,
record every remaining required human action as a private companion follow-up issue, label it
`ready-for-human`, add it to the shared private board, and publish linked step-by-step instructions
in the private wiki `human-todo` page. Follow the creation, deduplication, confidentiality, and
publication criteria in the procedure [docs/agents/human-follow-up.md](docs/agents/human-follow-up.md)
points to. This is standing authorization to record and publish those follow-ups without another confirmation.

### Domain docs

Single-context — one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

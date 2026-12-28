# Caitlyn Holland — Personal Website

Personal website for Caitlyn Holland, live at **[caitlyn.holland.vip](https://caitlyn.holland.vip)**.

A single-page site (Hero → About → Skills → Experience → Leadership → Off the clock → Contact) built as a fully static export — no backend, no API routes, no server components at runtime. Everything is pre-rendered to HTML and served from the edge.

## Tech stack

- **[Next.js 16](https://nextjs.org/)** (App Router, `output: "export"` static export)
- **[React 19](https://react.dev/)** + **TypeScript 7** (`strict`)
- **[Tailwind CSS v4](https://tailwindcss.com/)** with semantic CSS custom-property theme tokens and utilities, compiled through Next.js/Turbopack by `@tailwindcss/webpack`
- **[next-themes](https://github.com/pacocoursey/next-themes)** for dark/light mode (system default)
- **[lucide-react](https://lucide.dev/)** icons
- Tooling: **Oxlint** (native React/TypeScript rules plus one Next.js compatibility bridge) · **Prettier** · **Vitest** (unit) · **Playwright** (e2e)
- Hosting: **Cloudflare Pages**

## Getting started

Requires **Node 26** and **npm 11 or 12**. The repository's `devEngines` policy rejects npm commands
under a different major-version toolchain so an older npm cannot silently rewrite lockfile
metadata; see [`.nvmrc`](.nvmrc) and
[`package.json`](package.json).

Allow access to Google Fonts during a clean build. The layout uses `next/font/google` to download
the fonts at build time and serve them from the static export.

```bash
nvm use          # or install Node 26 (bundled npm 11; npm 12 also accepted)
npm ci           # install exact dependencies
npm run dev      # start the dev server at http://localhost:3200
```

## Commands

| Command                                           | Description                                                                                                                       |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                     | Start the dev server at <http://localhost:3200>                                                                                   |
| `npm run build`                                   | Production build → static export in `./out`                                                                                       |
| `npm run preview`                                 | Serve a completed `./out` export at <http://localhost:41900> (run `npm run build` first)                                          |
| `npm run preview:worker`                          | Serve `./out` in the local Workers runtime, with its headers and redirects, at <http://localhost:41901> (build first)             |
| `npm run benchmark:tailwind -- --variant=<label>` | Measure Tailwind build/dev performance; see the [method and recorded results](docs/research/tailwind-webpack-nextjs-benchmark.md) |
| `npm run lint`                                    | Oxlint                                                                                                                            |
| `npm run lint:fix`                                | Oxlint with safe autofixes                                                                                                        |
| `npm run format`                                  | Prettier write                                                                                                                    |
| `npm run format:check`                            | Prettier check (used in CI)                                                                                                       |
| `npm run sync:agents`                             | Regenerate the AI-tool config mirrors                                                                                             |
| `npm run sync:agents:check`                       | Verify the AI-tool config mirrors without writing (used in CI)                                                                    |
| `npm run lint:agents`                             | Lint the skill and agent sources for tool neutrality (used in CI)                                                                 |
| `npm run sync:main`                               | Switch the public and optional private repositories to `main` and fast-forward from `origin/main`                                 |
| `npm run bootstrap:private`                       | Install the optional private companion; see the [owner recovery runbook](docs/agents/private-workspace.md)                        |
| `npm run test:unit`                               | Vitest unit/component tests                                                                                                       |
| `npm run coverage`                                | Vitest with coverage (fails below 80%)                                                                                            |
| `npm test`                                        | Playwright e2e tests (auto-starts the dev server)                                                                                 |
| `npm run test:ui`                                 | Playwright interactive UI                                                                                                         |

Run a single e2e file or a single browser project:

```bash
npx playwright test tests/e2e/homepage.spec.ts
npx playwright test --project=chromium
```

To inspect the production export locally, run `npm run build` and then `npm run preview`.
Preview uses the local `serve` dependency installed by `npm ci` from the lockfile. The
preview server serves static content only; it does not apply Cloudflare's `out/_headers`.
`npm run preview:worker` serves the same export in the local Workers runtime, which does.
The post-deploy smoke workflow remains the source of truth for deployed-header validation.

To validate the accepted script policy, run `npm run benchmark:csp -- --policy=compatibility`
after building. It checks the policy and exercises Chromium, Firefox, and WebKit, including
the React error boundary and recovery. Add `--url=<url>` to test a hosted deployment of the same
routes. Without `--policy=compatibility`, the benchmark evaluates the experimental hash policy;
`--preview-output=<directory>` prepares a separate hash-policy preview export. See the
[CSP measurements and hosting constraints](docs/research/static-export-hash-csp.md).

## Project structure

```text
app/          App Router: layout, page, globals.css, error / not-found
components/   Navigation, Footer, mode-toggle, theme-provider
  sections/   HeroSection (with HeroWord), AboutSection (with HowILead and CliftonStrengths),
              SkillsSection (Toolbox), ExperienceSection (with ExperienceTimeline),
              LeadershipSection (with LeadershipFilters), OffTheClockSection (with FunFacts),
              ContactSection (with ContactTopics)
  ui/         button and CTA link primitives
lib/          shared profile facts, Person structured data, utils (cn helper)
public/       _headers, _redirects, manifest, robots, icons
tests/        Test suites
  unit/       Vitest unit/component tests (mirrors the source tree)
  e2e/        Playwright end-to-end specs
```

## Testing

Two disjoint suites:

- **Unit / component** — Vitest + Testing Library + jsdom in [`tests/unit/`](tests/unit/). An **80% coverage gate** (lines/functions/branches/statements) is enforced and blocks merges.
- **End-to-end** — Playwright in [`tests/e2e/`](tests/e2e/), covering homepage rendering, navigation, theme toggle and persistence across reloads, mobile menu, SEO metadata and Person JSON-LD, and WCAG 2.1 A/AA accessibility audits for the default page, open mobile disclosure, dark theme, and an interactive state with a leadership practice selected, a strength card flipped and an earlier SAS role selected. The homepage tests follow all five navigation links on desktop and mobile. They verify that keyboard selection changes the email subject, both contact links remain available without JavaScript and “Back to top” returns focus and scroll to the page start. They check that interest cards stay still on hover under reduced motion, that Enter advances the fun fact and that the facts appear without a button when JavaScript is disabled. In print and with JavaScript disabled, they check that all four SAS roles and all nine leadership entries appear without timeline controls or filters. Theme tests use a deterministic light system color scheme and verify the restored theme and accessible toggle state. CI runs the desktop Chromium and Mobile Chrome (Pixel 5) projects with one worker; locally all five browser/device projects run.

## Deployment

Cloudflare Pages builds from the repo on every push to `main` (build command `npm run build`, output dir `out`, Node version from `.nvmrc`). Next.js copies [`public/_headers`](public/_headers) unchanged into the export. [`scripts/validate-export-headers.mjs`](scripts/validate-export-headers.mjs) then checks the exact copy, homepage and 404 exports, security baseline, the `noindex` rule for `workers.dev`, and Cloudflare's 2,000-character header-line limit without rewriting headers.

The script CSP accepts `unsafe-inline` as a documented compatibility tradeoff for Next.js
bootstrap/hydration, the next-themes pre-paint initializer, and Cloudflare JavaScript Detections,
aligned with holland.vip's accepted policy. Cloudflare Analytics script and connection origins
are explicitly allowed. This does not prevent arbitrary inline-script execution; static export
does not make the exception inevitable. Hashes remain a researched alternative, but changing
edge scripts conflict with them. Stronger script policy should be revisited for both sites
together. The policy retains base-URI, object, form, and framing restrictions; inline styles
remain allowed for theme transitions.

[`deploy-worker.yml`](.github/workflows/deploy-worker.yml) publishes the export CI built on `main` to Workers Static Assets at a `workers.dev` address only; Cloudflare Pages keeps serving the live site. It runs by itself when CI passes on `main`, and by hand to redeploy the newest build or recover an earlier one. An open issue labelled `publishing-paused` holds it; see [The Worker](docs/agents/merging.md#the-worker) for how to pause, resume, redeploy and recover. [`worker-monitor.yml`](.github/workflows/worker-monitor.yml) checks daily that the Worker still serves the last published build.

[`worker-preview.yml`](.github/workflows/worker-preview.yml) publishes the export CI built for a pull request as a preview on `workers.dev`, on a Worker separate from the one above, and links it in a comment on the pull request. For a fork or Dependabot, a maintainer starts it by hand after reviewing the commit. [`worker-preview-cleanup.yml`](.github/workflows/worker-preview-cleanup.yml) removes the preview when the pull request closes.

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) validates format, coverage, build/lint, the accepted compatibility CSP in Chromium, e2e, and AI-tool config parity on every PR, plus (PR-only) that the branch's `changelog.d/` fragments parse and it changes no released [`CHANGELOG.md`](CHANGELOG.md) section. CodeQL scans JavaScript/TypeScript and Actions through GitHub's default setup, which is why there is no `codeql.yml` in the repo. A separate [post-deploy smoke workflow](.github/workflows/smoke.yml) validates the live homepage and a missing-page response, significant security-header values on both (including the accepted compatibility policy), and HTTP 200 responses from sitemap and robots. Its dependent browser job installs dependencies, builds the route inventory, and checks the hosted policy and error recovery in Chromium. It runs daily and manually, and on pushes to `main` after the official Cloudflare Pages check succeeds for that commit. This monitors a completed deployment; it does not gate deployment.

The deployed-site checker can also be run directly with `node scripts/smoke.mjs`; it uses only
Node built-ins and requires no dependency install. When changing header policy or deployment
monitoring, keep the acceptance rules and fixtures in
[`tests/unit/scripts/smoke.test.ts`](tests/unit/scripts/smoke.test.ts) aligned.

Every merge to `main` is also tagged and published as a GitHub Release by
[`version.yml`](.github/workflows/version.yml) using `v<major>.<minor>.<build>`
SemVer tags. Build values auto-increment per major/minor line, and a new line
starts at whatever build the `package.json` floor names. Each branch writes its
changelog entries to a `changelog.d/` fragment, which the workflow stamps into
[`CHANGELOG.md`](CHANGELOG.md) under the version its merge mints.

## Contributing

Bug reports, accessibility fixes, and small improvements are welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and local checks. By participating you agree to
the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately per
[SECURITY.md](SECURITY.md). Developer conventions live in [AGENTS.md](AGENTS.md) (Claude Code reads them via an `@AGENTS.md` import in [CLAUDE.md](CLAUDE.md)).

## Owner recovery

Authorized maintainers setting up another computer should follow the public-safe
[private workspace recovery runbook](docs/agents/private-workspace.md). Repository locators and
credentials are retrieved from 1Password and are not recorded here.

During recovery, use `npm run bootstrap:private -- --verify` with the trusted URL or 1Password
locator described in the runbook to check an existing companion without changing it. Ordinary
bootstrap leaves existing checkouts alone without verifying their identity or visibility.

## License

[MIT](LICENSE) © Caitlyn Holland

# Test proof

How `test-prover` runs one test on its own here, and how it tells a run that tested nothing from a
pass.

## Test commands

- repo root: Vitest unit and component tests, `tests/unit/**/*.test.{ts,tsx}` (the `include` in
  `vitest.config.ts`; a `.spec.ts` there never runs).
  - One file: `npx vitest run <file>`; one test by name: `npx vitest run <file> -t "<name>"`.
  - The count is Vitest's `Tests  N passed (N)` line, which `mutate.mjs` reads already.
  - The scratch worktree links `node_modules`.
- repo root: `scripts/*.test.mjs`, node's built-in test runner (the canonical scripts' suites).
  - One file: `node --test <file>`; one test by name:
    `node --test --test-name-pattern="<name>" <file>`, with `<name>` regex-escaped.
  - The count is node's `ℹ tests N` line, which `mutate.mjs` reads already.
  - The scratch worktree links `node_modules`.
- repo root: Playwright, `tests/e2e/*.spec.ts`.
  - In the scratch worktree, one test by name is the command below; drop `-g "<name>"` for one
    file. Each run builds the static export with webpack, serves `out/` on port 3000, runs
    Playwright with `CI` unset so `reuseExistingServer` in `playwright.config.ts` reuses that
    server instead of starting `npm run dev`, and stops the server when it exits:

    ```bash
    if curl -s -o /dev/null http://localhost:3000/; then echo "port 3000 is in use" >&2; exit 1; fi; npx next build --webpack > /dev/null && { node node_modules/serve/build/main.js out -l 3000 > /dev/null 2>&1 & s=$!; trap "kill $s" EXIT; until curl -s -o /dev/null http://localhost:3000/; do sleep 1; done; env -u CI npx playwright test <file> --project=chromium -g "<name>"; }
    ```

  - The count is Playwright's `Running N test using` line, which `mutate.mjs` reads already. A
    `red` run with no count never reached Playwright (port 3000 in use, or the build failed) and
    proves nothing.
  - The scratch worktree links `node_modules`. Neither `next dev` nor a Turbopack `next build` runs
    on a linked `node_modules`, which is why the command builds with webpack; the build runs on
    every call, so a revert or mutation is always what gets served. It refuses a busy port because
    Playwright would reuse any server already there, such as a dev server from the checkout, and
    test that code instead of the worktree's. It starts `serve` through `node` so that `$!` is the
    server itself: a server left running holds port 3000 and, on Windows, locks the worktree
    against teardown.
  - The webpack build does not run Tailwind, which this repository compiles only through the
    Turbopack rule in `next.config.ts` (AGENTS.md). Its CSS keeps raw `@theme`, `@utility` and
    `@custom-variant` directives and has no utility classes, so tests of markup, `<head>`
    metadata, structured data and text are provable this way, and tests that depend on layout,
    visibility, theme styling or contrast are not. `tests/e2e/theme.spec.ts`,
    `tests/e2e/mobile-navigation.spec.ts`, `tests/e2e/a11y.spec.ts` and the Mobile Chrome run of
    "should have working navigation links" fail on that build where CI passes.
  - Those tests are proven from the checkout itself, with
    `npx playwright test <file> --project=chromium -g "<name>"`, where the `webServer` starts
    `npm run dev`.

## Guide

none

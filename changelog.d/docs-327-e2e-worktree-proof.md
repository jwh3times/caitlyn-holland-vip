### Changed

- `docs/agents/test-proof.md` now gives one command that proves a Playwright test in a scratch
  worktree. It used to say that couldn't be done. Each run refuses a busy port 3000, builds the
  static export with webpack, serves it, runs the test against that build and stops the server.
  Tests that depend on styling are still proven from the checkout, because the webpack build
  doesn't compile Tailwind (#327).

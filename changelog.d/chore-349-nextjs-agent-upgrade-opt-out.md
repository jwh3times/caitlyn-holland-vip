### Changed

- `next dev`, including the dev server local Playwright runs start, no longer writes Next.js's
  upgrade-reminder block into `AGENTS.md`: `next.config.ts` sets `experimental.agentUpgrade: false`
  beside the existing `agentRules: false`, so local runs leave the working tree clean. This also
  turns off the Next.js CLI's upgrade reminders; Dependabot remains how Next.js upgrades arrive.
  ADR-0014 records the decision, and a unit test fails if the flag is dropped or the block is
  committed.

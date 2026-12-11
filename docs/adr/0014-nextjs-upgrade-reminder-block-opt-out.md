# Next.js upgrade-reminder block is disabled too

[ADR-0008](0008-nextjs-agent-rules-opt-out.md) stopped `next dev` writing its
`<!-- BEGIN:nextjs-agent-rules -->` block into `AGENTS.md`. Next.js 16.4 added a second, independent
managed block, `<!-- BEGIN:nextjs-agent-upgrade -->`, which `experimental.agentUpgrade` controls and
which is on by default (`security`); from 16.5 `next dev` re-synchronizes it on every startup.
`agentRules: false` does not reach it, and 16.5 does not wait for a coding agent in the environment
(`server/lib/start-server.js`), so every `npm run dev`, and every local Playwright run, left
`AGENTS.md` dirty again: the cost ADR-0008 had removed. We set
`experimental.agentUpgrade: false` in `next.config.ts`, which the installed docs name as the opt-out
(`node_modules/next/dist/docs/app/api-reference/config/next-config-js/agentUpgrade.md`); the next
`next dev` run removes the block. This extends ADR-0008 and does not change it.

The reasoning is ADR-0008's. `AGENTS.md` is hand-authored, and a generated, unbannered block in it is
noise in unrelated pull requests and lets a dependency edit the instructions this project gives its
agents. Unlike the agent-rules block, the upgrade block carries no advice worth re-stating by hand:
it only tells agents to follow the CLI's upgrade reminders, which this opt-out turns off.

## Considered options

Committing the block was rejected for ADR-0008's reason: `next dev` rewrites it whenever upstream's
wording changes, and Dependabot bumps `next` weekly. Keeping reminders on (`security`) and only
suppressing the file write is not an option the config offers: the block and the reminders are one
switch.

## Consequences

- `false` also silences the upgrade reminders `next dev` and `next build` print, including the
  `security` policy's advisory check, which stops the first agent-run command with instructions to
  report the upgrade. Dependabot's weekly bumps and its security updates are how Next.js upgrades
  arrive here; `next upgrade --agent` still works when run by hand, falling back to `security` when
  no policy is given.
- `agentUpgrade: false` is load-bearing in the same way `agentRules: false` is.
  `tests/unit/next-config.test.ts` asserts that the exported config sets it, and that no
  `nextjs-agent-upgrade` marker is committed into `AGENTS.md` or `CLAUDE.md`.
- With both flags off and `experimental.agentFeedback` left at its default, `false`, `next dev`
  writes no managed block at all. A future Next.js release that adds another block needs a new
  opt-out and a matching test.
- The option is experimental. If a Next.js upgrade renames or removes it, `npx tsc --noEmit` fails
  on `next.config.ts`, and the block's return would show as a dirty `AGENTS.md`.

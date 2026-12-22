# Workspace

## Private companion

`private/` — its own Git repository, ignored by this one. Repository:
`discover: git -C private remote get-url origin` (its name stays out of public files; recover it
through `docs/agents/private-workspace.md` when the checkout is absent).

## Safe-to-remove paths

- `.next/`, `out/`, `coverage/`, `playwright-report/`, `test-results/`, `blob-report/`,
  `.wrangler/`

## Never-remove paths

- `node_modules/`
- `private/`, in any form
- `.env`, `.env.*`, `.env*.local`
- `.claude/settings.local.json`

## Dev stack

none

## Generated-config check

`npm run sync:agents:check && node scripts/check-skills.mjs` (the generated-config steps of the
required **AI Config Parity** check, not all of it), regenerated with `npm run sync:agents` —
always: it is quick, and it also catches an orphaned mirror.

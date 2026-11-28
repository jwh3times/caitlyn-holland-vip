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

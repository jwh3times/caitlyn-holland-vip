### Removed

- The `compression` override in `package.json` is gone. `serve` 14.2.8 depends on the patched
  `compression` 1.8.2 itself, so the override added in 1.12.39 for GHSA-vc2v-76pw-4v95 no longer
  changed anything. `compression` still resolves to 1.8.2, the lockfile is unchanged, and
  `npm run preview` serves the export as before. `AGENTS.md` and the Dependabot settings no longer
  describe the override (#230).

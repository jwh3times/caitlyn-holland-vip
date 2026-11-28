### Security

- `minimatch` moves from 10.2.5 to 11.0.9 (GHSA-g3hv-75wg-m249, a denial of service through
  glob-part amplification), so `npm audit` reports no vulnerabilities. It was reachable only through
  development tooling, and nothing from it ships in the static export. The fix is a lockfile-only
  refresh of the transitive ESLint tree that the `@next/eslint-plugin-next` lint bridge pulls in:
  `eslint` moves from 10.8.0 to 10.16.0 and `@eslint/config-array` from 0.23.5 to 0.23.7, both of
  which now depend on a patched `minimatch`, along with their own in-range dependencies.
  `package.json` is unchanged and gains no override. `serve-handler` keeps its own `minimatch`
  3.1.5, which the advisory no longer covers (#250).

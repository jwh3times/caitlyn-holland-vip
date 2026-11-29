# Oxlint native `no-location-assign-relative-destination` status

_Researched 2026-08-12 for issue #119._

## Decision

**No-go. Do not remove `@next/eslint-plugin-next` yet.** The repository has Oxlint 1.78.0
installed, which is also the latest official release checked (released 2026-08-10). It provides
no native equivalent of
`@next/next/no-location-assign-relative-destination`. The Oxc project's
[@next/eslint-plugin-next tracker](https://github.com/oxc-project/oxc/issues/1929) reports that
one of 22 recommended rules remains TODO, and the only row without an implemented marker is
`nextjs/no-location-assign-relative-destination`. Read that tracker's **table**, not its state:
the issue was closed as `completed` on 2025-07-30, while the table it carries is CI-maintained
and still updates. The rule entered Next.js's recommended set after the closure, so neither
"closed" nor "abandoned" is an answer about this rule, and nothing in Oxc currently tracks the
gap. The rule is also absent from the
[official Oxlint rule table](https://oxc.rs/docs/guide/usage/linter/rules.html), the
[1.78.0 release notes](https://github.com/oxc-project/oxc/releases/tag/apps_v1.78.0), and the
[1.78.0 `nextjs` rule source directory](https://github.com/oxc-project/oxc/tree/c42d6397eab5b2d5bb2bd6746c57bc2a9cad21bd/crates/oxc_linter/src/rules/nextjs).
The installed version is recorded in this repository's
[`package-lock.json`](../../package-lock.json).

_Amended 2026-10-31:_ "nothing in Oxc currently tracks the gap" no longer holds. An unmerged pull
request, recorded in the [recheck log](#recheck-log), now implements the rule. The no-go stands
until the [revisit trigger](#revisit-trigger) is met.

Consequently, there is no supported native rule configuration to enable and no native
implementation whose behavior can be shown to match Next.js. Issue #119's replacement and
parity criteria are not met.

## Expected native name and configuration

Oxc's tracker reserves the native rule name
`nextjs/no-location-assign-relative-destination`. Oxlint's
[`plugins` configuration](https://oxc.rs/docs/guide/usage/linter/config-file-reference#plugins)
uses the built-in plugin name as the rule prefix, so the eventual configuration is expected to
be:

```json
{
  "plugins": ["typescript", "react", "nextjs"],
  "rules": {
    "nextjs/no-location-assign-relative-destination": "warn"
  }
}
```

This is the expected syntax **after Oxc implements the rule**, not a working configuration
today. The current configuration correctly uses a JavaScript-plugin alias:
`nextjs-js/no-location-assign-relative-destination`. Oxlint's
[`jsPlugins` reference](https://oxc.rs/docs/guide/usage/linter/config-file-reference#jsplugins)
documents JavaScript-plugin support as alpha and requires an alias here because `nextjs` is
reserved for the built-in Rust plugin.

When the native rule becomes available, the configuration cleanup should:

1. Replace the `nextjs-js/...` rule key with the native `nextjs/...` key.
2. Retain `nextjs` in `plugins`.
3. Delete the entire `jsPlugins` entry for `@next/eslint-plugin-next`.

## Behavior that a native replacement must match

Next.js 16.3.0's
[`no-location-assign-relative-destination` implementation](https://github.com/vercel/next.js/blob/d73f5622e226358dcef8cf7a8a373333ff265ae7/packages/eslint-plugin-next/src/rules/no-location-assign-relative-destination.ts#L1-L160)
is the parity baseline. It has no options or fixer and reports these two navigation forms when
the destination has a statically determinable relative prefix:

- `location.assign(destination)` and `location.href = destination`;
- the same accesses rooted at global `window`, `globalThis`, `document`, or `self`;
- dot properties and computed string properties such as `location["assign"]`;
- constant strings and resolvable constants, a template literal's static leading segment, the
  left side of string concatenation, and an identifier's latest preceding write.

It does not report a shadowed local binding, a first argument that is a spread, a destination
whose prefix cannot be inferred, a scheme URL such as `https:`, or a protocol-relative URL
beginning with `//`. These details follow directly from the rule's global-reference check,
property matcher, static-prefix evaluator, and absolute-URL expression in the pinned source.

Because Oxlint has no native implementation, behavior does not currently match: there is
nothing to compare or run. Before removing the JavaScript fallback, a future implementation
should be tested against this complete baseline rather than accepted solely because the rule
name appears in the rules table.

## Dependency and lockfile cleanup after a future replacement

The direct manifest change will be removal of `@next/eslint-plugin-next` from `devDependencies`.
The plugin's
[pinned Next.js manifest](https://github.com/vercel/next.js/blob/d73f5622e226358dcef8cf7a8a373333ff265ae7/packages/eslint-plugin-next/package.json#L14-L21)
shows two runtime dependencies: `@eslint-community/eslint-utils@4.9.1` and
`fast-glob@3.3.1`. In this repository those dependencies bring in ESLint and its support tree,
plus fast-glob's glob-matching tree; they are not otherwise needed by the root manifest.

A read-only run of
`npm uninstall --save-dev @next/eslint-plugin-next --dry-run --json` against the current lockfile
predicted removal of exactly **84 installed package records**. That set includes:

- `@next/eslint-plugin-next`, `@eslint-community/eslint-utils`, and `fast-glob`;
- the auto-installed ESLint 10.8.0 peer and its `@eslint/*`, `@humanfs/*`,
  `@humanwhocodes/*`, parser, scope, and cache support packages;
- fast-glob's `@nodelib/*`, glob, micromatch, and related utility packages.

The actual implementation should use npm to update both files rather than hand-edit the lock:
remove the root dependency from `package.json`, remove its root lockfile entry, and allow npm to
prune the now-unreachable package records from `package-lock.json`. The count is a snapshot of
the 2026-08-12 dependency graph and should be rechecked when the native rule lands.

_Amended 2026-11-28:_ issue #250 refreshed this tree to clear GHSA-g3hv-75wg-m249: the ESLint peer
is now 10.16.0, its `minimatch` 11.0.9, and its cache support moved to `file-entry-cache` 11 and
`flat-cache` 6, which bring in the `cacheable`, `keyv` and `hookified` packages. The same dry run
against that lockfile now predicts removal of **92 installed package records**, every one of them
in the tree described above. The decision is unchanged.

## Revisit trigger

Reopen the implementation when all three are true:

1. `no_location_assign_relative_destination.rs` exists in Oxlint's native Next.js rule source
   directory, [`crates/oxc_linter/src/rules/nextjs/`](https://github.com/oxc-project/oxc/tree/main/crates/oxc_linter/src/rules/nextjs),
   or the rule is listed in the
   [official Oxlint rule table](https://oxc.rs/docs/guide/usage/linter/rules.html). Check the
   source tree and the table directly. The tracker issue linked above is closed, so its state
   will not change when the rule lands; only the table inside it moves.
2. The rule appears in a published Oxlint release, not only on `main`.
3. Targeted fixtures demonstrate parity with the pinned Next.js behavior above.

### Recheck log

- **2026-09-20** — still absent. `oxlint@1.83.0` is both the latest published release and this
  repository's pin; the native rule directory holds 21 rules at tag `apps_v1.83.0` and none on
  `main` matches this rule, so it has not landed unreleased either. No open Oxc issue or pull
  request proposes implementing it. The tracker's table still shows it unimplemented.
- **2026-10-31** — still absent. `oxlint@1.90.0` is both the latest published release and this
  repository's pin; `npx --no-install oxlint --rules --format=default` lists 21 `nextjs` rules and
  no location rule, and the native rule directory on `main` holds none either. (Without `--format`,
  the command printed nothing in a non-interactive shell, so an empty result there proves nothing.)
  The 2026-09-20 claim that no open pull request proposes implementing it was wrong:
  [oxc-project/oxc#26301](https://github.com/oxc-project/oxc/pull/26301), "feat(linter): implement
  nextjs/no-location-assign-relative-destination", was opened on 2026-09-03 by this repository's
  owner (`jwh3times`). It is still open, with merge conflicts and no reviews.
- **2026-11-28** — still absent. `oxlint@1.95.0` is both the latest published release and this
  repository's pin, and the native rule directory on `main` has no location rule. oxc-project/oxc#26301
  has no merge conflicts now but still has no reviews, and its CI has never run. All 72 workflow
  runs on its branch, including every workflow on the current head, are `action_required`: Oxc
  requires a maintainer to approve CI on a fork pull request before it runs. The 18 runs from
  2026-10-13 to 10-26 that are marked failed executed zero jobs. The pull request moves only once
  a maintainer approves its workflow runs.

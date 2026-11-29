### Changed

- The Oxlint research doc's recheck log has a 2026-11-28 entry. Oxlint 1.95.0 still has no native
  `nextjs/no-location-assign-relative-destination` rule. The upstream pull request that adds it
  has never had its CI run, because Oxc requires a maintainer to approve CI on a fork pull
  request. The decision to keep `@next/eslint-plugin-next` is unchanged (#119).

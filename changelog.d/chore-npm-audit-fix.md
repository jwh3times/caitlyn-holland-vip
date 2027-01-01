### Security

- `minimatch` moves from 11.0.9 to 11.0.33 and `@isaacs/nonrecursive-glob-match` from 1.1.0 to
  1.1.15, which clears both moderate `npm audit` findings (GHSA-69rp-mmxg-f33g,
  GHSA-3924-r96c-gp9w, GHSA-p9q2-3w37-w9wr, GHSA-49wm-jrhm-7jr8, GHSA-2mvf-44v5-7m6v and
  GHSA-x3pc-7mcg-p4r2). `brace-expansion` moves from 5.1.0 to 5.1.6 with them. All three are
  development-only transitive dependencies, nothing from them ships in the static export, and the
  fix is a lockfile-only change. The high-severity `ws` findings under `wrangler` remain, because
  npm offers no fix for them short of downgrading `wrangler`.

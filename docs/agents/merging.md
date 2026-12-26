# Merging

From an open pull request to a finished merge. What CI runs and what the ruleset requires are in
`AGENTS.md` ("CI/CD"); this file holds the steps around it and what has gone wrong.

## When to merge

`open-pr` stops when the PR opens. The owner hands the merge over explicitly ("merge the PR", "merge
when all checks are green", "merge and complete all follow ups"), and that authorization covers the
PRs named in that turn only: never infer it from an earlier PR in the session. Merge only once every
required check on the current head reports green, never on a pending or failing one.

## Known stale checks

- **The `Cloudflare Pages` check can stay `in_progress`, titled "Building", after its deployment
  finished.** A Pages preview normally reports within about a minute; on #298 the check sat for 25+
  minutes after `gh pr update-branch`, with every other check done, though Cloudflare had deployed
  that head. (The Worker preview is separate: it reports in a PR comment, not in this check.)
  `land.mjs` reports the Pages check `pending`, not `stuck`, because it has no Actions run. Read the
  deployment's stages read-only (the check's "View logs" link carries the account and deployment
  ids; the Cloudflare dashboard or API shows the stages). A last stage of `deploy` with `success`
  for the PR's head commit means the check is stale: it is not required, so report it and ask the
  owner whether to merge. Never re-run or retrigger a deployment. A deployment that failed or is
  still building is a real pending or red.
- **A stale check on a `main` commit would fail `Live-site Smoke`.** A push run of `smoke.yml` polls
  that commit's Pages check for about ten minutes, then fails with
  `Timed out waiting for Cloudflare Pages deployment`. Confirm the deployment the same way; a manual
  run checks the live site without waiting.

## Merging

`gh pr merge <n> --merge --delete-branch`. Merge commits are the only method the repository offers.

- **Auto-delete on merge is on** (`delete_branch_on_merge: true`), so GitHub removes the head
  branch from `origin` when the PR merges; `--delete-branch` also removes the local one.
- **Deleting a merged branch with `git push origin --delete <branch>` prints
  `remote: - Cannot delete this branch`** (from the "Block delete branches" ruleset) **and still
  succeeds.** Confirm with `git ls-remote --heads origin` rather than trusting the message.
- **To tell whether a branch is spent, ask GitHub:** `gh pr list --head <branch> --state merged`.
  Some PRs merged before 2026-09-18 were squashed, so their branches aren't ancestors of `main` and
  `git branch --merged` doesn't list them. Cut new work from a fresh `origin/main` branch rather than
  reusing a merged one, and never force-push.
- **Open PRs merge in any order.** No branch names a version, so a merge ahead of yours changes
  nothing in your changelog fragment. Catching up is only the strict required checks: merge
  `origin/main` into the branch or use "Update branch".
- **Never edit or delete a fragment already on `main`.** It belongs to the merge that added it, and
  `version.yml` releases that merge's copy, so `Changelog Version` rejects the change. A correction
  to a released entry is a new fragment.

## The release

- **`version.yml` stamps and tags asynchronously.** Each run pushes one stamp commit,
  `chore(release): v<x.y.z>[, ...] [skip ci]`, for every merge it releases, and tags each merge
  commit. Pull before cutting the next branch so it starts from the stamped changelog, and update
  another open PR only after the stamp commit lands: it moves `main` again, so a PR updated before
  it is behind once more.
- **A run that ends "main moved during this run" is not a failure**: the run queued behind it
  releases both merges. Any other failed run leaves its merges untagged until a later run succeeds,
  so re-run it once the cause is fixed. A release GitHub App token that fails to mint means the
  `RELEASE_APP_CLIENT_ID` variable, the `RELEASE_APP_PRIVATE_KEY` secret or the App's installation
  on this repository is gone.
- **The App's private key is an environment secret of `release`**, and `version.yml`'s job declares
  `environment: release`. The environment's deployment-branch policy admits only `main`, so a
  workflow on another branch cannot read the key, as it could a repository secret. The environment,
  its policy and the secret are set in repository settings, not in code.

## Dependency pull requests

- **A conflicting group PR showing "Dependabot is rebasing" may be closed and replaced** by a new PR
  with a different number and more updates. Re-list open PRs rather than waiting on the old number.
- A Dependabot PR writes no fragment and passes `Changelog Version`; `version.yml` gives its merge a
  one-bullet section from its PR title.

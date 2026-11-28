### Changed

- Every remaining description of the **AI Config Parity** CI job now says which of its steps it
  means:
  - `AGENTS.md`'s generated-file paragraph calls `sync:agents:check` and `check-skills.mjs` two of
    the job's steps and links to the full list under CI/CD.
  - The Next.js agent-rules note no longer claims the job never reads the rest of `AGENTS.md`. Its
    docs check reads the file's links, anchors and headings, so the managed block could fail the job
    only by adding a broken link.
  - The generated-config check in `docs/agents/workspace.md` is labelled as part of the job, not the
    whole job.
  - The workflow's `node --test` step is renamed from "Test the sync script and the neutrality lint"
    to "Test the canonical scripts". The job name and required check are unchanged (#324).

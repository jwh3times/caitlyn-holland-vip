### Changed

- Local runs use this project's own ports, so it can run beside other local projects without a
  port collision. `npm run dev` and Playwright's server now listen on 3200 instead of the Next.js
  default 3000, and `npm run preview` serves the static export on 41900. The e2e proof command in
  `docs/agents/test-proof.md` serves on 3200 and refuses a busy port 3200. `AGENTS.md` lists the
  ports under a new Local ports section. No site behavior changes.

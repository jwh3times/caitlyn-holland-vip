### Added

- A `Worker Monitor` workflow checks daily, or by hand, that the Worker on `workers.dev` still serves
  the build published last, and that it works over HTTP and in a browser. It holds no credentials.
- An open issue labelled `publishing-paused` holds every publication to the Worker except a recovery.
  To resume, close it and start `Deploy Worker` with the purpose `redeploy`: closing it publishes
  nothing by itself.
- When `Deploy Worker` or `Worker Monitor` fails, the run says which operation failed, what the Worker
  serves now, and what to do next.
- CI can be started by hand on `main`, to build an export when the last one is no longer kept.

### Changed

- `Deploy Worker` publishes the export CI built on `main`, unchanged, by itself once CI passes there.
  It tests the export first without credentials, asks again right before the upload whether publishing
  is paused or a newer build has passed, and skips output the Worker already serves. By hand it
  either publishes the newest passed build again or, while publishing is paused, recovers an earlier
  one. The live site stays on Cloudflare Pages.
- The check after a publication also fails when the Worker is not at the address the `WORKER_URL`
  variable names. Once the live domain is routed to the Worker, it must serve that exact build too.
- CI keeps the exports it builds on `main` for 90 days instead of seven, and `build.json` includes a
  fingerprint that is the same for two builds that show the same site, hosted the same way.

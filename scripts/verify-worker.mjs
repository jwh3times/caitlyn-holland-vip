import assert from "node:assert/strict";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { MANIFEST_FILE } from "./build-manifest.mjs";
import { checkSite } from "./smoke.mjs";

/**
 * @typedef {import("./smoke.mjs").FetchRequest} FetchRequest
 * @typedef {import("./smoke.mjs").Sleep} Sleep
 * @typedef {import("./build-manifest.mjs").BuildManifest} BuildManifest
 */

const POLL_MS = 5000;

/** Reads the deploy record from the file Wrangler writes to WRANGLER_OUTPUT_FILE_PATH. */
function readDeploy(output) {
  const deploy = output
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line))
    .find(({ type }) => type === "deploy");
  assert(deploy?.version_id, "Wrangler recorded no deployment");
  const { worker_name: name, version_id: versionId, targets } = deploy;
  // A route or custom domain is listed here too, and would mean production traffic moved.
  assert(
    targets.length === 1 && /^https:\/\/[\w-]+\.[\w-]+\.workers\.dev$/.test(targets[0]),
    `The Worker must be published only on workers.dev, not on: ${targets.join(", ") || "nothing"}`
  );
  return { name, versionId, url: targets[0] };
}

/** Polls until the deployment serves this exact build. */
async function waitForBuild({ url, manifest, fetchImpl, sleep, attempts }) {
  let seen;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetchImpl(new URL(MANIFEST_FILE, url), {
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      const body = await response.text();
      seen = response.status === 200 ? body : `HTTP ${response.status}`;
      if (response.status === 200 && isDeepStrictEqual(JSON.parse(body), manifest)) return;
    } catch (error) {
      // A new workers.dev host takes a moment to resolve, and an old build may still answer.
      seen ??= error.message;
    }
    if (attempt < attempts) await sleep(POLL_MS);
  }
  throw new Error(`${url} does not serve build ${manifest.buildId}; last answer: ${seen}`);
}

/**
 * Verifies that a finished deploy serves the build that was tested, only on workers.dev, hidden
 * from search and without production analytics, and passes the live-site smoke checks.
 *
 * @param {{
 *   output: string,
 *   status: string,
 *   manifest: BuildManifest,
 *   fetchImpl?: FetchRequest,
 *   sleep?: Sleep,
 *   attempts?: number,
 * }} options `output` is Wrangler's output file for the deploy, `status` what
 *   `wrangler deployments status --json` printed after it.
 */
export async function verifyWorker({
  output,
  status,
  manifest,
  fetchImpl = fetch,
  sleep = delay,
  attempts = 36,
}) {
  const { name, versionId, url } = readDeploy(output);
  const { id: deploymentId, versions } = JSON.parse(status);
  assert(
    versions.length === 1 && versions[0].version_id === versionId && versions[0].percentage === 100,
    `Deployment ${deploymentId} does not send all traffic to version ${versionId}`
  );

  await waitForBuild({ url, manifest, fetchImpl, sleep, attempts });
  await checkSite({ siteUrl: url, fetchImpl, sleep });
  for (const path of ["/", "/__smoke_missing_page__"]) {
    const response = await fetchImpl(new URL(path, url), {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.headers.get("x-robots-tag"), "noindex", `${path} must answer noindex`);
    assert(
      !(await response.text()).includes("static.cloudflareinsights.com/beacon"),
      `${path} must not load production analytics`
    );
  }
  return { build: manifest, worker: { name, versionId, deploymentId, url } };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const [outputFile, statusFile, recordFile] = process.argv.slice(2);
    assert(recordFile, "Usage: verify-worker.mjs <wrangler output> <deployment status> <record>");
    const [output, status, manifest] = await Promise.all(
      [outputFile, statusFile, join("out", MANIFEST_FILE)].map((file) => readFile(file, "utf8"))
    );
    const record = await verifyWorker({ output, status, manifest: JSON.parse(manifest) });
    const text = JSON.stringify(record, null, 2);
    await writeFile(recordFile, `${text}\n`);
    console.log(text);
    if (process.env.GITHUB_STEP_SUMMARY) {
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        `### Verified Worker deployment\n\n${record.worker.url}\n\n\`\`\`json\n${text}\n\`\`\`\n`
      );
    }
    if (process.env.GITHUB_OUTPUT) {
      await appendFile(process.env.GITHUB_OUTPUT, `url=${record.worker.url}\n`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

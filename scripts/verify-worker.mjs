import assert from "node:assert/strict";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { MANIFEST_FILE } from "./build-manifest.mjs";
import { checkSite, MISSING_PAGE, request } from "./smoke.mjs";

/**
 * @typedef {import("./smoke.mjs").FetchRequest} FetchRequest
 * @typedef {import("./smoke.mjs").Sleep} Sleep
 * @typedef {import("./build-manifest.mjs").BuildManifest} BuildManifest
 */

/** Cloudflare Pages serves it, and must go on doing so, until wrangler.jsonc gives it to the Worker. */
const LIVE_SITE = "https://caitlyn.holland.vip";
/** What Wrangler calls the live site's domain among a deployment's targets. */
const LIVE_TARGET = /^caitlyn\.holland\.vip \(custom domain[^)]*\)$/;
const POLL_MS = 5000;
/** Right answers in a row before the deployment counts as settled across Cloudflare's network. */
const SETTLED = 3;

/**
 * @typedef {object} Deployment
 * @property {BuildManifest} build
 * @property {{
 *   name: string,
 *   versionId: string,
 *   deploymentId: string,
 *   traffic: Array<{ versionId: string, percentage: number }>,
 *   targets: string[],
 * }} worker
 */

/**
 * Picks one entry from the file Wrangler writes to WRANGLER_OUTPUT_FILE_PATH.
 * @param {string} output
 * @param {string} wanted the entry's type
 */
export const readWranglerOutput = (output, wanted) =>
  output
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line))
    .find(({ type }) => type === wanted);

/**
 * Ties the build to the Worker version and deployment it became. It checks nothing about them, so
 * that a deployment that fails verification is on record too.
 *
 * @param {{ output: string, status: string, manifest: BuildManifest }} options `output` is the
 *   file Wrangler writes to WRANGLER_OUTPUT_FILE_PATH, `status` what
 *   `wrangler deployments status --json` printed after it. The status names who deployed, so only
 *   the fields picked here may be published.
 * @returns {Deployment}
 */
export function readDeployment({ output, status, manifest }) {
  const deploy = readWranglerOutput(output, "deploy");
  assert(deploy?.version_id, "Wrangler recorded no deployment");
  const { id: deploymentId, versions } = JSON.parse(status);
  return {
    build: manifest,
    worker: {
      name: deploy.worker_name,
      versionId: deploy.version_id,
      deploymentId,
      traffic: versions.map(({ version_id: versionId, percentage }) => ({ versionId, percentage })),
      targets: deploy.targets,
    },
  };
}

/** Whether a manifest response is this exact build's. */
function isBuild(status, body, manifest) {
  if (status !== 200) return false;
  try {
    return isDeepStrictEqual(JSON.parse(body), manifest);
  } catch {
    return false;
  }
}

/** Polls until the deployment keeps serving this exact build. */
async function waitForBuild({ url, manifest, fetchImpl, sleep, attempts }) {
  let seen;
  let settled = 0;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetchImpl(new URL(MANIFEST_FILE, url), {
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      const body = await response.text();
      const current = isBuild(response.status, body, manifest);
      settled = current ? settled + 1 : 0;
      if (settled === SETTLED) return;
      if (!current) seen = `HTTP ${response.status} ${body.slice(0, 300)}`;
    } catch (error) {
      // A new workers.dev host takes a moment to resolve.
      settled = 0;
      seen = error.message;
    }
    if (attempt < attempts) await sleep(POLL_MS);
  }
  throw new Error(`${url} does not serve build ${manifest.buildId}; last wrong answer: ${seen}`);
}

/** Whether a target is one workers.dev address and nothing else. */
export const isWorkersDev = (target) => /^https:\/\/[\w-]+\.[\w-]+\.workers\.dev$/.test(target);

/** Whether search is told not to index a page. Cloudflare adds a header of its own to a preview. */
const isHidden = (response) =>
  (response.headers.get("x-robots-tag") ?? "")
    .split(",")
    .some((value) => value.trim() === "noindex");

/**
 * @typedef {object} Hosting
 * @property {string} url
 * @property {BuildManifest} build
 * @property {FetchRequest} fetchImpl
 * @property {Sleep} sleep
 * @property {number} attempts
 */

/**
 * Verifies that a workers.dev address keeps serving this exact build, hidden from search and without
 * production analytics, and that it passes the live-site smoke checks.
 * @param {Hosting} options
 */
async function verifyAddress({ url, build, fetchImpl, sleep, attempts }) {
  await waitForBuild({ url, manifest: build, fetchImpl, sleep, attempts });
  await checkSite({ siteUrl: url, fetchImpl, sleep });
  for (const path of ["/", MISSING_PAGE]) {
    const response = await request(new URL(path, url), { fetchImpl, sleep });
    assert(isHidden(response), `${path} must answer noindex`);
    assert(
      !(await response.text()).includes("static.cloudflareinsights.com/beacon"),
      `${path} must not load production analytics`
    );
  }
}

/**
 * Verifies that the live site's own domain keeps serving this exact build, open to search.
 * @param {Omit<Hosting, "url">} options
 */
async function verifyDomain({ build, fetchImpl, sleep, attempts }) {
  await waitForBuild({ url: LIVE_SITE, manifest: build, fetchImpl, sleep, attempts });
  await checkSite({ siteUrl: LIVE_SITE, fetchImpl, sleep });
  const response = await request(new URL(LIVE_SITE), { fetchImpl, sleep });
  assert(!isHidden(response), `${LIVE_SITE} must not answer noindex`);
}

/**
 * Verifies a workers.dev address, and that the live site does not serve the build.
 * @param {Hosting} options
 */
export async function verifyHosting(options) {
  await verifyAddress(options);
  const { build, fetchImpl, sleep } = options;
  const live = await request(new URL(MANIFEST_FILE, LIVE_SITE), { fetchImpl, sleep });
  assert(!isBuild(live.status, await live.text(), build), `${LIVE_SITE} must not serve this build`);
}

/**
 * Verifies that a deployment serves the build that was tested, hidden from search and without
 * production analytics, and passes the live-site smoke checks. The live site's domain must serve
 * the build too once it is routed to the Worker, and must not before.
 *
 * @param {{
 *   deployment: Deployment,
 *   workerUrl: string | undefined,
 *   fetchImpl?: FetchRequest,
 *   sleep?: Sleep,
 *   attempts?: number,
 * }} options
 * @returns {Promise<string>} the deployment's address
 */
export async function verifyWorker({
  deployment: { build, worker },
  workerUrl,
  fetchImpl = fetch,
  sleep = delay,
  attempts = 36,
}) {
  const { versionId, deploymentId, traffic, targets } = worker;
  // These are the targets wrangler.jsonc asked for. A domain attached in the dashboard is not among
  // them, which is why the live site is asked as well.
  const addresses = targets.filter(isWorkersDev);
  const domains = targets.filter((target) => LIVE_TARGET.test(target));
  assert(
    addresses.length === 1 && addresses.length + domains.length === targets.length,
    `The Worker may be published only on workers.dev and caitlyn.holland.vip, not on: ${targets.join(", ") || "nothing"}`
  );
  const [url] = addresses;
  assert(url === workerUrl, `The Worker was published on ${url}, which WORKER_URL does not name`);
  assert(
    traffic.length === 1 && traffic[0].versionId === versionId && traffic[0].percentage === 100,
    `Deployment ${deploymentId} does not send all traffic to version ${versionId}`
  );

  const hosting = { build, fetchImpl, sleep, attempts };
  if (domains.length === 0) await verifyHosting({ url, ...hosting });
  else {
    await verifyAddress({ url, ...hosting });
    await verifyDomain(hosting);
  }
  return url;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const [outputFile, statusFile, recordFile] = process.argv.slice(2);
    assert(recordFile, "Usage: verify-worker.mjs <wrangler output> <deployment status> <record>");
    const [output, status, manifest] = await Promise.all(
      [outputFile, statusFile, join("out", MANIFEST_FILE)].map((file) => readFile(file, "utf8"))
    );
    const deployment = readDeployment({ output, status, manifest: JSON.parse(manifest) });
    const record = (verified) => {
      const text = JSON.stringify({ ...deployment, verified }, null, 2);
      return writeFile(recordFile, `${text}\n`).then(() => text);
    };
    console.log(await record(false));
    const url = await verifyWorker({ deployment, workerUrl: process.env.WORKER_URL });
    const text = await record(true);
    console.log(`Verified ${url}`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        `### Verified Worker deployment\n\n${url}\n\n\`\`\`json\n${text}\n\`\`\`\n`
      );
    }
    if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `url=${url}\n`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

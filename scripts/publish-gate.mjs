import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { MANIFEST_FILE } from "./build-manifest.mjs";
import { fingerprintExport } from "./export-fingerprint.mjs";
import { githubApi } from "./preview-apis.mjs";
import { decisionReport, PAUSE_LABEL } from "./publish-report.mjs";
import { request } from "./smoke.mjs";
import { addSummary, setOutputs } from "./step-output.mjs";
import { isWorkersDev } from "./verify-worker.mjs";

/**
 * @typedef {import("./preview-apis.mjs").Api} Api
 * @typedef {import("./build-manifest.mjs").BuildManifest} BuildManifest
 * @typedef {"routine" | "redeploy" | "recover"} Purpose routine: CI passed on main. redeploy: a
 *   maintainer publishes main's newest build again. recover: a maintainer publishes any passed
 *   build of main while routine publishing is paused.
 * @typedef {object} Candidate
 * @property {Purpose} purpose
 * @property {string} runId the CI run that built and tested the export
 * @property {number} runNumber
 * @property {string} commit
 * @typedef {{ publish: true } | { publish: false, reason: string }} Decision
 */

const CI_WORKFLOW = "ci.yml";
/** What starts CI on main. A pull request from a fork may come from a branch called main too. */
const CI_EVENTS = ["push", "workflow_dispatch"];

/** @param {Api} github */
async function newestPassedRun(github) {
  const lists = await Promise.all(
    CI_EVENTS.map((event) =>
      github(
        `/actions/workflows/${CI_WORKFLOW}/runs?branch=main&event=${event}&status=success&per_page=1`
      )
    )
  );
  const [newest] = lists
    .flatMap(({ workflow_runs: runs }) => runs)
    .sort((left, right) => right.run_number - left.run_number);
  assert(newest, "main has no passed CI run");
  return newest;
}

/**
 * Picks the CI run of main whose export to publish. Without a run ID it is the newest that passed.
 * @param {{ github: Api, purpose: Purpose, runId: string }} options
 * @returns {Promise<Candidate>}
 */
export async function chooseCandidate({ github, purpose, runId }) {
  assert(["routine", "redeploy", "recover"].includes(purpose), `Unknown purpose: ${purpose}`);
  assert(purpose !== "redeploy" || !runId, "Only a recovery may name an older CI run");
  let run;
  if (runId || purpose === "routine") {
    assert(/^\d+$/.test(runId), "The CI run must be given by its ID");
    run = await github(`/actions/runs/${runId}`);
  } else run = await newestPassedRun(github);
  assert(
    run.path === `.github/workflows/${CI_WORKFLOW}` &&
      CI_EVENTS.includes(run.event) &&
      run.head_branch === "main" &&
      run.conclusion === "success",
    `Run ${run.id} is not a passed CI run of main`
  );
  return { purpose, runId: String(run.id), runNumber: run.run_number, commit: run.head_sha };
}

/**
 * Checks that an export is the one a CI run built, with nothing changed since, and that it is about
 * to be published with the settings it was built with.
 * @param {{ exportRoot: string, configFile: string, candidate: Candidate }} options
 * @returns {Promise<BuildManifest>}
 */
export async function checkBuild({ exportRoot, configFile, candidate }) {
  const build = JSON.parse(await readFile(join(exportRoot, MANIFEST_FILE), "utf8"));
  assert(
    build.site === "caitlyn-holland-vip" &&
      build.commit === candidate.commit &&
      build.run?.id === candidate.runId,
    `The export was not built by CI run ${candidate.runId}`
  );
  assert(
    build.fingerprint === (await fingerprintExport(exportRoot, configFile)),
    "The export or its hosting settings changed since CI built it"
  );
  return build;
}

/**
 * Reads which build an address serves, or null when it names none.
 * @param {string} url
 * @param {{ fetchImpl?: import("./smoke.mjs").FetchRequest, sleep?: import("./smoke.mjs").Sleep }} [options]
 * @returns {Promise<BuildManifest | null>}
 */
export async function readIdentity(url, { fetchImpl = fetch, sleep = delay } = {}) {
  try {
    const response = await request(new URL(MANIFEST_FILE, url), { fetchImpl, sleep });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

/**
 * Decides whether a build may be published now. A routine run that has nothing to do is skipped; a
 * maintainer's request that cannot be met fails, so that they see it.
 *
 * Ask again right before publishing: a run may have waited its turn, or been tested, for minutes.
 *
 * @param {{
 *   github: Api,
 *   candidate: Candidate,
 *   build: BuildManifest,
 *   live: BuildManifest | null,
 * }} options `live` is the build the Worker serves now.
 * @returns {Promise<Decision>}
 */
export async function decidePublication({ github, candidate, build, live }) {
  const { purpose, runNumber } = candidate;
  assert(
    await github(`/labels/${PAUSE_LABEL}`, { allow: [404] }),
    `The ${PAUSE_LABEL} label is missing, so a pause could not be seen. Create it again`
  );
  const [pause] = await github(`/issues?labels=${PAUSE_LABEL}&state=open&per_page=1`);
  if (purpose === "recover") {
    assert(
      pause,
      `Open an issue labelled ${PAUSE_LABEL} first, so that no routine run undoes the recovery`
    );
    return { publish: true };
  }

  let reason;
  const newest = await newestPassedRun(github);
  if (pause) reason = `publishing is paused by #${pause.number}`;
  // By number: GitHub may not list the run that just passed yet.
  else if (newest.run_number > runNumber) reason = `CI run ${newest.id} of main is newer`;
  if (reason) {
    assert(purpose === "routine", `Not published: ${reason}`);
    return { publish: false, reason };
  }
  if (purpose === "routine" && live?.fingerprint === build.fingerprint)
    return { publish: false, reason: "the Worker already serves this output" };
  return { publish: true };
}

/**
 * Compares an export with the build the Worker serves now, and decides whether to publish it.
 * @param {{
 *   github: Api,
 *   candidate: Candidate,
 *   exportRoot: string,
 *   workerUrl: string,
 *   fetchImpl?: import("./smoke.mjs").FetchRequest,
 *   sleep?: import("./smoke.mjs").Sleep,
 * }} options
 * @returns {Promise<{ publish: boolean, report: string }>}
 */
export async function compareWithLive({ github, candidate, exportRoot, workerUrl, ...requests }) {
  assert(
    isWorkersDev(workerUrl),
    "The WORKER_URL variable must be the Worker's workers.dev address"
  );
  const build = JSON.parse(await readFile(join(exportRoot, MANIFEST_FILE), "utf8"));
  const live = await readIdentity(workerUrl, requests);
  const decision = await decidePublication({ github, candidate, build, live });
  return {
    publish: decision.publish,
    report: decisionReport({ decision, candidate, build, live }),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { env } = process;
  const github = () => githubApi({ repository: env.GITHUB_REPOSITORY, token: env.GH_TOKEN });
  const commands = {
    async choose() {
      const purpose = /** @type {Purpose} */ (env.PURPOSE);
      const candidate = await chooseCandidate({
        github: github(),
        purpose,
        runId: env.RUN_ID ?? "",
      });
      console.log(JSON.stringify(candidate, null, 2));
      const { runId, commit } = candidate;
      await setOutputs({ candidate: JSON.stringify(candidate), "run-id": runId, commit });
    },
    async check() {
      const candidate = JSON.parse(env.CANDIDATE ?? "");
      const build = await checkBuild({
        exportRoot: "out",
        configFile: "wrangler.jsonc",
        candidate,
      });
      console.log(`The export is CI's, unchanged. ${JSON.stringify(build, null, 2)}`);
    },
    async decide() {
      const { publish, report } = await compareWithLive({
        github: github(),
        candidate: JSON.parse(env.CANDIDATE ?? ""),
        exportRoot: "out",
        workerUrl: env.WORKER_URL ?? "",
      });
      console.log(report);
      await addSummary(report);
      await setOutputs({ publish });
    },
  };
  try {
    const command = commands[/** @type {keyof typeof commands} */ (process.argv[2])];
    assert(command, "Usage: publish-gate.mjs choose|check|decide");
    await command();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

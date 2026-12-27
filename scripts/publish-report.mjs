import { pathToFileURL } from "node:url";
import { addSummary } from "./step-output.mjs";

/**
 * What each step does, in the order the steps run, by its ID in deploy-worker.yml or
 * worker-monitor.yml.
 */
const OPERATIONS = Object.entries({
  candidate: "choosing the build",
  export: "checking the export",
  runtime: "testing the export in the Workers runtime",
  decision: "deciding whether to publish",
  deploy: "publishing",
  status: "reading the deployment",
  verify: "verifying the deployment",
  "hosted-csp": "the hosted CSP check",
  "hosted-tests": "the hosted browser tests",
  record: "finding the last published build",
  monitor: "the daily identity and HTTP check",
  "monitor-csp": "the daily CSP check",
  "monitor-tests": "the daily browser tests",
});

const PAUSE =
  "open an issue labelled `publishing-paused`, so that no routine run undoes the next step";
const recover = (/** @type {string} */ target) =>
  `Start **Deploy Worker** on \`main\` with the purpose **recover** and ${target}`;
const RESUME = "Close the issue when a fixed build should be published";

/** The row of an identity. An address could answer anything, so only what has its form is shown. */
function row(name, build) {
  const show = (value, form) => (form.test(value ?? "") ? value : "unknown");
  const cells = [
    show(build?.commit, /^[0-9a-f]{40}$/),
    show(build?.buildId, /^[0-9a-f-]{36}$/),
    show(build?.run?.id, /^\d+$/),
  ];
  return `| ${name} | ${cells.join(" | ")} |`;
}

/**
 * Says what was decided, with the identity of both builds.
 * @param {{
 *   decision: import("./publish-gate.mjs").Decision,
 *   candidate: import("./publish-gate.mjs").Candidate,
 *   build: import("./build-manifest.mjs").BuildManifest,
 *   live: import("./build-manifest.mjs").BuildManifest | null,
 * }} options
 */
export function decisionReport({ decision, candidate, build, live }) {
  const outcome =
    "reason" in decision
      ? `Not published: ${decision.reason}.`
      : `Cleared to publish (${candidate.purpose}).`;
  return `### Caitlyn's Worker

${outcome}

| | Commit | Build | CI run |
| --- | --- | --- | --- |
${row("Candidate", build)}
${row("Live on the Worker", live)}
`;
}

/**
 * Says which operation of a job failed, what the Worker serves now, and what to do.
 * @param {{ steps: Record<string, { outcome?: string, outputs?: Record<string, string | undefined> }> }} options
 *   the job's `steps` context. Steps without an ID are not in it. Only the monitor has a `record`.
 */
export function failureReport({ steps }) {
  const failed = OPERATIONS.find(([id]) => steps[id]?.outcome === "failure");
  const published = steps.deploy?.outcome;
  const operation =
    failed?.[1] ?? (published === "success" ? "keeping the record" : "preparing the job");
  const previous = steps.decision?.outputs?.["live-run"];

  let state;
  let actions;
  if (steps.record) {
    state = "The Worker is not what was last published and verified, or could not be checked.";
    actions = [
      "Run **Worker Monitor** again, in case the failure was a passing one",
      `If it fails again, ${PAUSE}`,
      recover("the last CI run that was verified"),
      RESUME,
    ];
  } else if (published === "success") {
    state = "The new build is live on the Worker, and has not passed every check.";
    actions = [
      "Read the failed step. If the build is sound, fix the check and publish again",
      `If it is not, ${PAUSE}`,
      recover(
        previous ? `CI run ${previous}, which it replaced` : "the last CI run that was verified"
      ),
      RESUME,
    ];
  } else if (published === "failure") {
    state = "The Worker may or may not serve the new build.";
    actions = [
      "Run **Worker Monitor**: it passes if the Worker still serves the build published before",
      "Start **Deploy Worker** on `main` with the purpose **redeploy** once the cause is fixed",
    ];
  } else {
    state = "Nothing was published. The Worker serves what it served before.";
    actions = [
      "Read the failed step and fix the cause on `main`, whose next passed build is published",
      "To try the same build again, start **Deploy Worker** on `main` with the purpose **redeploy**",
    ];
  }
  const list = actions.map((action, index) => `${index + 1}. ${action}.`).join("\n");
  return {
    title: `Caitlyn's Worker: ${operation} failed`,
    text: `${state}\n\n${list}\n`,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { title, text } = failureReport({ steps: JSON.parse(process.env.STEPS || "{}") });
  console.log(`::error title=${title}::${text.trim().replaceAll("\n", "%0A")}`);
  await addSummary(`### ${title}\n\n${text}`);
}

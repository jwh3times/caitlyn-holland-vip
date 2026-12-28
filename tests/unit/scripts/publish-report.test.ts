import { describe, expect, it } from "vitest";
import { decisionReport, failureReport } from "../../../scripts/publish-report.mjs";

const build = {
  site: "caitlyn-holland-vip",
  commit: "a".repeat(40),
  buildId: "0b0f5c1e-6d0e-4a52-9f6e-0d8f6f1f2a11",
  builtAt: "2026-12-27T18:00:00.000Z",
  run: { id: "7012345678", attempt: 1 },
  fingerprint: "1".repeat(64),
};
const live = {
  ...build,
  commit: "b".repeat(40),
  buildId: "5d1b8a52-07c6-4b8e-8f57-6a0b1f3a9c22",
  run: { id: "6000000000", attempt: 1 },
};
const candidate = {
  purpose: "routine" as const,
  runId: "7012345678",
  runNumber: 800,
  commit: build.commit,
};

describe("reporting a decision", () => {
  it("names the candidate and what the Worker serves when it skips", () => {
    const decision = { publish: false as const, reason: "the Worker already serves this output" };
    const report = decisionReport({ decision, candidate, build, live });
    expect(report).toContain("Not published: the Worker already serves this output.");
    const rows = report.split("\n").filter((line) => line.startsWith("| "));
    expect(rows).toEqual([
      "| | Commit | Build | CI run |",
      "| --- | --- | --- | --- |",
      `| Candidate | ${build.commit} | ${build.buildId} | 7012345678 |`,
      `| Live on the Worker | ${live.commit} | ${live.buildId} | 6000000000 |`,
    ]);
  });

  it("names the purpose when it publishes, and says when nothing identifies the live build", () => {
    const report = decisionReport({
      decision: { publish: true },
      candidate: { ...candidate, purpose: "recover" },
      build,
      live: null,
    });
    expect(report).toContain("Cleared to publish (recover).");
    expect(report).toContain("| Live on the Worker | unknown | unknown | unknown |");
  });

  it.each([
    ["in place of", () => "<img src=x>"],
    ["after", (value: string) => `${value}<img src=x>`],
    ["before", (value: string) => `<img src=x>${value}`],
  ])("does not repeat markup an address answered %s an identity", (_, change) => {
    const strange = {
      ...live,
      commit: change(live.commit),
      buildId: change(live.buildId),
      run: { id: change(live.run.id), attempt: 1 },
    };
    const report = decisionReport({
      decision: { publish: true },
      candidate,
      build,
      live: strange,
    });
    expect(report).toContain("| Live on the Worker | unknown | unknown | unknown |");
  });
});

describe("reporting a failure", () => {
  const steps = (outcomes: Record<string, string>) =>
    Object.fromEntries(Object.entries(outcomes).map(([id, outcome]) => [id, { outcome }]));
  const recovering = (outcomes: Record<string, string>) =>
    failureReport({ steps: steps(outcomes), purpose: "recover" }).text;
  const passed = { export: "success", decision: "success" };
  const live = { ...passed, deploy: "success", verify: "failure" };

  // What a maintainer follows, in this order, whatever the exact words.
  const READ = /^Read the failed step/;
  const REDEPLOY = /start \*\*Deploy Worker\*\* on `main` with the purpose \*\*redeploy\*\*/;
  const SAME = /start \*\*Deploy Worker\*\* .* \*\*recover\*\* and the same CI run/;
  const ANOTHER =
    /start \*\*Deploy Worker\*\* .* \*\*recover\*\* and the ID of a CI run that passed on `main`/;
  const PAUSE = /at fault, open an issue labelled `publishing-paused`/;
  const KEEP_PAUSED = /Leave the `publishing-paused` issue open/;
  const RECOVER = /^Start \*\*Deploy Worker\*\* .* \*\*recover\*\* .* an earlier build that passed/;
  const RESUME = /close the issue and start .*\*\*redeploy\*\*.*Closing it publishes nothing/;
  const MONITOR = /^Run \*\*Worker Monitor\*\*/;

  it.each([
    ["nothing was published", {}, { export: "failure" }, [/fix the cause on `main`/, REDEPLOY]],
    [
      "the export is gone",
      {},
      { download: "failure" },
      [/no longer kept, run \*\*CI\*\* on `main`/, READ, REDEPLOY],
    ],
    ["the upload failed", {}, { ...passed, deploy: "failure" }, [MONITOR, REDEPLOY]],
    ["the live build failed a check", {}, live, [READ, PAUSE, RECOVER, RESUME]],
    ["a recovery never began", { purpose: "recover" }, { export: "failure" }, [KEEP_PAUSED, SAME]],
    // The CI run it was given may be what was refused.
    [
      "no build could be chosen to recover",
      { purpose: "recover" },
      { candidate: "failure" },
      [KEEP_PAUSED, ANOTHER],
    ],
    [
      "the export to recover is gone",
      { purpose: "recover" },
      { download: "failure" },
      [/no longer kept, choose another build in step 3/, KEEP_PAUSED, ANOTHER],
    ],
    [
      "a recovery's upload failed",
      { purpose: "recover" },
      { ...passed, deploy: "failure" },
      [MONITOR, KEEP_PAUSED, SAME],
    ],
    [
      "the recovered build failed a check",
      { purpose: "recover" },
      live,
      [READ, KEEP_PAUSED, RECOVER, RESUME],
    ],
    [
      "the monitor failed",
      {},
      { record: "success", monitor: "failure" },
      [MONITOR, REDEPLOY, PAUSE, RECOVER, RESUME],
    ],
  ])("lists every step to take, in order, when %s", (_, options, outcomes, expected) => {
    const { text } = failureReport({ steps: steps(outcomes), ...options });
    const actions = text.split("\n").filter((line) => /^\d+\. /.test(line));
    expect(actions.map((line) => line.split(". ")[0])).toEqual(expected.map((_, i) => `${i + 1}`));
    expect(actions.map((line) => line.replace(/^\d+\. /, ""))).toEqual(
      expected.map((pattern) => expect.stringMatching(pattern))
    );
  });

  // An automatic run has no purpose, which Actions passes on as an empty one.
  it.each(["", "redeploy"])("treats the purpose '%s' as no recovery", (purpose) => {
    for (const outcomes of [{ export: "failure" }, { ...passed, deploy: "failure" }, live])
      expect(failureReport({ steps: steps(outcomes), purpose })).toEqual(
        failureReport({ steps: steps(outcomes) })
      );
  });

  it.each([
    ["choosing the build", { candidate: "failure" }],
    ["downloading the export", { candidate: "success", download: "failure" }],
    ["checking the export", { export: "failure" }],
    ["testing the export in the Workers runtime", { export: "success", runtime: "failure" }],
    ["deciding whether to publish", { export: "success", decision: "failure" }],
    ["preparing the job", {}],
  ])("says the Worker is untouched after a failure in %s", (operation, outcomes) => {
    const report = failureReport({ steps: steps(outcomes) });
    expect(report.title).toBe(`Caitlyn's Worker: ${operation} failed`);
    expect(report.text).toContain("Nothing was published");
    expect(report.text).toContain("**redeploy**");
    expect(report.text).not.toContain("**recover**");
  });

  it("says the state is unknown when the publication itself failed", () => {
    const report = failureReport({ steps: steps({ ...passed, deploy: "failure" }) });
    expect(report.title).toBe("Caitlyn's Worker: publishing failed");
    expect(report.text).toContain("may or may not serve the new build");
    expect(report.text).toContain("**Worker Monitor**");
  });

  it.each([
    ["reading the deployment", { status: "failure" }],
    ["verifying the deployment", { status: "success", verify: "failure" }],
    ["the hosted CSP check", { verify: "success", "hosted-csp": "failure" }],
    ["the hosted browser tests", { "hosted-csp": "success", "hosted-tests": "failure" }],
    ["keeping the record", { "hosted-tests": "success" }],
  ])("says the new build is live after a failure in %s, and how to go back", (operation, later) => {
    const outcomes = { ...passed, deploy: "success", ...later };
    const report = failureReport({ steps: steps(outcomes) });
    expect(report.title).toBe(`Caitlyn's Worker: ${operation} failed`);
    expect(report.text).toContain("The new build is live");
    // Pausing comes first, or the next merge would undo the recovery.
    expect(report.text.indexOf("publishing-paused")).toBeGreaterThan(0);
    expect(report.text.indexOf("publishing-paused")).toBeLessThan(
      report.text.indexOf("**recover**")
    );
    // The build this one replaced may have failed as well.
    expect(report.text).toContain("an earlier build that passed");
    // Closing the issue publishes nothing by itself.
    expect(report.text).toMatch(/close the issue and start .*\*\*redeploy\*\*/);
  });

  it("says how to get an export back that is no longer kept", () => {
    const { text } = failureReport({ steps: steps({ download: "failure" }) });
    expect(text).toContain("run **CI** on `main`");
    const other = failureReport({ steps: steps({ export: "failure" }) });
    expect(other.text).not.toContain("**CI**");
  });

  it.each([
    ["before the upload", { export: "failure" }],
    ["in the upload", { ...passed, deploy: "failure" }],
  ])("has a recovery that failed %s tried again, not main's build published", (_, outcomes) => {
    const text = recovering(outcomes);
    expect(text).toContain("purpose **recover** and the same CI run");
    expect(text).toContain("Leave the `publishing-paused` issue open");
    expect(text).not.toContain("**redeploy**");
  });

  it("has another build recovered when the export of the chosen one is no longer kept", () => {
    const text = recovering({ download: "failure" });
    expect(text).toContain("If the export is no longer kept, choose another build");
    expect(text).not.toContain("**CI**");
  });

  it("has another build recovered when the recovered one fails its checks", () => {
    const text = recovering({ ...passed, deploy: "success", verify: "failure" });
    expect(text).toContain("The new build is live");
    expect(text).toContain("Leave the `publishing-paused` issue open");
    expect(text).not.toContain("open an issue");
    expect(text).toContain("an earlier build that passed");
  });

  it.each([
    ["finding the last published build", { record: "failure" }],
    ["reading which build was published", { published: "failure" }],
    ["the daily identity and HTTP check", { monitor: "failure" }],
    ["the daily CSP check", { monitor: "success", "monitor-csp": "failure" }],
    ["the daily browser tests", { "monitor-csp": "success", "monitor-tests": "failure" }],
    ["preparing the job", {}],
  ])("says what to do when %s fails in the monitor", (operation, outcomes) => {
    const report = failureReport({ steps: steps({ record: "success", ...outcomes }) });
    expect(report.title).toBe(`Caitlyn's Worker: ${operation} failed`);
    expect(report.text).toContain("Run **Worker Monitor** again");
    // It runs the published build's own checks, so a fixed check has to be published first.
    expect(report.text).toContain("**redeploy**");
    expect(report.text).toContain("**recover**");
    expect(report.text).not.toContain("Nothing was published");
  });
});

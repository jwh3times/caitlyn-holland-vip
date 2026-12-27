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

  it("does not repeat markup an address answered in place of an identity", () => {
    const strange = { ...live, commit: "<img src=x>", buildId: "a | b", run: null };
    const report = decisionReport({
      decision: { publish: true },
      candidate,
      build,
      live: strange as unknown as typeof live,
    });
    expect(report).toContain("| Live on the Worker | unknown | unknown | unknown |");
  });
});

describe("reporting a failure", () => {
  const steps = (outcomes: Record<string, string>, liveRun = "6000000000") =>
    Object.fromEntries(
      Object.entries(outcomes).map(([id, outcome]) => [
        id,
        { outcome, outputs: id === "decision" ? { "live-run": liveRun } : {} },
      ])
    );
  const passed = { export: "success", decision: "success" };

  it.each([
    ["choosing the build", { candidate: "failure" }],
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
    expect(report.text).toContain("CI run 6000000000");
  });

  it("does not name a build to go back to when none was known", () => {
    const outcomes = { ...passed, deploy: "success", verify: "failure" };
    const { text } = failureReport({ steps: steps(outcomes, "") });
    expect(text).toContain("the last CI run that was verified");
    expect(text).not.toContain("CI run .");
  });

  it.each([
    ["finding the last published build", { record: "failure" }],
    ["the daily identity and HTTP check", { monitor: "failure" }],
    ["the daily CSP check", { monitor: "success", "monitor-csp": "failure" }],
    ["the daily browser tests", { "monitor-csp": "success", "monitor-tests": "failure" }],
    ["preparing the job", {}],
  ])("says what to do when %s fails in the monitor", (operation, outcomes) => {
    const report = failureReport({ steps: steps({ record: "success", ...outcomes }) });
    expect(report.title).toBe(`Caitlyn's Worker: ${operation} failed`);
    expect(report.text).toContain("Run **Worker Monitor** again");
    expect(report.text).toContain("**recover**");
    expect(report.text).not.toContain("Nothing was published");
  });
});

import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fingerprintExport } from "../../../scripts/export-fingerprint.mjs";
import {
  checkBuild,
  chooseCandidate,
  compareWithLive,
  decidePublication,
  readIdentity,
} from "../../../scripts/publish-gate.mjs";

// The clock the scripts use when they are given none.
vi.mock("node:timers/promises", () => {
  const setTimeout = vi.fn(async () => {});
  return { setTimeout, default: { setTimeout } };
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(delay).mockClear();
});

const COMMIT = "a".repeat(40);
const RUN = 7012345678;

type Json = Record<string, unknown>;
type Purpose = "routine" | "redeploy" | "recover";

const ciRun = (change: Json = {}) => ({
  id: RUN,
  run_number: 800,
  path: ".github/workflows/ci.yml",
  event: "push",
  head_branch: "main",
  head_sha: COMMIT,
  conclusion: "success",
  ...change,
});
const newer = ciRun({ id: RUN + 1, run_number: 801, head_sha: "b".repeat(40) });
const pause = { number: 41, title: "Caitlyn is recovering" };

/** GitHub's answers; `runs` are main's passed CI runs, newest first, whatever started them. */
function github({
  run = ciRun(),
  runs = [ciRun()],
  label = { name: "publishing-paused" } as Json | null,
  paused = [] as Json[],
} = {}) {
  return vi.fn(async (path: string, options?: { allow?: number[] }) => {
    if (path === `/actions/runs/${RUN}`) return run;
    if (path === "/labels/publishing-paused") {
      // The API helper resolves to null for a status the caller allows.
      expect(options).toEqual({ allow: [404] });
      return label;
    }
    const [resource, search] = path.split("?");
    const query = Object.fromEntries(new URLSearchParams(search));
    if (resource === "/actions/workflows/ci.yml/runs") {
      expect(query).toMatchObject({ branch: "main", status: "success" });
      // A fork's pull request may come from a branch called main, so the event must be given.
      expect(["push", "workflow_dispatch"]).toContain(query.event);
      return { workflow_runs: runs.filter(({ event }) => event === query.event) };
    }
    if (resource === "/issues") {
      expect(query).toMatchObject({ labels: "publishing-paused", state: "open" });
      return paused;
    }
    throw new Error(`Unexpected request: ${path}`);
  });
}

describe("choosing the build to publish", () => {
  const choose = (purpose: Purpose, runId = "", answers = {}) =>
    chooseCandidate({ github: github(answers), purpose, runId });
  const candidate = (purpose: Purpose) => ({
    purpose,
    runId: String(RUN),
    runNumber: 800,
    commit: COMMIT,
  });

  it("takes the CI run that just passed on main", async () => {
    expect(await choose("routine", String(RUN))).toEqual(candidate("routine"));
  });

  it.each<Purpose>(["redeploy", "recover"])(
    "takes main's newest passed run when a %s names none",
    async (purpose) => {
      const older = ciRun({ id: 1, run_number: 799 });
      const answers = { runs: [ciRun(), older] };
      expect(await choose(purpose, "", answers)).toEqual(candidate(purpose));
    }
  );

  it("takes a build CI made by hand on main, which has no other way to renew an export", async () => {
    const manual = ciRun({ event: "workflow_dispatch" });
    expect(await choose("routine", String(RUN), { run: manual })).toEqual(candidate("routine"));
    const pushed = ciRun({ id: 1, run_number: 799 });
    const answers = { runs: [manual, pushed] };
    expect(await choose("redeploy", "", answers)).toEqual(candidate("redeploy"));
  });

  it("recovers the older build it is given", async () => {
    const answers = { runs: [newer, ciRun()] };
    expect(await choose("recover", String(RUN), answers)).toEqual(candidate("recover"));
  });

  it.each([
    ["a pull request's run", { event: "pull_request" }],
    ["a run of another branch", { head_branch: "feat/x" }],
    ["a failed run", { conclusion: "failure" }],
    ["an unfinished run", { conclusion: null }],
    ["another workflow's run", { path: ".github/workflows/version.yml" }],
  ])("refuses %s, even to recover", async (_, change) => {
    const run = ciRun(change);
    for (const purpose of ["routine", "recover"] as const)
      await expect(choose(purpose, String(RUN), { run })).rejects.toThrow(
        `Run ${RUN} is not a passed CI run of main`
      );
  });

  it("refuses a redeploy of a chosen run, which could take the Worker back unnoticed", async () => {
    await expect(choose("redeploy", String(RUN))).rejects.toThrow("Only a recovery");
  });

  it("refuses a run that is not an ID, and a purpose it does not know", async () => {
    for (const id of ["../../labels", `${RUN}/jobs`, `x${RUN}`])
      await expect(choose("recover", id)).rejects.toThrow("by its ID");
    await expect(choose("routine", "")).rejects.toThrow("by its ID");
    await expect(choose("rollback" as Purpose, String(RUN))).rejects.toThrow("purpose");
  });

  it("says so when main has no passed run", async () => {
    await expect(choose("redeploy", "", { runs: [] })).rejects.toThrow("no passed CI run");
  });
});

const build = (change: Json = {}) => ({
  site: "caitlyn-holland-vip",
  commit: COMMIT,
  buildId: "0b0f5c1e-6d0e-4a52-9f6e-0d8f6f1f2a11",
  builtAt: "2026-12-27T18:00:00.000Z",
  run: { id: String(RUN), attempt: 1 },
  fingerprint: "1".repeat(64),
  ...change,
});

describe("deciding whether to publish", () => {
  const live = build({ commit: "c".repeat(40), buildId: "live", fingerprint: "2".repeat(64) });
  const decide = (purpose: Purpose, answers = {}, served: Json | null = live) =>
    decidePublication({
      github: github(answers),
      candidate: { purpose, runId: String(RUN), runNumber: 800, commit: COMMIT },
      build: build(),
      live: served as ReturnType<typeof build> | null,
    });
  const unchanged = build({ commit: "c".repeat(40), buildId: "live" });

  it.each<Purpose>(["routine", "redeploy"])("publishes a %s", async (purpose) => {
    expect(await decide(purpose)).toEqual({ publish: true });
  });

  it("publishes routinely when the Worker's build is unknown or has no fingerprint", async () => {
    expect(await decide("routine", {}, null)).toEqual({ publish: true });
    const old: Json = { ...live };
    delete old.fingerprint;
    expect(await decide("routine", {}, old)).toEqual({ publish: true });
  });

  it("skips a routine run whose output the Worker already serves", async () => {
    expect(await decide("routine", {}, unchanged)).toEqual({
      publish: false,
      reason: "the Worker already serves this output",
    });
  });

  it("redeploys and recovers output the Worker already serves", async () => {
    expect(await decide("redeploy", {}, unchanged)).toEqual({ publish: true });
    expect(await decide("recover", { paused: [pause] }, unchanged)).toEqual({ publish: true });
  });

  it("skips a routine run once a newer build has passed", async () => {
    expect(await decide("routine", { runs: [newer, ciRun()] })).toEqual({
      publish: false,
      reason: `CI run ${RUN + 1} of main is newer`,
    });
  });

  it("goes on when GitHub does not list the run that just passed yet", async () => {
    const runs = [ciRun({ id: 1, run_number: 799 })];
    expect(await decide("routine", { runs })).toEqual({ publish: true });
  });

  it("refuses a redeploy that waited until a newer build passed", async () => {
    await expect(decide("redeploy", { runs: [newer, ciRun()] })).rejects.toThrow("is newer");
  });

  it("holds a routine run while publishing is paused", async () => {
    expect(await decide("routine", { paused: [pause] })).toEqual({
      publish: false,
      reason: "publishing is paused by #41",
    });
  });

  it("refuses a redeploy while publishing is paused", async () => {
    await expect(decide("redeploy", { paused: [pause] })).rejects.toThrow("paused by #41");
  });

  it("recovers an older build while publishing is paused", async () => {
    const answers = { paused: [pause], runs: [newer, ciRun()] };
    expect(await decide("recover", answers)).toEqual({ publish: true });
  });

  it("refuses to recover before routine publishing is paused", async () => {
    await expect(decide("recover")).rejects.toThrow("publishing-paused");
  });

  it.each<Purpose>(["routine", "redeploy", "recover"])(
    "refuses a %s when the pause label is gone, since no pause could be seen",
    async (purpose) => {
      await expect(decide(purpose, { label: null })).rejects.toThrow(
        /label is missing.*Create it again/
      );
    }
  );
});

describe("reading what an address serves", () => {
  const read = (response: () => Response) =>
    readIdentity("https://x.example.workers.dev", {
      fetchImpl: async (url) => {
        expect(String(url)).toBe("https://x.example.workers.dev/build.json");
        return response();
      },
      sleep: async () => {},
    });

  it("asks over the network, and again after a passing failure, when given nothing else", async () => {
    const answers = [new Response("", { status: 503 }), Response.json(build())];
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => answers.shift())
    );
    expect(await readIdentity("https://x.example.workers.dev")).toEqual(build());
    expect(delay).toHaveBeenCalledTimes(1);
  });

  it("returns the served identity", async () => {
    expect(await read(() => Response.json(build()))).toEqual(build());
  });

  it.each([
    ["nothing is there", () => new Response("Not found", { status: 404 })],
    ["an error answers in JSON", () => Response.json({ error: "no" }, { status: 404 })],
    ["a page answers instead", () => new Response("<h1>Hello</h1>")],
    ["the answer is no identity", () => Response.json(null)],
    ["the server keeps failing", () => new Response("", { status: 503 })],
    [
      "the address cannot be reached",
      () => {
        throw new TypeError("fetch failed");
      },
    ],
  ])("knows of none when %s", async (_, response) => {
    expect(await read(response)).toBeNull();
  });
});

describe("comparing the export with the live build", () => {
  let folder: string;
  const candidate = {
    purpose: "routine" as const,
    runId: String(RUN),
    runNumber: 800,
    commit: COMMIT,
  };

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "publish-gate-"));
    await writeFile(join(folder, "build.json"), JSON.stringify(build()));
  });
  afterEach(() => rm(folder, { recursive: true, force: true }));

  const compare = (served: Json | null, workerUrl = "https://x.example.workers.dev") =>
    compareWithLive({
      github: github(),
      candidate,
      exportRoot: folder,
      workerUrl,
      fetchImpl: async () => Response.json(served),
      sleep: async () => {},
    });

  it("reports both builds", async () => {
    const live = build({ commit: "c".repeat(40), fingerprint: "2".repeat(64) });
    const { publish, report } = await compare(live);
    expect(publish).toBe(true);
    expect(report).toContain("Cleared to publish");
    expect(report).toContain(COMMIT);
    expect(report).toContain("c".repeat(40));
  });

  it("skips a build the Worker already serves", async () => {
    const { publish, report } = await compare(build());
    expect(publish).toBe(false);
    expect(report).toContain("Not published: the Worker already serves this output.");
  });

  it.each([
    ["was published before builds had a fingerprint", { ...build(), fingerprint: undefined }],
    ["is unknown", null],
  ])("publishes when the live build %s", async (_, served) => {
    expect((await compare(served)).publish).toBe(true);
  });

  it.each([
    ["is not set", ""],
    ["is another host", "https://caitlyn.holland.vip"],
  ])("fails when WORKER_URL %s", async (_, workerUrl) => {
    await expect(compare(null, workerUrl)).rejects.toThrow("WORKER_URL");
  });
});

describe("checking the export against its CI run", () => {
  let folder: string;
  let root: string;
  let config: string;
  const candidate = {
    purpose: "routine" as const,
    runId: String(RUN),
    runNumber: 800,
    commit: COMMIT,
  };

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "publish-gate-"));
    root = join(folder, "out");
    config = join(folder, "wrangler.jsonc");
    await mkdir(join(root, "_next/static/next-build-id"), { recursive: true });
    await writeFile(join(root, "_next/static/next-build-id/_buildManifest.js"), "");
    await writeFile(join(root, "index.html"), "<h1>Caitlyn</h1>");
    await writeFile(config, "{}");
    await identify();
  });
  afterEach(() => rm(folder, { recursive: true, force: true }));

  const identify = async (change: Json = {}) => {
    const fingerprint = await fingerprintExport(root, config);
    await writeFile(join(root, "build.json"), JSON.stringify(build({ fingerprint, ...change })));
  };
  const check = () => checkBuild({ exportRoot: root, configFile: config, candidate });

  it("accepts the export that run built, unchanged", async () => {
    expect(await check()).toMatchObject({ commit: COMMIT, run: { id: String(RUN) } });
  });

  it.each([
    ["another site's", { site: "holland-vip" }],
    ["another commit's", { commit: "b".repeat(40) }],
    ["another run's", { run: { id: "1", attempt: 1 } }],
  ])("refuses %s export", async (_, change) => {
    await identify(change);
    await expect(check()).rejects.toThrow(`was not built by CI run ${RUN}`);
  });

  it("refuses an export changed since it was built", async () => {
    await writeFile(join(root, "index.html"), "<h1>Someone else</h1>");
    await expect(check()).rejects.toThrow("changed since CI built it");
  });

  it("refuses other hosting settings than it was built with", async () => {
    await writeFile(config, '{ "routes": ["caitlyn.holland.vip"] }');
    await expect(check()).rejects.toThrow("changed since CI built it");
  });
});

import { describe, expect, it, vi } from "vitest";
import { findRecord, readRecord } from "../../../scripts/worker-monitor.mjs";

const REPOSITORY = 1223070775;

type Json = Record<string, unknown>;

const artifact = (id: number, created: string, change: Json = {}, run: Json = {}) => ({
  id,
  name: "worker-deployment-record",
  expired: false,
  created_at: created,
  workflow_run: {
    id: id * 10,
    head_branch: "main",
    repository_id: REPOSITORY,
    head_repository_id: REPOSITORY,
    ...run,
  },
  ...change,
});

/** GitHub's artifact list, a page at a time. */
const github = (artifacts: Json[]) =>
  vi.fn(async (path: string) => {
    const [resource, search] = path.split("?");
    const query = new URLSearchParams(search);
    expect(resource).toBe("/actions/artifacts");
    expect(query.get("name")).toBe("worker-deployment-record");
    const size = Number(query.get("per_page"));
    const start = (Number(query.get("page")) - 1) * size;
    return { total_count: artifacts.length, artifacts: artifacts.slice(start, start + size) };
  });

describe("finding the last published build", () => {
  it("takes the newest record, wherever GitHub lists it", async () => {
    const records = [
      artifact(2, "2026-12-26T10:00:00Z"),
      artifact(3, "2026-12-27T10:00:00Z"),
      artifact(1, "2026-12-25T10:00:00Z"),
    ];
    expect(await findRecord(github(records))).toEqual({ artifactId: 3, runId: 30 });
  });

  it("looks past the first page", async () => {
    const old = Array.from({ length: 100 }, (_, i) => artifact(i + 1, "2026-12-01T10:00:00Z"));
    const records = [...old, artifact(500, "2026-12-27T10:00:00Z")];
    expect(await findRecord(github(records))).toEqual({ artifactId: 500, runId: 5000 });
  });

  it.each([
    ["is from a fork, whose branch may be called main too", {}, { head_repository_id: 1 }],
    ["is from another branch", {}, { head_branch: "feat/x" }],
    ["has expired", { expired: true }, {}],
  ])("ignores a newer record that %s", async (_, change, run) => {
    const records = [
      artifact(9, "2026-12-27T10:00:00Z", change, run),
      artifact(1, "2026-12-25T10:00:00Z"),
    ];
    expect(await findRecord(github(records))).toEqual({ artifactId: 1, runId: 10 });
  });

  it("fails when no record is left", async () => {
    await expect(findRecord(github([]))).rejects.toThrow("No record");
  });
});

describe("reading a record", () => {
  const record = {
    build: { site: "caitlyn-holland-vip", commit: "a".repeat(40) },
    worker: { targets: ["https://x.example.workers.dev"] },
    verified: true,
  };

  it("returns the deployment to check", () => {
    expect(readRecord(JSON.stringify(record))).toEqual(record);
  });

  it.each([
    ["another site", { ...record, build: { ...record.build, site: "holland-vip" } }],
    ["no full commit", { ...record, build: { ...record.build, commit: "main" } }],
    ["more than a commit", { ...record, build: { ...record.build, commit: "a".repeat(41) } }],
    [
      "a commit with a prefix",
      { ...record, build: { ...record.build, commit: `x${"a".repeat(40)}` } },
    ],
  ])("refuses a record of %s", (_, changed) => {
    expect(() => readRecord(JSON.stringify(changed))).toThrow("does not name a build");
  });
});

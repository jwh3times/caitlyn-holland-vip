import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { addSummary, setOutputs } from "../../../scripts/step-output.mjs";

describe("what a step hands to GitHub Actions", () => {
  let folder: string;
  let file: string;

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "step-output-"));
    file = join(folder, "file");
  });
  afterEach(() => rm(folder, { recursive: true, force: true }));

  it("adds outputs to those already set, one to a line", async () => {
    await setOutputs({ publish: false }, { GITHUB_OUTPUT: file });
    await setOutputs({ commit: "abc", "run-id": 7 }, { GITHUB_OUTPUT: file });
    expect(await readFile(file, "utf8")).toBe("publish=false\ncommit=abc\nrun-id=7\n");
  });

  it("refuses an output that would set another one", async () => {
    await expect(
      setOutputs({ commit: "abc\npublish=true" }, { GITHUB_OUTPUT: file })
    ).rejects.toThrow("commit");
  });

  it("adds to the run's summary", async () => {
    await addSummary("### One\n", { GITHUB_STEP_SUMMARY: file });
    await addSummary("### Two\n", { GITHUB_STEP_SUMMARY: file });
    expect(await readFile(file, "utf8")).toBe("### One\n### Two\n");
  });

  it("does nothing outside GitHub Actions", async () => {
    await expect(setOutputs({ publish: true }, {})).resolves.toBeUndefined();
    await expect(addSummary("### One\n", {})).resolves.toBeUndefined();
  });
});

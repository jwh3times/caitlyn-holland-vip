import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { writeBuildManifest } from "../../../scripts/build-manifest.mjs";
import { fingerprintExport } from "../../../scripts/export-fingerprint.mjs";

const RUN = { GITHUB_RUN_ID: "7012345678", GITHUB_RUN_ATTEMPT: "2" };

describe("build manifest", () => {
  let checkout: string;
  let out: string;
  let head: string;
  let config: string;

  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
      cwd: checkout,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();

  beforeEach(async () => {
    checkout = await mkdtemp(join(tmpdir(), "build-manifest-"));
    out = join(checkout, "out");
    git("init");
    git("commit", "--allow-empty", "--no-gpg-sign", "-m", "first");
    head = git("rev-parse", "HEAD");
    await mkdir(out);
    await writeFile(join(out, "index.html"), "<h1>Home</h1>");
    await mkdir(join(out, "_next/static/some-next-build-id"), { recursive: true });
    await writeFile(join(out, "_next/static/some-next-build-id/_buildManifest.js"), "");
    config = join(checkout, "wrangler.jsonc");
    await writeFile(config, "{}");
  });
  afterEach(() => rm(checkout, { recursive: true, force: true }));

  it("publishes the site, the checked-out commit, the build and the run beside the pages", async () => {
    // Actions names the commit that triggered the run, which need not be the one checked out.
    await writeBuildManifest(out, { ...RUN, GITHUB_SHA: "f".repeat(40) }, config);
    const manifest = JSON.parse(await readFile(join(out, "build.json"), "utf8"));
    expect(manifest).toEqual({
      site: "caitlyn-holland-vip",
      commit: head,
      buildId: expect.stringMatching(/^[0-9a-f-]{36}$/),
      builtAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/),
      run: { id: "7012345678", attempt: 2 },
      fingerprint: await fingerprintExport(out, config),
    });
    expect(Math.abs(Date.now() - Date.parse(manifest.builtAt))).toBeLessThan(60_000);
  });

  it("takes the repository's own hosting settings when it is given none", async () => {
    const { fingerprint } = await writeBuildManifest(out, RUN);
    expect(fingerprint).toBe(await fingerprintExport(out, "wrangler.jsonc"));
    expect(fingerprint).not.toBe(await fingerprintExport(out, config));
  });

  it("tells two builds of one commit apart", async () => {
    const first = await writeBuildManifest(out, RUN, config);
    await rm(join(out, "build.json"));
    const second = await writeBuildManifest(out, RUN, config);
    expect(second.commit).toBe(first.commit);
    expect(second.buildId).not.toBe(first.buildId);
  });

  it("never gives an export a second identity", async () => {
    const first = await writeBuildManifest(out, RUN, config);
    await expect(writeBuildManifest(out, RUN, config)).rejects.toThrow("EEXIST");
    expect(JSON.parse(await readFile(join(out, "build.json"), "utf8"))).toEqual(first);
  });

  it.each([
    ["no run", {}],
    ["no attempt", { GITHUB_RUN_ID: "7012345678" }],
    ["a malformed run", { ...RUN, GITHUB_RUN_ID: "latest" }],
    ["a run that only starts with a number", { ...RUN, GITHUB_RUN_ID: "123abc" }],
    ["a run that only ends with a number", { ...RUN, GITHUB_RUN_ID: "abc123" }],
    ["an attempt before the first", { ...RUN, GITHUB_RUN_ATTEMPT: "0" }],
  ])("refuses a build with %s", async (_, env) => {
    await expect(writeBuildManifest(out, env, config)).rejects.toThrow("GITHUB_RUN_");
    await expect(readFile(join(out, "build.json"))).rejects.toThrow("ENOENT");
  });

  it("refuses an export that was never built", async () => {
    await rm(join(out, "index.html"));
    await expect(writeBuildManifest(out, RUN, config)).rejects.toThrow("ENOENT");
    await expect(readFile(join(out, "build.json"))).rejects.toThrow("ENOENT");
  });
});

import { describe, expect, it, vi } from "vitest";
import { readDeployment, verifyWorker } from "../../../scripts/verify-worker.mjs";
import { declaredHeaders, WORKERS_DEV } from "./declared-headers";

const URL_ = "https://caitlyn-holland-vip.example.workers.dev";
const LIVE = "https://caitlyn.holland.vip";
const VERSION = "095f00a7-23a7-43b7-a227-e4c97cab5f22";
const DEPLOYMENT = "1a88955c-2fbd-4a72-9d9b-3ba1e59842f2";
const MANIFEST = {
  site: "caitlyn-holland-vip",
  commit: "a".repeat(40),
  buildId: "0b0f5c1e-6d0e-4a52-9f6e-0d8f6f1f2a11",
  builtAt: "2026-12-22T18:00:00.000Z",
  run: { id: "7012345678", attempt: 1 },
};

/** The lines `wrangler deploy` writes to WRANGLER_OUTPUT_FILE_PATH. */
const output = (deploy: object = {}) =>
  [
    { type: "wrangler-session", version: 1, command_line_args: ["deploy"] },
    {
      type: "deploy",
      version: 1,
      worker_name: "caitlyn-holland-vip",
      version_id: VERSION,
      targets: [URL_],
      ...deploy,
    },
  ]
    .map((line) => `${JSON.stringify(line)}\n`)
    .join("");

/** What `wrangler deployments status --json` prints. */
const status = (versions = [{ version_id: VERSION, percentage: 100 }]) =>
  JSON.stringify({ id: DEPLOYMENT, source: "wrangler", strategy: "percentage", versions });

const siteHeaders = [...declaredHeaders(), ...declaredHeaders(WORKERS_DEV)];

type Page = { status?: number; body?: string; headers?: Record<string, string | null> };

/**
 * A deployed site; `pages` replaces what it answers on a path. The live site has no manifest while
 * Pages serves it; `live` replaces that answer.
 */
function site(pages: Record<string, Page | (() => Page)> = {}, live: Page = { status: 404 }) {
  const fetchImpl = vi.fn(async (input: URL | string) => {
    const { origin, pathname } = new URL(input);
    if (origin === LIVE && pathname === "/build.json") {
      return new Response(live.body ?? "<h1>Page Not Found</h1>", { status: live.status ?? 200 });
    }
    expect(origin).toBe(URL_);
    const normal: Record<string, Page> = {
      "/": { body: "<title>Caitlyn Holland</title>" },
      "/build.json": { body: JSON.stringify(MANIFEST) },
      "/sitemap.xml": { body: "<urlset/>" },
      "/robots.txt": { body: "User-Agent: *" },
    };
    const missing = { status: 404, body: "<h1>Page Not Found</h1>" };
    const usual = normal[pathname] ?? missing;
    const change = pages[pathname];
    const page = { ...usual, ...(typeof change === "function" ? change() : change) };
    const headers = new Headers(siteHeaders);
    for (const [name, value] of Object.entries(page.headers ?? {})) {
      if (value === null) headers.delete(name);
      else headers.set(name, value);
    }
    return new Response(page.body, { status: page.status ?? 200, headers });
  });
  return { fetchImpl, sleep: vi.fn(async () => {}) };
}

const read = (input: { output?: string; status?: string } = {}) =>
  readDeployment({ output: output(), status: status(), manifest: MANIFEST, ...input });

const verify = async (deployed = site(), input: { output?: string; status?: string } = {}) =>
  verifyWorker({ deployment: read(input), attempts: 6, ...deployed });

describe("Worker deployment verification", () => {
  it("ties the build to the Worker version and deployment, before anything is checked", () => {
    const targets = ["caitlyn.holland.vip (custom domain)"];
    expect(read({ output: output({ targets }) })).toEqual({
      build: MANIFEST,
      worker: {
        name: "caitlyn-holland-vip",
        versionId: VERSION,
        deploymentId: DEPLOYMENT,
        traffic: [{ versionId: VERSION, percentage: 100 }],
        targets,
      },
    });
  });

  it("records nothing about the person who deployed", () => {
    const { versions } = JSON.parse(status());
    const authored = JSON.stringify({ id: DEPLOYMENT, author_email: "a@example.com", versions });
    expect(JSON.stringify(read({ status: authored }))).not.toContain("a@example.com");
  });

  it("returns the address of a verified deployment", async () => {
    expect(await verify()).toBe(URL_);
  });

  it("waits while the previous build, or nothing yet, answers", async () => {
    const answers: Array<() => Page> = [
      () => {
        throw new TypeError("fetch failed");
      },
      () => ({ body: JSON.stringify({ ...MANIFEST, buildId: "previous" }) }),
    ];
    const deployed = site({ "/build.json": () => answers.shift()?.() ?? {} });
    await expect(verify(deployed)).resolves.toBe(URL_);
    expect(deployed.sleep).toHaveBeenCalledTimes(4);
  });

  it("starts counting again when the previous build answers between two right answers", async () => {
    const previous = { body: JSON.stringify({ ...MANIFEST, buildId: "previous" }) };
    const answers: Page[] = [{}, {}, previous, {}, {}];
    await expect(
      verify(site({ "/build.json": () => answers.shift() ?? previous }))
    ).rejects.toThrow("does not serve build");
  });

  it("starts counting again when a request fails between two right answers", async () => {
    const previous = { body: JSON.stringify({ ...MANIFEST, buildId: "previous" }) };
    const failure = () => {
      throw new TypeError("fetch failed");
    };
    const right = () => ({});
    const answers: Array<() => Page> = [right, right, failure, right, right];
    await expect(
      verify(site({ "/build.json": () => answers.shift()?.() ?? previous }))
    ).rejects.toThrow("does not serve build");
  });

  it("fails when the live site serves the build too", async () => {
    // Wrangler reports the targets its own config names, never a domain attached in the dashboard.
    const live = { body: JSON.stringify(MANIFEST) };
    await expect(verify(site({}, live))).rejects.toThrow(`${LIVE} must not serve this build`);
  });

  it("passes when the live site has a build of its own", async () => {
    const live = { body: JSON.stringify({ ...MANIFEST, buildId: "live" }) };
    await expect(verify(site({}, live))).resolves.toBe(URL_);
  });

  it("rides out one failed request while checking search and analytics", async () => {
    let visits = 0;
    // The smoke checks make the first visit.
    const flaky = site({ "/": () => (++visits === 2 ? { status: 503 } : {}) });
    await expect(verify(flaky)).resolves.toBe(URL_);
    expect(visits).toBe(3);
  });

  it.each([
    ["commit", { ...MANIFEST, commit: "b".repeat(40) }],
    ["build of the same commit", { ...MANIFEST, buildId: "another" }],
    ["run attempt", { ...MANIFEST, run: { ...MANIFEST.run, attempt: 2 } }],
    ["site", { ...MANIFEST, site: "holland-vip" }],
  ])("fails when another %s keeps answering", async (_, served) => {
    await expect(verify(site({ "/build.json": { body: JSON.stringify(served) } }))).rejects.toThrow(
      `${URL_} does not serve build ${MANIFEST.buildId}`
    );
  });

  it.each([
    ["is missing", { status: 404 }],
    ["is not a manifest", { body: "<h1>Page Not Found</h1>" }],
  ])("fails when the served manifest %s", async (_, page) => {
    await expect(verify(site({ "/build.json": page }))).rejects.toThrow("does not serve build");
  });

  it.each(["/", "/__smoke_missing_page__"])("fails when search may index %s", async (path) => {
    await expect(verify(site({ [path]: { headers: { "x-robots-tag": null } } }))).rejects.toThrow(
      `${path} must answer noindex`
    );
  });

  it.each([
    ["/", "<title>Caitlyn Holland</title>"],
    ["/__smoke_missing_page__", "<h1>Page Not Found</h1>"],
  ])("fails when %s loads production analytics", async (path, page) => {
    const body = `${page}<script src="https://static.cloudflareinsights.com/beacon.min.js">`;
    await expect(verify(site({ [path]: { body } }))).rejects.toThrow(
      `${path} must not load production analytics`
    );
  });

  it("fails when the live-site smoke checks do", async () => {
    const weakened = site({ "/": { headers: { "x-frame-options": "ALLOWALL" } } });
    await expect(verify(weakened)).rejects.toThrow("security-header validation failed");
  });

  it.each([
    ["the custom domain", [URL_, "caitlyn.holland.vip (custom domain)"]],
    ["only the custom domain", ["caitlyn.holland.vip (custom domain)"]],
    ["a host that only starts like workers.dev", [URL_ + ".example.com"]],
    ["nothing", []],
  ])("fails when the deploy reached %s", async (_, targets) => {
    const deployed = site();
    await expect(verify(deployed, { output: output({ targets }) })).rejects.toThrow(
      "only on workers.dev"
    );
    expect(deployed.fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    ["no deployment", output().split("\n")[0]],
    ["a deployment without a version", output({ version_id: null })],
  ])("fails when Wrangler recorded %s", async (_, recorded) => {
    await expect(verify(site(), { output: recorded })).rejects.toThrow("recorded no deployment");
  });

  it.each([
    ["another version", [{ version_id: "another", percentage: 100 }]],
    ["part of the traffic", [{ version_id: VERSION, percentage: 50 }]],
    [
      "this version beside an idle one",
      [
        { version_id: VERSION, percentage: 100 },
        { version_id: "another", percentage: 0 },
      ],
    ],
    [
      "a split between versions",
      [
        { version_id: VERSION, percentage: 50 },
        { version_id: "another", percentage: 50 },
      ],
    ],
  ])("fails when the active deployment is %s", async (_, versions) => {
    await expect(verify(site(), { status: status(versions) })).rejects.toThrow(
      `does not send all traffic to version ${VERSION}`
    );
  });
});

import { setTimeout as delay } from "node:timers/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readDeployment, verifyWorker } from "../../../scripts/verify-worker.mjs";
import { declaredHeaders, WORKERS_DEV } from "./declared-headers";

// The clock the scripts use when they are given none.
vi.mock("node:timers/promises", () => {
  const setTimeout = vi.fn(async () => {});
  return { setTimeout, default: { setTimeout } };
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(delay).mockClear();
});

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
  fingerprint: "1".repeat(64),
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
 * Pages serves it; `live` replaces that answer. Once the domain is `routed`, the Worker answers there
 * too, where search may index it; `routed` replaces what it answers there.
 */
function site(
  pages: Record<string, Page | (() => Page)> = {},
  live: Page = { status: 404 },
  routed?: Record<string, Page>
) {
  const fetchImpl = vi.fn(async (input: URL | string) => {
    const { origin, pathname } = new URL(input);
    if (!routed && origin === LIVE && pathname === "/build.json") {
      return new Response(live.body ?? "<h1>Page Not Found</h1>", { status: live.status ?? 200 });
    }
    expect(routed ? [URL_, LIVE] : [URL_]).toContain(origin);
    const onDomain = origin === LIVE;
    const normal: Record<string, Page> = {
      "/": { body: "<title>Caitlyn Holland</title>" },
      "/build.json": { body: JSON.stringify(MANIFEST) },
      "/sitemap.xml": { body: "<urlset/>" },
      "/robots.txt": { body: "User-Agent: *" },
    };
    const missing = { status: 404, body: "<h1>Page Not Found</h1>" };
    const usual = normal[pathname] ?? missing;
    const change = onDomain ? routed?.[pathname] : pages[pathname];
    const page = { ...usual, ...(typeof change === "function" ? change() : change) };
    const headers = new Headers(onDomain ? declaredHeaders() : siteHeaders);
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
  verifyWorker({ deployment: read(input), workerUrl: URL_, attempts: 6, ...deployed });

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

  it("gives a deployment three minutes to settle when it is told nothing else", async () => {
    const previous = { body: JSON.stringify({ ...MANIFEST, buildId: "previous" }) };
    const wrongAnswers = (count: number) => {
      let left = count;
      return site({ "/build.json": () => (left-- > 0 ? previous : {}) });
    };
    const verifyByDefault = (deployed: ReturnType<typeof site>) => {
      vi.stubGlobal("fetch", deployed.fetchImpl);
      return verifyWorker({ deployment: read(), workerUrl: URL_ });
    };
    // Thirty-six tries, five seconds apart, of which the last three must be right.
    await expect(verifyByDefault(wrongAnswers(33))).resolves.toBe(URL_);
    expect(vi.mocked(delay).mock.calls).toEqual(Array(35).fill([5000]));
    await expect(verifyByDefault(wrongAnswers(34))).rejects.toThrow("does not serve build");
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

  it("says what answered last in place of the build", async () => {
    const gone = site({ "/build.json": { status: 404, body: "Not found here" } });
    await expect(verify(gone)).rejects.toThrow("last wrong answer: HTTP 404 Not found here");
    const unreachable = site({
      "/build.json": () => {
        throw new TypeError("fetch failed");
      },
    });
    await expect(verify(unreachable)).rejects.toThrow("last wrong answer: fetch failed");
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

  describe("once the domain is routed to the Worker", () => {
    const DOMAIN = "caitlyn.holland.vip (custom domain)";
    const verifyRouted = (deployed: ReturnType<typeof site>, targets = [URL_, DOMAIN]) =>
      verify(deployed, { output: output({ targets }) });

    it.each([
      ["as wrangler.jsonc names it", [URL_, DOMAIN]],
      [
        "with its zone, in either order",
        [`${DOMAIN.slice(0, -1)} - zone name: holland.vip)`, URL_],
      ],
    ])("verifies the domain beside workers.dev, %s", async (_, targets) => {
      const deployed = site({}, {}, {});
      await expect(verifyRouted(deployed, targets)).resolves.toBe(URL_);
      const asked = deployed.fetchImpl.mock.calls.map(([url]) => String(url));
      expect(asked).toContain(`${LIVE}/build.json`);
      expect(asked).toContain(`${LIVE}/__smoke_missing_page__`);
    });

    it.each([
      ["another build", { body: JSON.stringify({ ...MANIFEST, buildId: "pages" }) }],
      ["no identity", { status: 404 }],
    ])("fails when the domain keeps serving %s", async (_, page) => {
      await expect(verifyRouted(site({}, {}, { "/build.json": page }))).rejects.toThrow(
        `${LIVE} does not serve build ${MANIFEST.buildId}`
      );
    });

    it("fails when the domain fails the smoke checks", async () => {
      const weakened = { "/": { headers: { "x-frame-options": "ALLOWALL" } } };
      await expect(verifyRouted(site({}, {}, weakened))).rejects.toThrow(
        "security-header validation failed"
      );
    });

    it("still verifies the workers.dev address", async () => {
      const indexed = { "/": { headers: { "x-robots-tag": null } } };
      await expect(verifyRouted(site(indexed, {}, {}))).rejects.toThrow("/ must answer noindex");
    });

    it("fails when the domain is hidden from search", async () => {
      const hidden = { "/": { headers: { "x-robots-tag": "noindex" } } };
      await expect(verifyRouted(site({}, {}, hidden))).rejects.toThrow("must not answer noindex");
    });
  });

  it("fails when Wrangler published another address than the designated one", async () => {
    const deployed = site();
    const targets = ["https://caitlyn-holland-vip.other.workers.dev"];
    await expect(verify(deployed, { output: output({ targets }) })).rejects.toThrow(
      `published on ${targets[0]}, which WORKER_URL does not name`
    );
    expect(deployed.fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    ["another domain", [URL_, "holland.vip (custom domain)"]],
    [
      "a domain that only starts like the site's",
      [URL_, "caitlyn.holland.vip.example.com (custom domain)"],
    ],
    ["something after the domain", [URL_, "caitlyn.holland.vip (custom domain) and more"]],
    ["a route in place of a domain", [URL_, "caitlyn.holland.vip/*"]],
    ["two addresses beside the domain", [URL_, URL_, "caitlyn.holland.vip (custom domain)"]],
    ["only the custom domain", ["caitlyn.holland.vip (custom domain)"]],
    ["a host that only starts like workers.dev", [URL_ + ".example.com"]],
    ["nothing", []],
  ])("fails when the deploy reached %s", async (_, targets) => {
    const deployed = site();
    await expect(verify(deployed, { output: output({ targets }) })).rejects.toThrow(
      `only on workers.dev and caitlyn.holland.vip, not on: ${targets.join(", ") || "nothing"}`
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

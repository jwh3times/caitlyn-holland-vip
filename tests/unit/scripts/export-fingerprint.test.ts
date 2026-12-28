import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fingerprintExport } from "../../../scripts/export-fingerprint.mjs";

describe("export fingerprint", () => {
  let folder: string;
  let exports = 0;

  beforeEach(async () => {
    folder = await mkdtemp(join(tmpdir(), "export-fingerprint-"));
  });
  afterEach(() => rm(folder, { recursive: true, force: true }));

  /** Writes an export as one `next build` leaves it, and takes its fingerprint. */
  async function fingerprint({
    id = "-Ze2T0zbD4o9m92exCU9R",
    lastmod = "2026-12-27T22:55:17.365Z",
    manifest = "one",
    config = '{ "name": "caitlyn-holland-vip" }',
    files = {},
  }: {
    id?: string;
    lastmod?: string;
    manifest?: string;
    config?: string;
    files?: Record<string, string | Buffer | null>;
  } = {}) {
    const root = join(folder, String(++exports));
    const all = {
      "index.html": `<h1>Caitlyn</h1><script src="/_next/static/${id}/_buildManifest.js"></script>`,
      "index.txt": `0:{"b":"${id}"}\n1:{"b":"${id}"}`,
      [`_next/static/${id}/_buildManifest.js`]: "self.__BUILD_MANIFEST={}",
      "_next/static/chunks/app.js": "console.log(1)",
      "sitemap.xml": `<url><loc>https://caitlyn.holland.vip</loc><lastmod>${lastmod}</lastmod></url>`,
      "build.json": manifest,
      ...files,
    };
    for (const [path, body] of Object.entries(all)) {
      if (body === null) continue;
      await mkdir(dirname(join(root, path)), { recursive: true });
      await writeFile(join(root, path), body);
    }
    await writeFile(join(folder, "wrangler.jsonc"), config);
    return fingerprintExport(root, join(folder, "wrangler.jsonc"));
  }

  it("is the same for two builds of the same site", async () => {
    const first = await fingerprint();
    expect(first).toMatch(/^[0-9a-f]{64}$/);
    // What differs between two runs of `next build`, and the identity each build is given.
    const second = await fingerprint({
      id: "z2j5YIHTQzNQ-Iqyb9HjA",
      lastmod: "2026-12-28T10:00:00.000Z",
      manifest: "two",
    });
    expect(second).toBe(first);
  });

  it.each([
    ["a page's words", { files: { "about.html": "<h1>About</h1>" } }],
    ["a script", { files: { "_next/static/chunks/app.js": "console.log(2)" } }],
    ["the headers", { files: { _headers: "/*\n  X-Frame-Options: DENY" } }],
    ["a page's own build.json", { files: { "notes/build.json": "{}" } }],
    ["the hosting settings", { config: '{ "name": "caitlyn-holland-vip", "routes": [] }' }],
    ["a sitemap address", { files: { "sitemap.xml": "<url><loc>https://other</loc></url>" } }],
  ])("changes with %s", async (_, change) => {
    expect(await fingerprint(change)).not.toBe(await fingerprint());
  });

  it("changes with a date outside the sitemap", async () => {
    const feed = (date: string) => ({ files: { "feed.xml": `<lastmod>${date}</lastmod>` } });
    expect(await fingerprint(feed("2026"))).not.toBe(await fingerprint(feed("2027")));
  });

  it("changes when a file is renamed, removed or split", async () => {
    const seen = [
      await fingerprint({ files: { "a.txt": "one", "b.txt": "two" } }),
      await fingerprint({ files: { "a.txt": "one", "c.txt": "two" } }),
      await fingerprint({ files: { "a.txt": "one" } }),
      await fingerprint({ files: { "a.txt": "onetwo" } }),
    ];
    expect(new Set(seen).size).toBe(4);
  });

  it("tells binary files apart that are not valid text", async () => {
    const image = (byte: number) => ({ files: { "me.webp": Buffer.from([0x52, byte]) } });
    expect(await fingerprint(image(0xff))).not.toBe(await fingerprint(image(0xfe)));
  });

  it("refuses an export whose Next.js build ID it cannot tell", async () => {
    await expect(
      fingerprint({ files: { "_next/static/-Ze2T0zbD4o9m92exCU9R/_buildManifest.js": null } })
    ).rejects.toThrow("one Next.js build ID");
    await expect(
      fingerprint({ files: { "_next/static/another/_buildManifest.js": "" } })
    ).rejects.toThrow("one Next.js build ID");
  });
});

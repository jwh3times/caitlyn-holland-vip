import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { validateExportHeaders } from "../../../scripts/validate-export-headers.mjs";

const temporary: string[] = [];
async function fixture(change = (text: string) => text) {
  const root = await mkdtemp(join(tmpdir(), "compat-csp-test-"));
  temporary.push(root);
  const out = join(root, "out");
  await mkdir(out);
  const headers = join(root, "source-headers");
  const source = change(await readFile("public/_headers", "utf8"));
  await writeFile(headers, source);
  await writeFile(join(out, "_headers"), source);
  await writeFile(join(out, "index.html"), "<script>window.ready=true</script>");
  await writeFile(join(out, "404.html"), "<p>Page Not Found</p>");
  return { out, headers, source };
}
afterEach(async () => {
  await Promise.all(temporary.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});
const WORKERS_DEV_RULE = "https://:worker.:subdomain.workers.dev/*\n  X-Robots-Tag: noindex\n";
const RULES = "Expected one global header rule, then the workers.dev rule";
const POLICY = "Invalid export security policy";

describe("static compatibility export headers", () => {
  it("validates copied policy without adding hashes, cache overrides or rewriting files", async () => {
    const { out, headers, source } = await fixture();
    await validateExportHeaders(out, headers);
    expect(await readFile(join(out, "_headers"), "utf8")).toBe(source);
    expect(source).not.toContain("sha256-");
    expect(source).not.toContain("no-transform");
  });
  it("rejects stale generated headers without modifying them", async () => {
    const { out, headers } = await fixture();
    await writeFile(join(out, "_headers"), "stale");
    await expect(validateExportHeaders(out, headers)).rejects.toThrow("match public/_headers");
    expect(await readFile(join(out, "_headers"), "utf8")).toBe("stale");
  });
  it.each(["index.html", "404.html"])("requires %s", async (file) => {
    const { out, headers } = await fixture();
    await rm(join(out, file));
    await expect(validateExportHeaders(out, headers)).rejects.toThrow();
  });
  it.each<[string, string, (source: string) => string]>([
    ["another path's rule", RULES, (s) => s + "\n/other\n  X-Frame-Options: DENY\n"],
    ["a second site-wide rule", RULES, (s) => s + "/*\n  X-Frame-Options: DENY\n"],
    ["no workers.dev rule", RULES, (s) => s.replace(WORKERS_DEV_RULE, "")],
    ["an overlong line", "2,000 characters", (s) => s + "#".repeat(2001)],
    [
      "a script hash",
      POLICY,
      (s) => s.replace("script-src 'self'", "script-src 'self' 'sha256-abc='"),
    ],
    ["no analytics origin", POLICY, (s) => s.replace("https://static.cloudflareinsights.com", "")],
    ["open object sources", POLICY, (s) => s.replace("object-src 'none'", "object-src *")],
    ["no-transform", POLICY, (s) => s.replace("/*\n", "/*\n  Cache-Control: no-transform\n")],
    [
      "noindex on the site itself",
      "must stay open to search",
      (s) => s.replace("/*\n", "/*\n  X-Robots-Tag: noindex\n"),
    ],
    [
      "an indexable workers.dev",
      "must only add noindex",
      (s) => s.replace("X-Robots-Tag: noindex", "X-Robots-Tag: all"),
    ],
    [
      "another workers.dev header",
      "must only add noindex",
      (s) => s.replace(WORKERS_DEV_RULE, `${WORKERS_DEV_RULE}  X-Frame-Options: DENY\n`),
    ],
  ])("rejects %s", async (_, reason, change) => {
    const { out, headers, source } = await fixture(change);
    expect(source).not.toBe(await readFile("public/_headers", "utf8"));
    await expect(validateExportHeaders(out, headers)).rejects.toThrow(reason);
    expect(await readFile(join(out, "_headers"), "utf8")).toBe(source);
  });
});

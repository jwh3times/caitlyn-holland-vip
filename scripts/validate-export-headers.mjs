import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateSecurityHeaders } from "./smoke.mjs";

/** Workers Static Assets serves the export on this host too, and only there must hide it from search. */
const WORKERS_DEV = "https://:worker.:subdomain.workers.dev/*";

/** Validate the copied compatibility policy without generating or rewriting it. */
export async function validateExportHeaders(
  exportRoot = resolve("out"),
  sourcePath = resolve("public/_headers")
) {
  const source = await readFile(sourcePath, "utf8");
  const exported = await readFile(join(exportRoot, "_headers"), "utf8");
  assert.equal(exported, source, "Exported headers must match public/_headers exactly");
  for (const name of ["index.html", "404.html"]) await access(join(exportRoot, name));
  const lines = source.split(/\r?\n/);
  /** @type {Array<{ path: string, entries: Array<[string, string]> }>} */
  const rules = [];
  for (const line of lines) {
    assert(line.length <= 2000, "Header line exceeds Cloudflare's 2,000 characters");
    if (/^(\/|https?:\/\/)/.test(line)) rules.push({ path: line.trim(), entries: [] });
    if (!/^\s+[^#\s][^:]*:/.test(line)) continue;
    const colon = line.indexOf(":");
    rules.at(-1)?.entries.push([line.slice(0, colon).trim(), line.slice(colon + 1).trim()]);
  }
  assert.deepEqual(
    rules.map(({ path }) => path),
    ["/*", WORKERS_DEV],
    "Expected one global header rule, then the workers.dev rule"
  );
  const [site, workersDev] = rules.map(({ entries }) => new Headers(entries));
  assert.deepEqual(validateSecurityHeaders(site), [], "Invalid export security policy");
  assert(!site.has("x-robots-tag"), "The site itself must stay open to search");
  assert.deepEqual(
    [...workersDev],
    [["x-robots-tag", "noindex"]],
    "The workers.dev rule must only add noindex"
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    await validateExportHeaders();
    console.log("Static compatibility headers validated.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

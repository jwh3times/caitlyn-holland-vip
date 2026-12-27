import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";

/** The build's own identity, which scripts/build-manifest.mjs writes with the fingerprint in it. */
const IDENTITY = "build.json";
const NEXT_MANIFEST = /^_next\/static\/[^/]+\/_buildManifest\.js$/;

/**
 * Identifies what an export shows and how it is hosted. Two builds of the same site get the same
 * fingerprint, though `next build` gives each a random ID, in file names and inside files, and the
 * sitemap the time it was built.
 *
 * @param {string} exportRoot
 * @param {string} configFile the wrangler.jsonc it is published with
 * @returns {Promise<string>}
 */
export async function fingerprintExport(exportRoot, configFile) {
  const files = (await readdir(exportRoot, { recursive: true, withFileTypes: true }))
    .filter((entry) => !entry.isDirectory())
    .map((entry) => relative(exportRoot, join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
    .filter((path) => path !== IDENTITY);
  const buildIds = files
    .filter((path) => NEXT_MANIFEST.test(path))
    .map((path) => basename(dirname(path)));
  assert(
    buildIds.length === 1,
    `The export must have one Next.js build ID, not ${buildIds.length}`
  );
  const [buildId] = buildIds;

  const contents = await Promise.all(
    files.map(async (path) => {
      // latin1 keeps every byte of an image apart, which utf8 would not.
      let body = (await readFile(join(exportRoot, path), "latin1")).replaceAll(buildId, "");
      if (path === "sitemap.xml") body = body.replace(/<lastmod>[^<]*<\/lastmod>/g, "");
      return `${path.replaceAll(buildId, "")} ${sha256(body)}`;
    })
  );
  const config = sha256(await readFile(configFile, "latin1"));
  return sha256([...contents.sort(), config].join("\n"));
}

/** @param {string} text latin1 */
const sha256 = (text) => createHash("sha256").update(text, "latin1").digest("hex");

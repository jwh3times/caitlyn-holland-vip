import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { githubApi } from "./preview-apis.mjs";

/**
 * @typedef {import("./preview-apis.mjs").Api} Api
 * @typedef {import("./preview-source.mjs").PreviewSource} PreviewSource
 * @typedef {import("./verify-preview.mjs").PublishedPreview & { verified: boolean }} PreviewRecord
 */

/** Finds the comment again. Only the workflow's own account counts, since anyone can copy it. */
const MARKER = "<!-- worker-preview -->";
const AUTHOR = "github-actions[bot]";

const table = (rows) =>
  ["| | |", "| --- | --- |", ...rows.map(([name, value]) => `| ${name} | ${value} |`)].join("\n");

/**
 * What the pull request says about its preview.
 * @param {{ source: PreviewSource, record: PreviewRecord | null, runUrl: string }} options `record`
 *   is null when the run stopped before publishing anything.
 */
export function previewReport({ source, record, runUrl }) {
  const log = `[workflow run](${runUrl})`;
  if (!record) {
    return [
      MARKER,
      "### Worker preview",
      table([
        ["Status", `❌ Not published, see the ${log}`],
        ["Commit", source.headSha],
      ]),
      "An earlier commit's preview, if there was one, has not changed.",
    ].join("\n\n");
  }
  const { build, preview, verified } = record;
  const commit =
    build.commit === source.headSha
      ? source.headSha
      : `${source.headSha}, merged into main as ${build.commit}`;
  return [
    MARKER,
    "### Worker preview",
    table([
      ["Status", verified ? `✅ Verified (${log})` : `❌ Verification failed, see the ${log}`],
      ["Latest preview", preview.stableUrls.join(" ")],
      ["This build only", preview.fixedUrls.join(" ")],
      ["Tested commit", commit],
    ]),
  ].join("\n\n");
}

/** What replaces the report, and its dead links, once the preview is gone. */
export const removedReport = () =>
  [MARKER, "### Worker preview", "The preview was removed."].join("\n\n");

/**
 * Updates the pull request's one preview comment.
 * @param {{ github: Api, pr: number, body: string, create?: boolean }} options `create` writes the
 *   comment when there is none yet.
 */
export async function writeComment({ github, pr, body, create = true }) {
  for (let page = 1; ; page++) {
    const comments = await github(`/issues/${pr}/comments?per_page=100&page=${page}`);
    const own = comments.find(
      (comment) => comment.user?.login === AUTHOR && comment.body?.startsWith(MARKER)
    );
    if (own) {
      await github(`/issues/comments/${own.id}`, { method: "PATCH", body: { body } });
      return;
    }
    if (comments.length < 100) break;
  }
  if (create) await github(`/issues/${pr}/comments`, { method: "POST", body: { body } });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const { GITHUB_REPOSITORY: repository, GH_TOKEN: token, SOURCE = "", RUN_URL } = process.env;
    const [recordFile] = process.argv.slice(2);
    assert(recordFile && RUN_URL, "Usage: RUN_URL=<url> preview-comment.mjs <record>");
    const source = JSON.parse(SOURCE);
    const record = await readFile(recordFile, "utf8").then(JSON.parse, (error) => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
    const body = previewReport({ source, record, runUrl: RUN_URL });
    await writeComment({ github: githubApi({ repository, token }), pr: source.pr, body });
    console.log(body);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

import { readFileSync } from "node:fs";

export const WORKERS_DEV = "https://:worker.:subdomain.workers.dev/*";

/** The headers public/_headers sets in one rule, the site-wide one by default. */
export function declaredHeaders(rule = "/*"): Array<[string, string]> {
  const lines = readFileSync("public/_headers", "utf8").split(/\r?\n/);
  const rest = lines.slice(lines.indexOf(rule) + 1);
  const end = rest.findIndex((line) => /^\S/.test(line) && !line.startsWith("#"));
  return rest
    .slice(0, end === -1 ? undefined : end)
    .filter((line) => /^\s+\S+:/.test(line))
    .map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    });
}

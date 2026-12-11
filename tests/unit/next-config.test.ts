import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

// Guards the ADR-0008 and ADR-0014 opt-outs: `next dev` writes two independent managed
// blocks into AGENTS.md, agent rules (16.3+) and upgrade reminders (16.4+), unless
// `agentRules: false` and `experimental.agentUpgrade: false` are set. For each block,
// both halves are asserted here (the flag, and no committed marker), because dropping a
// flag re-dirties the tree silently, on someone else's machine.
// Vitest runs from the repo root; import.meta.url is not a file URL under jsdom.
const read = (file: string) => readFileSync(join(process.cwd(), file), "utf-8");

const AGENT_RULES_MARKER = "nextjs-agent-rules";
const AGENT_UPGRADE_MARKER = "nextjs-agent-upgrade";

describe("next.config.ts", () => {
  it("opts out of Next.js agent-rules auto-generation", () => {
    expect(read("next.config.ts")).toMatch(/agentRules:\s*false/);
  });

  it("opts out of the Next.js upgrade-reminder block", () => {
    // Asserted on the exported config, not the source text, so the comment
    // that names the flag cannot satisfy the test on its own.
    expect(nextConfig.experimental?.agentUpgrade).toBe(false);
  });

  it("uses Next.js's default project-local TypeScript CLI", () => {
    expect(read("next.config.ts")).not.toContain("useTypeScriptCli");
  });
});

describe.each(["AGENTS.md", "CLAUDE.md"])("%s", (file) => {
  it("carries no tool-generated agent-rules block", () => {
    // The marker is named rather than inlined so this test does not itself
    // contain the literal string the generator looks for.
    expect(read(file)).not.toContain(`<!-- BEGIN:${AGENT_RULES_MARKER} -->`);
  });

  it("carries no tool-generated upgrade-reminder block", () => {
    expect(read(file)).not.toContain(`<!-- BEGIN:${AGENT_UPGRADE_MARKER} -->`);
  });
});

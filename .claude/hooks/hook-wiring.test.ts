import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, test, expect } from "vitest";

const PROJECT_DIR = resolve(import.meta.dirname, "../..");
const settings = JSON.parse(
  readFileSync(resolve(PROJECT_DIR, ".claude/settings.json"), "utf8"),
);

describe("hook wiring in settings.json", () => {
  test("PreToolUse section exists", () => {
    expect(settings.hooks?.PreToolUse).toBeDefined();
    expect(Array.isArray(settings.hooks.PreToolUse)).toBe(true);
    expect(settings.hooks.PreToolUse.length).toBeGreaterThan(0);
  });

  test("migration hook has correct two-level format", () => {
    const entry = settings.hooks.PreToolUse.find(
      (e: Record<string, unknown>) =>
        typeof e.matcher === "string" && e.matcher.includes("Edit"),
    );
    expect(entry).toBeDefined();

    // must NOT have command at top level (the bug we fixed)
    expect(entry).not.toHaveProperty("command");

    // must have hooks array with type + command
    expect(Array.isArray(entry.hooks)).toBe(true);
    expect(entry.hooks.length).toBeGreaterThan(0);
    expect(entry.hooks[0]).toHaveProperty("type", "command");
    expect(entry.hooks[0]).toHaveProperty("command");
  });

  test("matcher covers Edit, Write, and MultiEdit", () => {
    const entry = settings.hooks.PreToolUse.find(
      (e: Record<string, unknown>) =>
        typeof e.matcher === "string" && e.matcher.includes("Edit"),
    );
    const tools = entry.matcher.split("|");
    expect(tools).toContain("Edit");
    expect(tools).toContain("Write");
    expect(tools).toContain("MultiEdit");
  });

  test("hook script file exists on disk", () => {
    const entry = settings.hooks.PreToolUse.find(
      (e: Record<string, unknown>) =>
        typeof e.matcher === "string" && e.matcher.includes("Edit"),
    );
    const cmd: string = entry.hooks[0].command;
    const scriptRelPath = cmd
      .replace(/^node\s+/, "")
      .replace("$CLAUDE_PROJECT_DIR/", "");
    const scriptAbsPath = resolve(PROJECT_DIR, scriptRelPath);
    expect(existsSync(scriptAbsPath)).toBe(true);
  });

  test("deny rules block shell writes to migrations", () => {
    const deny: string[] = settings.permissions?.deny ?? [];
    const hasMigrationDeny = deny.some(
      (r) => r.includes("db/migrations") && r.startsWith("Bash("),
    );
    expect(hasMigrationDeny).toBe(true);
  });
});

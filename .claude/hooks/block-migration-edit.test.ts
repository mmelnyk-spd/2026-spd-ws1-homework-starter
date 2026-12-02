import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { describe, test, expect } from "vitest";

const PROJECT_DIR = resolve(import.meta.dirname, "../..");
const HOOK_PATH = resolve(import.meta.dirname, "block-migration-edit.mjs");

function runHook(filePath: string): Promise<{ code: number; stderr: string }> {
  return new Promise((resolve) => {
    const child = execFile("node", [HOOK_PATH], {
      env: { ...process.env, CLAUDE_PROJECT_DIR: PROJECT_DIR },
    }, (_err, _stdout, stderr) => {
      resolve({ code: child.exitCode ?? 0, stderr });
    });
    const payload = JSON.stringify({ tool_input: { file_path: filePath } });
    child.stdin!.end(payload);
  });
}

describe("block-migration-edit hook", () => {
  test("blocks existing migration (001)", async () => {
    const result = await runHook("db/migrations/001_create_tasks.sql");
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("BLOCKED");
  });

  test("blocks existing migration (002)", async () => {
    const result = await runHook("db/migrations/002_add_task_estimate.sql");
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("BLOCKED");
  });

  test("allows new migration file", async () => {
    const result = await runHook("db/migrations/003_new_feature.sql");
    expect(result.code).toBe(0);
    expect(result.stderr).toBe("");
  });

  test("blocks path traversal bypass", async () => {
    const result = await runHook("db/migrations/../migrations/001_create_tasks.sql");
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("BLOCKED");
  });

  test("blocks case-insensitive bypass (macOS)", async () => {
    const result = await runHook("DB/MIGRATIONS/001_CREATE_TASKS.SQL");
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("BLOCKED");
  });

  test("allows non-migration file", async () => {
    const result = await runHook("lib/db.ts");
    expect(result.code).toBe(0);
    expect(result.stderr).toBe("");
  });

  test("allows empty file_path", async () => {
    const result = await runHook("");
    expect(result.code).toBe(0);
    expect(result.stderr).toBe("");
  });

  test("allows non-sql file in migrations dir", async () => {
    const result = await runHook("db/migrations/README.md");
    expect(result.code).toBe(0);
    expect(result.stderr).toBe("");
  });

  test("blocks absolute path to existing migration", async () => {
    const absPath = resolve(PROJECT_DIR, "db/migrations/001_create_tasks.sql");
    const result = await runHook(absPath);
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("BLOCKED");
  });
});

// owner: @mmelnyk-spd · why: applied migrations are immutable; editing them corrupts databases · review-by: 2027-05-25

import { readFileSync, readdirSync } from "node:fs";
import { resolve, relative, sep } from "node:path";

const projectDir =
  process.env.CLAUDE_PROJECT_DIR || process.cwd();
const migrationsDir = resolve(projectDir, "db", "migrations");

const input = JSON.parse(readFileSync(0, "utf8"));
const rawPath = input.tool_input?.file_path ?? "";

if (!rawPath) {
  process.exit(0);
}

const absPath = resolve(projectDir, rawPath);
const absLower = absPath.toLowerCase();
const migLower = migrationsDir.toLowerCase();
const rel = relative(migLower, absLower);

const isInsideMigrationsDir =
  rel !== "" && !rel.startsWith("..") && !rel.includes(`..${sep}`);

if (!isInsideMigrationsDir || !absLower.endsWith(".sql")) {
  process.exit(0);
}

let existing;
try {
  existing = new Set(
    readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .map((f) => f.toLowerCase()),
  );
} catch {
  process.exit(0);
}

const filename = rel.split(sep).pop().toLowerCase();

if (existing.has(filename)) {
  process.stderr.write(
    `BLOCKED: Cannot edit applied migration "${rawPath}". ` +
      `Applied migrations are immutable. Create a new migration file instead.\n`,
  );
  process.exit(2);
}

import { beforeEach, describe, expect, it } from "vitest";
import { openDb } from "./db";
import { createTask, listTasks, moveTask, RuleViolation } from "./tasks";
import type { DatabaseSync } from "node:sqlite";

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

describe("tasks", () => {
  it("creates a task in todo", () => {
    const t = createTask(db, { title: "Write the team agreement", estimateHours: 2 });
    expect(t.status).toBe("todo");
    expect(listTasks(db)).toHaveLength(1);
  });

  it("rejects an empty title", () => {
    expect(() => createTask(db, { title: "  " })).toThrow(RuleViolation);
  });

  it("follows todo → doing → done and keeps done final", () => {
    const t = createTask(db, { title: "Add a hook" });
    moveTask(db, t.id, "doing");
    moveTask(db, t.id, "done");
    expect(() => moveTask(db, t.id, "todo")).toThrow(RuleViolation);
  });

  it("does not skip doing", () => {
    const t = createTask(db, { title: "Path rule" });
    expect(() => moveTask(db, t.id, "done")).toThrow(RuleViolation);
  });

  describe("estimateHours validation (TASK-7)", () => {
    const ERROR_MSG = "estimateHours must be a whole number 1..40";

    it("accepts estimateHours: 1 (lower boundary)", () => {
      const t = createTask(db, { title: "Low bound", estimateHours: 1 });
      expect(t.estimateHours).toBe(1);
    });

    it("accepts estimateHours: 40 (upper boundary)", () => {
      const t = createTask(db, { title: "High bound", estimateHours: 40 });
      expect(t.estimateHours).toBe(40);
    });

    it("rejects estimateHours: 0", () => {
      expect(() => createTask(db, { title: "Zero", estimateHours: 0 })).toThrow(ERROR_MSG);
    });

    it("rejects estimateHours: 41", () => {
      expect(() => createTask(db, { title: "Over", estimateHours: 41 })).toThrow(ERROR_MSG);
    });

    it("rejects estimateHours: 1.5 (fractional)", () => {
      expect(() => createTask(db, { title: "Frac", estimateHours: 1.5 })).toThrow(ERROR_MSG);
    });

    it("rejects estimateHours: '3' (string number)", () => {
      expect(() =>
        createTask(db, { title: "Str", estimateHours: "3" as unknown as number }),
      ).toThrow(ERROR_MSG);
    });

    it("rejects estimateHours: 'abc' (string)", () => {
      expect(() =>
        createTask(db, { title: "Abc", estimateHours: "abc" as unknown as number }),
      ).toThrow(ERROR_MSG);
    });

    it("allows omitted estimateHours (null)", () => {
      const t = createTask(db, { title: "No estimate" });
      expect(t.estimateHours).toBeNull();
    });
  });
});

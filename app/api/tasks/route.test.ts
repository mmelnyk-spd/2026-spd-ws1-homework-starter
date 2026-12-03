import { beforeEach, describe, expect, it, vi } from "vitest";
import { openDb } from "@/lib/db";
import type { DatabaseSync } from "node:sqlite";

let testDb: DatabaseSync;

vi.mock("@/lib/db", async (importOriginal) => {
  const orig = await importOriginal<typeof import("@/lib/db")>();
  return {
    ...orig,
    db: () => testDb,
  };
});

beforeEach(() => {
  testDb = openDb(":memory:");
});

describe("POST /api/tasks — status codes (TASK-7 AC 2)", () => {
  async function postTask(body: unknown): Promise<Response> {
    const { POST } = await import("./route");
    return POST(new Request("http://localhost/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }));
  }

  it("returns 201 for valid whole-number estimate", async () => {
    const res = await postTask({ title: "Valid task", estimateHours: 8 });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.estimateHours).toBe(8);
  });

  it("returns 422 for fractional estimateHours", async () => {
    const res = await postTask({ title: "Frac", estimateHours: 1.5 });
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error).toBe("estimateHours must be a whole number 1..40");
  });

  it("returns 422 for string estimateHours", async () => {
    const res = await postTask({ title: "Str", estimateHours: "3" });
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error).toBe("estimateHours must be a whole number 1..40");
  });

  it("returns 422 for out-of-range estimateHours", async () => {
    const res = await postTask({ title: "Over", estimateHours: 41 });
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error).toBe("estimateHours must be a whole number 1..40");
  });
});

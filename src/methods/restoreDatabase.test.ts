import { describe, it, expect, beforeEach } from "bun:test";
import { restoreDatabase } from "./restoreDatabase.js";
import { getFamilies } from "./getFamilies.js";
import { resetDatabase, getDatabase } from "./neighborhoodResidentsManager.js";

describe("restoreDatabase", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should restore families from a valid backup payload", async () => {
    const backup = {
      version: 1,
      createdAt: new Date().toISOString(),
      families: [
        { id: "f1", name: "Restored Family", phone: "999888777" },
        { id: "f2", name: "Second Family" },
      ],
      movements: [],
      config: {},
    };
    const bytes = new TextEncoder().encode(JSON.stringify(backup));
    await restoreDatabase(bytes);

    const families = await getFamilies();
    expect(families.length).toBe(2);
    expect(families.find((f) => f.id === "f1")?.name).toBe("Restored Family");
  });

  it("should restore movements from a valid backup", async () => {
    const backup = {
      version: 1,
      createdAt: new Date().toISOString(),
      families: [],
      movements: [{ id: "m1", type: "arrival", familyId: "f1" }],
      config: {},
    };
    const bytes = new TextEncoder().encode(JSON.stringify(backup));
    await restoreDatabase(bytes);

    const db = getDatabase();
    expect(db.movements.length).toBe(1);
    expect(db.movements[0].type).toBe("arrival");
  });

  it("should throw on invalid JSON", async () => {
    const bytes = new TextEncoder().encode("not-json");
    expect(restoreDatabase(bytes)).rejects.toThrow("parse");
  });

  it("should throw on missing version field", async () => {
    const bytes = new TextEncoder().encode(JSON.stringify({ families: [] }));
    expect(restoreDatabase(bytes)).rejects.toThrow("version");
  });

  it("should throw on missing families array", async () => {
    const bytes = new TextEncoder().encode(JSON.stringify({ version: 1 }));
    expect(restoreDatabase(bytes)).rejects.toThrow("families");
  });
});

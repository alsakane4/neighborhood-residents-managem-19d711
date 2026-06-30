import { describe, it, expect, beforeEach } from "bun:test";
import { addFamily } from "./addFamily.js";
import { backupDatabase } from "./backupDatabase.js";
import { restoreDatabase } from "./restoreDatabase.js";
import { getFamilies } from "./getFamilies.js";
import { resetDatabase, getDatabase } from "./neighborhoodResidentsManager.js";

describe("backupDatabase / restoreDatabase", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should create a valid backup as Uint8Array", async () => {
    await addFamily({ name: "Backup Test" });
    const backup = await backupDatabase();
    expect(backup).toBeInstanceOf(Uint8Array);
    expect(backup.length).toBeGreaterThan(0);
  });

  it("should restore families from a backup", async () => {
    await addFamily({ name: "Original Family", phone: "123" });
    const backup = await backupDatabase();

    // Clear and restore
    resetDatabase();
    await restoreDatabase(backup);

    const families = await getFamilies();
    expect(families.length).toBe(1);
    expect(families[0].name).toBe("Original Family");
    expect(families[0].phone).toBe("123");
  });

  it("should restore movements from a backup", async () => {
    const { recordMovement } = await import("./recordMovement.js");
    await recordMovement({ type: "arrival", familyId: "f1" });
    const backup = await backupDatabase();

    resetDatabase();
    await restoreDatabase(backup);

    const db = getDatabase();
    expect(db.movements.length).toBe(1);
  });

  it("should throw on invalid backup data", async () => {
    const invalidData = new TextEncoder().encode("not-json");
    expect(restoreDatabase(invalidData)).rejects.toThrow();
  });

  it("should throw on backup missing version field", async () => {
    const badPayload = new TextEncoder().encode(JSON.stringify({ families: [] }));
    expect(restoreDatabase(badPayload)).rejects.toThrow("version");
  });
});

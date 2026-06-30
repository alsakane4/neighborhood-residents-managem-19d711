import { describe, it, expect, beforeEach } from "bun:test";
import { addFamily } from "./addFamily.js";
import { getFamilies } from "./getFamilies.js";
import { recordMovement } from "./recordMovement.js";
import { resetDatabase, getDatabase } from "./neighborhoodResidentsManager.js";

describe("recordMovement", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should add a movement record to the database", async () => {
    await recordMovement({ type: "arrival", familyId: "f1", notes: "New arrival" });
    const db = getDatabase();
    expect(db.movements.length).toBe(1);
    expect(db.movements[0].type).toBe("arrival");
  });

  it("should assign a timestamp if none provided", async () => {
    await recordMovement({ type: "arrival", familyId: "f1" });
    const db = getDatabase();
    expect(db.movements[0].timestamp).toBeTruthy();
  });

  it("should update family housingStatus to departed on departure", async () => {
    const id = await addFamily({ name: "Leaving Family", housingStatus: "owner" });
    await recordMovement({ type: "departure", familyId: id, reason: "Moving out" });
    const families = await getFamilies();
    const family = families.find((f) => f.id === id);
    expect(family).toBeTruthy();
    expect(family!.housingStatus).toBe("departed");
    expect(family!.departureReason).toBe("Moving out");
  });

  it("should update family housingStatus to arrived on arrival", async () => {
    const id = await addFamily({ name: "Arriving Family", housingStatus: "tenant" });
    await recordMovement({ type: "arrival", familyId: id });
    const families = await getFamilies();
    const family = families.find((f) => f.id === id);
    expect(family).toBeTruthy();
    expect(family!.housingStatus).toBe("arrived");
  });

  it("should not fail when familyId does not exist", async () => {
    await recordMovement({ type: "departure", familyId: "non-existent-id" });
    const db = getDatabase();
    expect(db.movements.length).toBe(1);
  });
});

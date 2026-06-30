import { describe, it, expect, beforeEach } from "bun:test";
import { addFamily } from "./addFamily.js";
import { getFamilies } from "./getFamilies.js";
import { resetDatabase } from "./neighborhoodResidentsManager.js";

describe("getFamilies", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should return an empty array when no families exist", async () => {
    const families = await getFamilies();
    expect(families).toEqual([]);
  });

  it("should return all families when no filter is provided", async () => {
    await addFamily({ name: "Family A" });
    await addFamily({ name: "Family B" });
    const families = await getFamilies();
    expect(families.length).toBe(2);
  });

  it("should filter by search term matching name", async () => {
    await addFamily({ name: "Ahmed Mohammed" });
    await addFamily({ name: "Sara Ali" });
    const results = await getFamilies({ search: "Ahmed" });
    expect(results.length).toBe(1);
    expect(results[0].name).toBe("Ahmed Mohammed");
  });

  it("should filter by search term matching phone", async () => {
    await addFamily({ name: "Test", phone: "777888999" });
    await addFamily({ name: "Other", phone: "111222333" });
    const results = await getFamilies({ search: "777" });
    expect(results.length).toBe(1);
  });

  it("should filter by housing status", async () => {
    await addFamily({ name: "Owner", housingStatus: "owner" });
    await addFamily({ name: "Tenant", housingStatus: "tenant" });
    const owners = await getFamilies({ housingStatus: "owner" });
    expect(owners.length).toBe(1);
    expect(owners[0].name).toBe("Owner");
  });

  it("should filter by record type", async () => {
    await addFamily({ name: "New", recordType: "new" });
    await addFamily({ name: "Old", recordType: "old" });
    const results = await getFamilies({ recordType: "new" });
    expect(results.length).toBe(1);
    expect(results[0].name).toBe("New");
  });

  it("should return families sorted by createdAt descending", async () => {
    const id1 = await addFamily({ name: "First" });
    const id2 = await addFamily({ name: "Second" });
    const families = await getFamilies();
    // Second was added after First, so it should appear first
    expect(families[0].name).toBe("Second");
    expect(families[1].name).toBe("First");
  });
});

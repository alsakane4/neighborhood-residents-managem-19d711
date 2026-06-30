import { describe, it, expect, beforeEach } from "bun:test";
import { addFamily } from "./addFamily.js";
import { getFamilies } from "./getFamilies.js";
import { resetDatabase } from "./neighborhoodResidentsManager.js";

describe("addFamily", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should add a family and return a non-empty string ID", async () => {
    const id = await addFamily({ name: "Test Family" });
    expect(id).toBeTruthy();
    expect(typeof id).toBe("string");
    expect(id.length).toBeGreaterThan(0);
  });

  it("should preserve a provided id", async () => {
    const id = await addFamily({ id: "my-custom-id", name: "Custom" });
    expect(id).toBe("my-custom-id");
  });

  it("should set createdAt and updatedAt timestamps", async () => {
    const id = await addFamily({ name: "Timestamps Test" });
    const families = await getFamilies();
    const family = families.find((f) => f.id === id);
    expect(family).toBeTruthy();
    expect(family!.createdAt).toBeTruthy();
    expect(family!.updatedAt).toBeTruthy();
  });

  it("should store the family and make it retrievable", async () => {
    await addFamily({ name: "Store Check", phone: "123456789" });
    const families = await getFamilies();
    expect(families.length).toBe(1);
    expect(families[0].name).toBe("Store Check");
  });
});

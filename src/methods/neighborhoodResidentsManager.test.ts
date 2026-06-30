import { describe, it, expect, beforeEach } from "bun:test";
import { NeighborhoodResidentsManager, resetDatabase, getDatabase } from "./neighborhoodResidentsManager.js";

describe("NeighborhoodResidentsManager", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should create an instance with config", () => {
    const manager = new NeighborhoodResidentsManager({ dbPath: "/data/nrms.db" });
    expect(manager).toBeInstanceOf(NeighborhoodResidentsManager);
  });

  it("should store config in the database state", () => {
    const manager = new NeighborhoodResidentsManager({ encryptionKey: "test-key" });
    const config = manager.getConfig();
    expect(config.encryptionKey).toBe("test-key");
  });

  it("should share state across instances", () => {
    const m1 = new NeighborhoodResidentsManager({ dbPath: "/path" });
    const m2 = new NeighborhoodResidentsManager({});

    m1.getFamiliesMap().set("f1", { id: "f1", name: "Shared" });

    expect(m2.getFamiliesMap().has("f1")).toBe(true);
    expect(m2.getFamiliesMap().get("f1")!.name).toBe("Shared");
  });

  it("should merge config from multiple instances", () => {
    new NeighborhoodResidentsManager({ dbPath: "/data.db" });
    new NeighborhoodResidentsManager({ encryptionKey: "key123" });
    const db = getDatabase();
    expect(db.config.dbPath).toBe("/data.db");
    expect(db.config.encryptionKey).toBe("key123");
  });
});

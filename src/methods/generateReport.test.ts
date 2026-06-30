import { describe, it, expect, beforeEach } from "bun:test";
import { addFamily } from "./addFamily.js";
import { generateReport } from "./generateReport.js";
import { resetDatabase } from "./neighborhoodResidentsManager.js";

describe("generateReport", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should return a Uint8Array (PDF bytes)", async () => {
    await addFamily({ name: "Test Family" });
    const pdf = await generateReport({ reportType: "all" });
    expect(pdf).toBeInstanceOf(Uint8Array);
    expect(pdf.length).toBeGreaterThan(0);
  });

  it("should start with PDF magic bytes", async () => {
    await addFamily({ name: "Test" });
    const pdf = await generateReport({ reportType: "all" });
    const header = new TextDecoder().decode(pdf.slice(0, 8));
    expect(header).toBe("%PDF-1.4");
  });

  it("should include the report title in the PDF", async () => {
    await addFamily({ name: "Test" });
    const pdf = await generateReport({ title: "تقرير اختبار", reportType: "all" });
    const content = new TextDecoder().decode(pdf);
    expect(content).toContain("تقرير اختبار");
  });

  it("should filter by report type", async () => {
    await addFamily({ name: "Owner", housingStatus: "owner" });
    await addFamily({ name: "Tenant", housingStatus: "tenant" });
    const pdf = await generateReport({ reportType: "owner" });
    const content = new TextDecoder().decode(pdf);
    expect(content).toContain("Owner");
    expect(content).not.toContain("Tenant");
  });
});

import { describe, it, expect, beforeEach } from "bun:test";
import { addFamily } from "./addFamily.js";
import { exportToExcel } from "./exportToExcel.js";
import { resetDatabase } from "./neighborhoodResidentsManager.js";

describe("exportToExcel", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should return a Uint8Array", async () => {
    await addFamily({ name: "Excel Test" });
    const xls = await exportToExcel({ reportType: "all" });
    expect(xls).toBeInstanceOf(Uint8Array);
    expect(xls.length).toBeGreaterThan(0);
  });

  it("should contain HTML table markup", async () => {
    await addFamily({ name: "HTML Check" });
    const xls = await exportToExcel({ reportType: "all" });
    const content = new TextDecoder().decode(xls);
    expect(content).toContain("<table>");
    expect(content).toContain("</table>");
  });

  it("should include column labels", async () => {
    await addFamily({ name: "Labels" });
    const xls = await exportToExcel({ reportType: "all" });
    const content = new TextDecoder().decode(xls);
    expect(content).toContain("الاسم");
    expect(content).toContain("رقم الهاتف");
  });

  it("should include family data in the export", async () => {
    await addFamily({ name: "تصدير اختبار", phone: "777000111" });
    const xls = await exportToExcel({ reportType: "all" });
    const content = new TextDecoder().decode(xls);
    expect(content).toContain("تصدير اختبار");
    expect(content).toContain("777000111");
  });

  it("should filter by report type", async () => {
    await addFamily({ name: "Owner Only", housingStatus: "owner" });
    await addFamily({ name: "Tenant Only", housingStatus: "tenant" });
    const xls = await exportToExcel({ reportType: "owner" });
    const content = new TextDecoder().decode(xls);
    expect(content).toContain("Owner Only");
    expect(content).not.toContain("Tenant Only");
  });
});

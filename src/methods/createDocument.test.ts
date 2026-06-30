import { describe, it, expect, beforeEach } from "bun:test";
import { addFamily } from "./addFamily.js";
import { createDocument } from "./createDocument.js";
import { resetDatabase } from "./neighborhoodResidentsManager.js";

describe("createDocument", () => {
  beforeEach(() => {
    resetDatabase();
  });

  it("should throw if family does not exist", async () => {
    expect(
      createDocument({ type: "residence" }, "non-existent-id")
    ).rejects.toThrow("not found");
  });

  it("should return a Uint8Array (PDF bytes) for residence certificate", async () => {
    const id = await addFamily({ name: "Document Test", nationalId: "12345" });
    const pdf = await createDocument({ type: "residence" }, id);
    expect(pdf).toBeInstanceOf(Uint8Array);
    expect(pdf.length).toBeGreaterThan(0);
  });

  it("should include the family name in the document", async () => {
    const id = await addFamily({ name: "أحمد محمد", nationalId: "12345" });
    const pdf = await createDocument({ type: "residence" }, id);
    const content = new TextDecoder().decode(pdf);
    expect(content).toContain("أحمد محمد");
  });

  it("should include official header in the document", async () => {
    const id = await addFamily({ name: "Test" });
    const pdf = await createDocument({ type: "residence" }, id);
    const content = new TextDecoder().decode(pdf);
    expect(content).toContain("الجمهورية اليمنية");
    expect(content).toContain("Republic of Yemen");
  });

  it("should generate departure notice correctly", async () => {
    const id = await addFamily({
      name: "Departing",
      departureDate: "2024-01-15",
      departureReason: "انتقال إلى حي آخر",
    });
    const pdf = await createDocument({ type: "departure" }, id);
    const content = new TextDecoder().decode(pdf);
    expect(content).toContain("إشعار مغادرة");
    expect(content).toContain("Departure Notice");
  });

  it("should generate census document", async () => {
    await addFamily({ name: "Family A" });
    await addFamily({ name: "Family B" });
    const id = await addFamily({ name: "Family C" });
    const pdf = await createDocument({ type: "census" }, id);
    const content = new TextDecoder().decode(pdf);
    expect(content).toContain("كشف سكان الحارة");
    expect(content).toContain("Family A");
    expect(content).toContain("Family B");
    expect(content).toContain("Family C");
  });
});

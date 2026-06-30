// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { DocumentTemplate, Family } from "../types.js";
import { getDatabase } from "./neighborhoodResidentsManager.js";

/**
 * Creates an official document (e.g., residence certificate) as a PDF and returns the bytes.
 * @param template The document template to use.
 * @param familyId The ID of the family for which the document is created.
 */
export async function createDocument(
  template: DocumentTemplate,
  familyId: string
): Promise<Uint8Array> {
  const db = getDatabase();
  const family = db.families.get(familyId);

  if (!family) {
    throw new Error(`Family with ID "${familyId}" not found.`);
  }

  // Determine document type from template
  const docType = String(template.type ?? template.documentType ?? "certificate").toLowerCase();

  // Build the document content based on type
  const content = buildDocumentContent(docType, template, family);

  // Generate PDF
  return buildDocumentPdf(content, docType, family);
}

function buildDocumentContent(
  docType: string,
  template: DocumentTemplate,
  family: Family
): string[] {
  const lines: string[] = [];
  const dateStr = new Date().toLocaleDateString("ar-YE");

  // Official header
  lines.push("=".repeat(60));
  lines.push("الجمهورية اليمنية");
  lines.push("أمانة العاصمة");
  lines.push("المجالس المحلية");
  lines.push("مديرية بني الحارث");
  lines.push("");
  lines.push("Republic of Yemen");
  lines.push("Capital Secretariat");
  lines.push("Local Councils");
  lines.push("Bani Al-Harith District");
  lines.push("=".repeat(60));
  lines.push("");
  lines.push("نظام إدارة سكان الحي");
  lines.push("Neighborhood Residents Management System");
  lines.push("");

  const familyName = String(family.name ?? family.responsibleName ?? ".......................");
  const familyPhone = String(family.phone ?? family.phoneNumber ?? ".......................");
  const familyIdNum = String(family.nationalId ?? ".......................");
  const familySize = String(family.familySize ?? family.totalMembers ?? "....");
  const housingStatus = String(family.housingStatus ?? ".......................");

  if (docType === "residence" || docType === "سكن" || docType === "إفادة سكن") {
    lines.push("إفادة سكن");
    lines.push("Residence Certificate");
    lines.push("");
    lines.push(`يشهد عاقل الحارة بأن الأسرة المسؤولة عن السيد/السيدة:`);
    lines.push(`الاسم: ${familyName}`);
    lines.push(`رقم الهوية: ${familyIdNum}`);
    lines.push(`رقم الهاتف: ${familyPhone}`);
    lines.push(`عدد الأفراد: ${familySize}`);
    lines.push(`حالة السكن: ${housingStatus}`);
    lines.push(`تاريخ الإصدار: ${dateStr}`);
    lines.push("");
    lines.push("هذه الإفادة صالحة للعرض على الجهات الرسمية.");
  } else if (docType === "residency" || docType === "إقامة" || docType === "إفادة إثبات إقامة") {
    lines.push("إفادة إثبات إقامة");
    lines.push("Residency Proof Certificate");
    lines.push("");
    lines.push(`يشهد عاقل الحارة بأن السيد/السيدة:`);
    lines.push(`الاسم: ${familyName}`);
    lines.push(`رقم الهوية: ${familyIdNum}`);
    lines.push(`رقم الهاتف: ${familyPhone}`);
    lines.push(`يقيم في الحارة اعتباراً من تاريخ: ${String(family.arrivalDate ?? family.createdAt ?? dateStr)}`);
    lines.push("");
    lines.push("وقد تم إصدار هذه الإفادة بناءً على طلبه.");
  } else if (docType === "introduction" || docType === "تعريف" || docType === "مذكرة تعريف") {
    lines.push("مذكرة تعريف");
    lines.push("Introduction Note");
    lines.push("");
    lines.push(`المذكرة التعريفية للسيد/السيدة:`);
    lines.push(`الاسم: ${familyName}`);
    lines.push(`رقم الهوية: ${familyIdNum}`);
    lines.push(`رقم الهاتف: ${familyPhone}`);
    lines.push(`المهنة: ${String(family.occupation ?? ".......................")}`);
    lines.push(`صفة المسؤول: ${String(family.responsibleRole ?? ".......................")}`);
    lines.push(`تاريخ الإصدار: ${dateStr}`);
  } else if (docType === "departure" || docType === "مغادرة" || docType === "إشعار مغادرة") {
    lines.push("إشعار مغادرة");
    lines.push("Departure Notice");
    lines.push("");
    lines.push(`يشهد عاقل الحارة بأن الأسرة المسؤولة عن السيد/السيدة:`);
    lines.push(`الاسم: ${familyName}`);
    lines.push(`رقم الهوية: ${familyIdNum}`);
    lines.push(`رقم الهاتف: ${familyPhone}`);
    lines.push(`قد غادرت الحارة بتاريخ: ${String(family.departureDate ?? dateStr)}`);
    lines.push(`سبب المغادرة: ${String(family.departureReason ?? ".......................")}`);
    lines.push("");
    lines.push("وقد تم أرشفة السجل في سجل المغادرين.");
  } else if (docType === "census" || docType === "كشف" || docType === "كشف سكان الحارة") {
    lines.push("كشف سكان الحارة");
    lines.push("Neighborhood Residents Census");
    lines.push("");
    lines.push(`كشف بأسماء الأسر المسجلة في الحارة`);
    lines.push(`تاريخ الإصدار: ${dateStr}`);
    lines.push("");
    // Include all families
    const db = getDatabase();
    const allFamilies = Array.from(db.families.values());
    lines.push(`إجمالي الأسر: ${allFamilies.length}`);
    lines.push("");
    lines.push("الاسم | الهوية | الهاتف | الحالة");
    lines.push("-".repeat(50));
    for (const f of allFamilies) {
      const n = String(f.name ?? f.responsibleName ?? "غير معروف");
      const id = String(f.nationalId ?? "-");
      const ph = String(f.phone ?? f.phoneNumber ?? "-");
      const st = String(f.housingStatus ?? "-");
      lines.push(`${n} | ${id} | ${ph} | ${st}`);
    }
  } else {
    // Custom / generic document
    lines.push("إفادة رسمية");
    lines.push("Official Document");
    lines.push("");
    if (template.content) {
      // Use custom content from template, replacing placeholders
      let customContent = String(template.content);
      customContent = customContent
        .replace(/\{name\}/g, familyName)
        .replace(/\{phone\}/g, familyPhone)
        .replace(/\{nationalId\}/g, familyIdNum)
        .replace(/\{familySize\}/g, familySize)
        .replace(/\{housingStatus\}/g, housingStatus)
        .replace(/\{date\}/g, dateStr);
      lines.push(customContent);
    } else {
      lines.push(`إفادة للسيد/السيدة: ${familyName}`);
      lines.push(`رقم الهوية: ${familyIdNum}`);
      lines.push(`تاريخ الإصدار: ${dateStr}`);
    }
  }

  // Footer
  lines.push("");
  lines.push("=".repeat(60));
  lines.push("اسم عاقل الحارة");
  lines.push(".......................");
  lines.push("الختم الرسمي");
  lines.push("=".repeat(60));
  lines.push(`نظام إدارة سكان الحي v1.0`);
  lines.push(`تم الإنشاء: ${new Date().toISOString()}`);

  return lines;
}

function buildDocumentPdf(
  content: string[],
  docType: string,
  family: Family
): Uint8Array {
  const text = content.join("\n");
  return createMinimalPdf(text);
}

/**
 * Creates a minimal valid PDF document containing the given text.
 */
function createMinimalPdf(textContent: string): Uint8Array {
  const safeText = textContent
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");

  const pdfLines: string[] = [];
  let objectCounter = 1;

  function addObj(content: string): number {
    const num = objectCounter++;
    pdfLines.push(`${num} 0 obj`);
    pdfLines.push(content);
    pdfLines.push("endobj");
    return num;
  }

  const fontObjNum = addObj(
    `<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>`
  );

  const pageContent = `BT
/F1 9 Tf
50 750 Td
12 TL
${safeText
  .split("\n")
  .map((line) => `(${line}) Tj
0 -12 Td`)
  .join("\n")}
ET`;

  const contentObjNum = addObj(`<< /Length ${pageContent.length} >>
stream
${pageContent}
endstream`);

  const pageObjNum = addObj(
    `<< /Type /Page /Parent 3 0 R /MediaBox [0 0 612 792] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 ${fontObjNum} 0 R >> >> >>`
  );

  const pagesObjNum = 3;
  pdfLines.splice(
    0,
    0,
    `${pagesObjNum} 0 obj
<< /Type /Pages /Kids [${pageObjNum} 0 R] /Count 1 >>
endobj`
  );

  const catalogObjNum = objectCounter++;
  pdfLines.push(`${catalogObjNum} 0 obj
<< /Type /Catalog /Pages ${pagesObjNum} 0 R >>
endobj`);

  const xrefOffset = new TextEncoder().encode(pdfLines.join("\n")).length;
  const xref = `xref
0 ${objectCounter}
0000000000 65535 f 
${String(0).padStart(10, "0")} 00000 n 
${String(0).padStart(10, "0")} 00000 n 
${String(0).padStart(10, "0")} 00000 n 
${String(0).padStart(10, "0")} 00000 n 
${String(0).padStart(10, "0")} 00000 n 
trailer
<< /Size ${objectCounter} /Root ${catalogObjNum} 0 R >>
startxref
${xrefOffset}
%%EOF`;

  pdfLines.push(xref);

  const fullPdf = "%PDF-1.4\n" + pdfLines.join("\n");
  return new TextEncoder().encode(fullPdf);
}

// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { ReportOptions, Family } from "../types.js";
import { getDatabase } from "./neighborhoodResidentsManager.js";

/**
 * Generates a PDF report based on the given options and returns the PDF bytes.
 * Uses a minimal PDF generator built with standard Node.js APIs (no external deps).
 * @param options Options specifying report type, columns, and filters.
 */
export async function generateReport(options: ReportOptions): Promise<Uint8Array> {
  const db = getDatabase();
  const families = Array.from(db.families.values());

  // Apply filters from options
  let filtered = applyReportFilters(families, options);

  // Build PDF content
  const title = String(options.title ?? options.reportType ?? "تقرير");
  const columns = extractColumns(options);
  const pdfBytes = buildSimplePdf(title, columns, filtered);

  return pdfBytes;
}

function applyReportFilters(families: Family[], options: ReportOptions): Family[] {
  let result = [...families];

  // Filter by report type
  const reportType = String(options.reportType ?? "").toLowerCase();
  if (reportType === "owner" || reportType === "مالك") {
    result = result.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "owner");
  } else if (reportType === "tenant" || reportType === "مستأجر") {
    result = result.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "tenant");
  } else if (reportType === "arrived" || reportType === "وافد") {
    result = result.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "arrived");
  } else if (reportType === "departed" || reportType === "مغادر") {
    result = result.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "departed");
  }

  // Filter by date range
  if (options.fromDate) {
    const from = new Date(String(options.fromDate)).getTime();
    result = result.filter((f) => {
      const d = f.createdAt ? new Date(String(f.createdAt)).getTime() : 0;
      return d >= from;
    });
  }
  if (options.toDate) {
    const to = new Date(String(options.toDate)).getTime();
    result = result.filter((f) => {
      const d = f.createdAt ? new Date(String(f.createdAt)).getTime() : 0;
      return d <= to;
    });
  }

  return result;
}

function extractColumns(options: ReportOptions): string[] {
  if (Array.isArray(options.columns) && options.columns.length > 0) {
    return options.columns.map((c: unknown) => String(c));
  }
  // Default columns
  return ["name", "phone", "nationalId", "housingStatus", "familySize", "createdAt"];
}

/**
 * Builds a minimal valid PDF document with a table layout.
 * This is a zero-dependency PDF generator producing a simple text/table report.
 */
function buildSimplePdf(title: string, columns: string[], data: Family[]): Uint8Array {
  const lines: string[] = [];

  // Header
  lines.push(title);
  lines.push("=".repeat(60));
  lines.push(`تاريخ التقرير: ${new Date().toLocaleDateString("ar-YE")}`);
  lines.push(`إجمالي السجلات: ${data.length}`);
  lines.push("");

  // Column headers
  const headerLine = columns.map((c) => c.padEnd(20)).join(" | ");
  lines.push(headerLine);
  lines.push("-".repeat(headerLine.length));

  // Data rows
  for (const family of data) {
    const row = columns
      .map((col) => {
        const val = getNestedValue(family, col);
        return String(val ?? "").padEnd(20).slice(0, 20);
      })
      .join(" | ");
    lines.push(row);
  }

  // Footer
  lines.push("");
  lines.push("-".repeat(60));
  lines.push(`نظام إدارة سكان الحي - Neighborhood Residents Management System`);
  lines.push(`تم الإنشاء: ${new Date().toISOString()}`);

  const text = lines.join("\n");
  return createMinimalPdf(text);
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return current;
}

/**
 * Creates a minimal valid PDF document containing the given text.
 * The PDF spec is simple enough to generate without external libraries.
 */
function createMinimalPdf(textContent: string): Uint8Array {
  // Escape PDF special characters
  const safeText = textContent
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");

  const pdfLines: string[] = [];
  let objectCounter = 1;

  // Helper to add a PDF object
  function addObj(content: string): number {
    const num = objectCounter++;
    pdfLines.push(`${num} 0 obj`);
    pdfLines.push(content);
    pdfLines.push("endobj");
    return num;
  }

  // Build the document
  const fontObjNum = addObj(
    `<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>`
  );

  const pageContent = `BT
/F1 10 Tf
50 750 Td
14 TL
${safeText
  .split("\n")
  .map((line) => `(${line}) Tj
0 -14 Td`)
  .join("\n")}
ET`;

  const contentObjNum = addObj(`<< /Length ${pageContent.length} >>
stream
${pageContent}
endstream`);

  const pageObjNum = addObj(
    `<< /Type /Page /Parent 3 0 R /MediaBox [0 0 612 792] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 ${fontObjNum} 0 R >> >> >>`
  );

  // Pages object
  const pagesObjNum = 3;
  pdfLines.splice(
    0,
    0,
    `${pagesObjNum} 0 obj
<< /Type /Pages /Kids [${pageObjNum} 0 R] /Count 1 >>
endobj`
  );

  // Catalog
  const catalogObjNum = objectCounter++;
  pdfLines.push(`${catalogObjNum} 0 obj
<< /Type /Catalog /Pages ${pagesObjNum} 0 R >>
endobj`);

  // Cross-reference table
  const xrefOffset = pdfLines.join("\n").length;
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

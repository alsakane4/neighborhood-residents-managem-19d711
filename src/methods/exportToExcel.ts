// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { ReportOptions, Family } from "../types.js";
import { getDatabase } from "./neighborhoodResidentsManager.js";

/**
 * Exports family data to an Excel file and returns the file bytes.
 * Generates a minimal CSV-based spreadsheet that Excel can open (.xls format).
 * @param options Options specifying data to export.
 */
export async function exportToExcel(options: ReportOptions): Promise<Uint8Array> {
  const db = getDatabase();
  const families = Array.from(db.families.values());

  // Apply filters
  let filtered = [...families];
  const reportType = String(options.reportType ?? "").toLowerCase();
  if (reportType === "owner" || reportType === "مالك") {
    filtered = filtered.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "owner");
  } else if (reportType === "tenant" || reportType === "مستأجر") {
    filtered = filtered.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "tenant");
  } else if (reportType === "arrived" || reportType === "وافد") {
    filtered = filtered.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "arrived");
  } else if (reportType === "departed" || reportType === "مغادر") {
    filtered = filtered.filter((f) => String(f.housingStatus ?? "").toLowerCase() === "departed");
  }

  // Determine columns
  const columns: string[] = Array.isArray(options.columns) && options.columns.length > 0
    ? options.columns.map((c: unknown) => String(c))
    : ["name", "phone", "nationalId", "housingStatus", "familySize", "createdAt"];

  // Column display names (Arabic-friendly)
  const columnLabels: Record<string, string> = {
    name: "الاسم",
    responsibleName: "اسم المسؤول",
    phone: "رقم الهاتف",
    phoneNumber: "رقم الهاتف",
    nationalId: "رقم الهوية",
    housingStatus: "حالة السكن",
    familySize: "عدد الأفراد",
    totalMembers: "إجمالي الأفراد",
    maleCount: "عدد الذكور",
    femaleCount: "عدد الإناث",
    createdAt: "تاريخ الإنشاء",
    updatedAt: "تاريخ التحديث",
    arrivalDate: "تاريخ الدخول",
    departureDate: "تاريخ المغادرة",
    departureReason: "سبب المغادرة",
    recordType: "نوع السجل",
    notes: "ملاحظات",
    address: "العنوان",
    homeNumber: "رقم المنزل",
    plotNumber: "رقم القطعة",
    ownerName: "اسم المالك",
    ownerPhone: "هاتف المالك",
    apartmentNumber: "رقم الشقة",
    floorNumber: "رقم الدور",
    guarantorName: "اسم الضمين",
    guarantorPhone: "هاتف الضمين",
    occupation: "المهنة",
    gender: "الجنس",
  };

  // Build CSV content
  const csvRows: string[] = [];

  // Header row
  const headerRow = columns
    .map((col) => escapeCsvField(columnLabels[col] || col))
    .join(",");
  csvRows.push(headerRow);

  // Data rows
  for (const family of filtered) {
    const row = columns
      .map((col) => {
        const val = getNestedValue(family, col);
        return escapeCsvField(String(val ?? ""));
      })
      .join(",");
    csvRows.push(row);
  }

  const csvContent = csvRows.join("\n");

  // Wrap in a minimal XLS (HTML table format that Excel recognizes)
  // This is a simple approach that works without external dependencies
  return buildXlsBytes(csvContent, columns, columnLabels);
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

function escapeCsvField(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Builds a minimal BIFF-compatible .xls file using HTML table format
 * that Excel and LibreOffice can open.
 */
function buildXlsBytes(
  csvContent: string,
  columns: string[],
  columnLabels: Record<string, string>
): Uint8Array {
  // Build an HTML table wrapped in an Excel-compatible XML format
  const rows = csvContent.split("\n");
  const tableRows = rows
    .map((row) => {
      const cells = row.split(",").map((cell) => {
        // Unescape CSV
        let val = cell;
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.slice(1, -1).replace(/""/g, '"');
        }
        return val;
      });
      return `    <tr>${cells.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`;
    })
    .join("\n");

  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8">
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>تقرير</x:Name></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
<style>
  table { border-collapse: collapse; direction: rtl; font-family: 'Cairo', 'Tajawal', sans-serif; }
  td { border: 1px solid #ccc; padding: 6px 10px; font-size: 12pt; }
  tr:first-child td { font-weight: bold; background-color: #1E88E5; color: white; }
</style>
</head>
<body>
<table>
${tableRows}
</table>
</body>
</html>`;

  return new TextEncoder().encode(html);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

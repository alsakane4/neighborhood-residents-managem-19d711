// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { Family } from "../types.js";
import { getDatabase } from "./neighborhoodResidentsManager.js";

/**
 * Retrieves a list of families with optional filtering.
 * @param filter Optional filter object for searching by name/phone/ID, housing status, or record type.
 */
export async function getFamilies(
  filter?: {
    search?: string;
    housingStatus?: string;
    recordType?: string;
  }
): Promise<Family[]> {
  const db = getDatabase();
  let results = Array.from(db.families.values());

  if (filter) {
    // Filter by search term (matches name, phone, or ID)
    if (filter.search && filter.search.trim().length > 0) {
      const q = filter.search.trim().toLowerCase();
      results = results.filter((f) => {
        const name = String(f.name ?? f.responsibleName ?? "").toLowerCase();
        const phone = String(f.phone ?? f.phoneNumber ?? "").toLowerCase();
        const id = String(f.id ?? f.nationalId ?? "").toLowerCase();
        return name.includes(q) || phone.includes(q) || id.includes(q);
      });
    }

    // Filter by housing status (owner / tenant)
    if (filter.housingStatus && filter.housingStatus !== "all") {
      const status = filter.housingStatus.toLowerCase();
      results = results.filter((f) => {
        const s = String(f.housingStatus ?? "").toLowerCase();
        return s === status;
      });
    }

    // Filter by record type (new / old / departed)
    if (filter.recordType && filter.recordType !== "all") {
      const rt = filter.recordType.toLowerCase();
      results = results.filter((f) => {
        const r = String(f.recordType ?? "").toLowerCase();
        return r === rt;
      });
    }
  }

  // Sort by creation date descending (newest first)
  results.sort((a, b) => {
    const aDate = a.createdAt ? new Date(String(a.createdAt)).getTime() : 0;
    const bDate = b.createdAt ? new Date(String(b.createdAt)).getTime() : 0;
    return bDate - aDate;
  });

  return results;
}

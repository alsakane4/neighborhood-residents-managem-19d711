// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { Family } from "../types.js";
import { getDatabase } from "./neighborhoodResidentsManager.js";
import crypto from "node:crypto";

/**
 * Adds a new family to the database and returns the family ID.
 * @param family The family object to add.
 */
export async function addFamily(family: Family): Promise<string> {
  const db = getDatabase();

  // Generate a unique ID if one isn't already set
  const familyId =
    typeof family.id === "string" && family.id.length > 0
      ? family.id
      : crypto.randomUUID();

  const record: Family = {
    ...family,
    id: familyId,
    createdAt:
      family.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.families.set(familyId, record);
  return familyId;
}

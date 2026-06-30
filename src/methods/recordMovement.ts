// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { MovementRecord } from "../types.js";
import { getDatabase } from "./neighborhoodResidentsManager.js";
import crypto from "node:crypto";

/**
 * Records an arrival or departure movement for a family.
 * @param movement The movement record to log.
 */
export async function recordMovement(movement: MovementRecord): Promise<void> {
  const db = getDatabase();

  const record: MovementRecord = {
    ...movement,
    id: movement.id ?? crypto.randomUUID(),
    timestamp: movement.timestamp ?? new Date().toISOString(),
  };

  db.movements.push(record);

  // If the movement references a family, update the family's status
  const familyId = record.familyId ? String(record.familyId) : undefined;
  if (familyId && db.families.has(familyId)) {
    const family = db.families.get(familyId)!;
    const movementType = String(record.type ?? "").toLowerCase();

    if (movementType === "departure" || movementType === "exit" || movementType === "مغادرة") {
      family.housingStatus = "departed";
      family.departureDate = String(record.timestamp ?? new Date().toISOString());
      family.departureReason = String(record.reason ?? record.notes ?? "");
    } else if (movementType === "arrival" || movementType === "entry" || movementType === "وافد") {
      family.housingStatus = "arrived";
      family.arrivalDate = String(record.timestamp ?? new Date().toISOString());
    }

    family.updatedAt = new Date().toISOString();
    db.families.set(familyId, family);
  }
}

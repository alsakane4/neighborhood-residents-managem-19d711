// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { Family, MovementRecord } from "../types.js";
import { getDatabase, setDatabase } from "./neighborhoodResidentsManager.js";
import crypto from "node:crypto";

/**
 * Restores the database from a backup byte array.
 * @param backupData The backup data to restore.
 */
export async function restoreDatabase(backupData: Uint8Array): Promise<void> {
  const json = new TextDecoder().decode(backupData);

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(json);
  } catch {
    throw new Error("Invalid backup data: unable to parse JSON.");
  }

  if (!payload.version) {
    throw new Error("Invalid backup format: missing version field.");
  }

  // Restore families
  const familiesRaw = payload.families;
  if (!Array.isArray(familiesRaw)) {
    throw new Error("Invalid backup format: missing or invalid families array.");
  }

  const familiesMap = new Map<string, Family>();
  for (const entry of familiesRaw) {
    const entryRecord = entry as Record<string, unknown>;
    const id = String(entryRecord.id ?? entryRecord.familyId ?? crypto.randomUUID());
    const { ...familyData } = entryRecord;
    familiesMap.set(id, familyData as unknown as Family);
  }

  // Restore movements
  const movementsRaw = payload.movements;
  const movements: MovementRecord[] = Array.isArray(movementsRaw)
    ? (movementsRaw as MovementRecord[])
    : [];

  // Restore config
  const config = (payload.config as Record<string, unknown>) ?? {};

  // Apply the restored state
  setDatabase({
    families: familiesMap,
    movements,
    config,
  });
}

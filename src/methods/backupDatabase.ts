// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import { getDatabase } from "./neighborhoodResidentsManager.js";

/**
 * Creates a backup of the entire database and returns the backup bytes.
 * Serializes all families and movements into a JSON-based backup format.
 */
export async function backupDatabase(): Promise<Uint8Array> {
  const db = getDatabase();

  const backupPayload = {
    version: 1,
    createdAt: new Date().toISOString(),
    families: Array.from(db.families.entries()).map(([id, family]) => ({
      id,
      ...family,
    })),
    movements: db.movements,
    config: db.config,
  };

  const json = JSON.stringify(backupPayload, null, 2);
  return new TextEncoder().encode(json);
}

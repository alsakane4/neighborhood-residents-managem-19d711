// sdkify stub - the sdk-author agent fills this body. (No auto-gen lock marker; editable.)
import type { NeighborhoodResidentsConfig, Family, MovementRecord } from "../types.js";

/**
 * In-memory store for the NRMS database.
 * This is the internal state that all methods operate on.
 */
export interface DatabaseState {
  families: Map<string, Family>;
  movements: MovementRecord[];
  config: NeighborhoodResidentsConfig;
}

// Module-level singleton database state
let _db: DatabaseState | null = null;

/** Returns the current database state, creating a default one if needed. */
export function getDatabase(): DatabaseState {
  if (!_db) {
    _db = {
      families: new Map(),
      movements: [],
      config: {},
    };
  }
  return _db;
}

/** Replaces the entire database state (used for restore). */
export function setDatabase(state: DatabaseState): void {
  _db = state;
}

/** Resets the database to empty (used for testing). */
export function resetDatabase(): void {
  _db = null;
}

/**
 * Main class for managing neighborhood residents data, including families, residents, movements, reports, and official documents.
 * @param config Configuration object containing database path, encryption key, and optional cloud sync settings.
 */
export class NeighborhoodResidentsManager {
  private db: DatabaseState;

  constructor(config: NeighborhoodResidentsConfig) {
    this.db = getDatabase();
    // Merge config into the database config
    this.db.config = { ...this.db.config, ...config };
  }

  /** Returns the current config. */
  getConfig(): NeighborhoodResidentsConfig {
    return { ...this.db.config };
  }

  /** Returns a reference to the internal families map. */
  getFamiliesMap(): Map<string, Family> {
    return this.db.families;
  }

  /** Returns a reference to the internal movements array. */
  getMovements(): MovementRecord[] {
    return this.db.movements;
  }
}

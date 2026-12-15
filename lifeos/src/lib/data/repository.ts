import type { CollectionKey, EntityMap, ID, LifeOSData, Settings } from "../types";

/**
 * Persistence boundary. The UI only talks to this interface, so the backing
 * store (localStorage today, Supabase tomorrow) can be swapped in one place.
 */
export interface LifeOSRepository {
  /** Returns stored data, or null when nothing has been saved yet. */
  load(): Promise<LifeOSData | null>;
  create<K extends CollectionKey>(key: K, item: EntityMap[K]): Promise<void>;
  update<K extends CollectionKey>(key: K, id: ID, patch: Partial<EntityMap[K]>): Promise<void>;
  remove<K extends CollectionKey>(key: K, id: ID): Promise<void>;
  saveSettings(settings: Settings): Promise<void>;
  /** Replaces everything (used for "load demo data" and "clear all"). */
  replaceAll(data: LifeOSData): Promise<void>;
}

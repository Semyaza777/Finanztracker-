import type { CollectionKey, EntityMap, ID, LifeOSData, Settings } from "../types";
import type { LifeOSRepository } from "./repository";

const STORAGE_KEY = "lifeos:data:v2";

/** Browser-only repository that keeps all data in localStorage. */
export class LocalRepository implements LifeOSRepository {
  private cache: LifeOSData | null = null;

  async load(): Promise<LifeOSData | null> {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      this.cache = JSON.parse(raw) as LifeOSData;
    } catch {
      throw new Error("Die gespeicherten Daten sind beschädigt und konnten nicht gelesen werden.");
    }
    // Hand out a copy: the UI state must never share objects with the cache.
    return structuredClone(this.cache);
  }

  async create<K extends CollectionKey>(key: K, item: EntityMap[K]) {
    this.mutate((data) => {
      (data[key] as EntityMap[K][]) = [item, ...(data[key] as EntityMap[K][])];
    });
  }

  async update<K extends CollectionKey>(key: K, id: ID, patch: Partial<EntityMap[K]>) {
    this.mutate((data) => {
      (data[key] as EntityMap[K][]) = (data[key] as EntityMap[K][]).map((e) => (e.id === id ? { ...e, ...patch } : e));
    });
  }

  async remove<K extends CollectionKey>(key: K, id: ID) {
    this.mutate((data) => {
      (data[key] as EntityMap[K][]) = (data[key] as EntityMap[K][]).filter((e) => e.id !== id);
    });
  }

  async saveSettings(settings: Settings) {
    this.mutate((data) => {
      data.settings = settings;
    });
  }

  async replaceAll(data: LifeOSData) {
    this.cache = structuredClone(data);
    this.persist();
  }

  private mutate(fn: (data: LifeOSData) => void) {
    if (!this.cache) throw new Error("Repository not loaded");
    fn(this.cache);
    this.persist();
  }

  private persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cache));
    } catch {
      throw new Error("Speichern fehlgeschlagen – der Browser-Speicher ist evtl. voll oder deaktiviert.");
    }
  }
}

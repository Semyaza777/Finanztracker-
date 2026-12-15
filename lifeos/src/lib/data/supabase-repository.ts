import type { SupabaseClient } from "@supabase/supabase-js";
import type { CollectionKey, EntityMap, ID, LifeOSData, Settings } from "../types";
import type { LifeOSRepository } from "./repository";

/** Collection name → Supabase table name (see /supabase/schema.sql). */
const TABLES: Record<CollectionKey, string> = {
  tasks: "tasks",
  events: "events",
  transactions: "transactions",
  goals: "goals",
  habits: "habits",
  workouts: "workouts",
};

const toSnake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const toCamel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

function mapKeys<T = Record<string, unknown>>(obj: Record<string, unknown>, fn: (k: string) => string): T {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [fn(k), v])) as T;
}

/**
 * Supabase-backed repository. Rows are scoped to the signed-in user via
 * row-level security; `user_id` defaults to auth.uid() in the schema.
 */
export class SupabaseRepository implements LifeOSRepository {
  constructor(private readonly client: SupabaseClient) {}

  async load(): Promise<LifeOSData | null> {
    const keys = Object.keys(TABLES) as CollectionKey[];
    const [settingsRes, ...results] = await Promise.all([
      this.client.from("settings").select("*").maybeSingle(),
      ...keys.map((k) => this.client.from(TABLES[k]).select("*")),
    ]);
    if (settingsRes.error) throw settingsRes.error;
    if (!settingsRes.data) return null;

    const data = { settings: mapKeys<Settings>(strip(settingsRes.data), toCamel) } as LifeOSData;
    keys.forEach((k, i) => {
      const { data: rows, error } = results[i];
      if (error) throw error;
      (data[k] as unknown[]) = (rows ?? []).map((r) => mapKeys(strip(r), toCamel));
    });
    return data;
  }

  async create<K extends CollectionKey>(key: K, item: EntityMap[K]) {
    const { error } = await this.client.from(TABLES[key]).insert(mapKeys(item as never, toSnake));
    if (error) throw error;
  }

  async update<K extends CollectionKey>(key: K, id: ID, patch: Partial<EntityMap[K]>) {
    const { error } = await this.client.from(TABLES[key]).update(mapKeys(patch as never, toSnake)).eq("id", id);
    if (error) throw error;
  }

  async remove<K extends CollectionKey>(key: K, id: ID) {
    const { error } = await this.client.from(TABLES[key]).delete().eq("id", id);
    if (error) throw error;
  }

  async saveSettings(settings: Settings) {
    const { error } = await this.client.from("settings").upsert(mapKeys(settings as never, toSnake));
    if (error) throw error;
  }

  async replaceAll(data: LifeOSData) {
    const keys = Object.keys(TABLES) as CollectionKey[];
    for (const k of keys) {
      const del = await this.client.from(TABLES[k]).delete().not("id", "is", null);
      if (del.error) throw del.error;
      const rows = (data[k] as unknown as Record<string, unknown>[]).map((r) => mapKeys(r, toSnake));
      if (rows.length) {
        const ins = await this.client.from(TABLES[k]).insert(rows);
        if (ins.error) throw ins.error;
      }
    }
    await this.saveSettings(data.settings);
  }
}

/** Drops server-managed columns before mapping rows back to domain objects. */
function strip(row: Record<string, unknown>) {
  const rest = { ...row };
  delete rest.user_id;
  delete rest.created_at;
  return rest;
}

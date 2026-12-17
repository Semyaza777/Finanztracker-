import { createClient } from "@supabase/supabase-js";
import { LocalRepository } from "./local-repository";
import type { LifeOSRepository } from "./repository";
import { SupabaseRepository } from "./supabase-repository";

export type { LifeOSRepository } from "./repository";

/**
 * Chooses the persistence backend. Supabase is used once both public env
 * variables are set (see .env.example); otherwise data stays in the browser.
 */
export function createRepository(): LifeOSRepository {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) return new SupabaseRepository(createClient(url, key));
  return new LocalRepository();
}

export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

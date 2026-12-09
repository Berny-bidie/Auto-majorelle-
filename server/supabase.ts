import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../shared/database.types";
import { SUPABASE_PROJECT_URL, SUPABASE_PUBLISHABLE_KEY } from "../shared/supabaseProject";

export const supabaseUrl = process.env.SUPABASE_URL?.trim() || SUPABASE_PROJECT_URL;
export const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim()
  || process.env.SUPABASE_ANON_KEY?.trim()
  || SUPABASE_PUBLISHABLE_KEY;
export const supabaseServiceRoleKey = process.env.SUPABASE_SECRET_KEY?.trim()
  || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export function createRequestSupabase(accessToken?: string, privileged = false): SupabaseClient<Database> {
  const key = privileged ? supabaseServiceRoleKey : supabasePublishableKey;
  if (!key) throw new Error("SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY is required for direct admin operations");
  return createClient<Database>(supabaseUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    ...(accessToken ? { global: { headers: { Authorization: `Bearer ${accessToken}` } } } : {}),
  });
}

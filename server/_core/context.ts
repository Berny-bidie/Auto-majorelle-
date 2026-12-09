import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../shared/database.types";
import { createRequestSupabase, supabaseServiceRoleKey } from "../supabase";
import { isDirectAdminRequest } from "../adminAuth";

export type AppUser = { id: string; email: string | null; role: string };

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  supabase: SupabaseClient<Database>;
  user: AppUser | null;
  isAdmin: boolean;
};

export async function createContext(opts: CreateExpressContextOptions): Promise<TrpcContext> {
  if (isDirectAdminRequest(opts.req)) {
    const user = { id: "direct-admin", email: null, role: "admin" };
    if (!supabaseServiceRoleKey) throw new Error("SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY is required for direct admin operations");
    return { req: opts.req, res: opts.res, supabase: createRequestSupabase(undefined, true), user, isAdmin: true };
  }
  return { req: opts.req, res: opts.res, supabase: createRequestSupabase(), user: null, isAdmin: false };
}

import "server-only";
import { createClient } from "@supabase/supabase-js";

const auth = { persistSession: false, autoRefreshToken: false };

export function createUserSupabaseClient(accessToken?: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase public connection settings are missing.");
  }

  return createClient(url, key, {
    auth,
    db: { schema: "midterm_exam" },
    global: accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : undefined,
  });
}

export function createAdminSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase administrative connection settings are missing.");
  }

  return createClient(url, key, { auth, db: { schema: "midterm_exam" } });
}

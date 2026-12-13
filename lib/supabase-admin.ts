import "server-only";
import { createClient } from "@supabase/supabase-js";

// Full-access client for staff pages ONLY. The secret key bypasses RLS:
// never import this from a Client Component, and only use it after requireStaff().
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local.");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

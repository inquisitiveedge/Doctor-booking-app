// Usage: node --env-file=.env.local scripts/check-staff-db.mjs
import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const admin = createClient(url, process.env.SUPABASE_SECRET_KEY);
const pub = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const a = await admin.from("bookings").select("status").limit(1);
console.log("status column (secret key):", a.error ? `ERROR ${a.error.message}` : "ok");
const b = await admin.from("staff_login_attempts").select("id").limit(1);
console.log("attempts table (secret key):", b.error ? `ERROR ${b.error.message}` : "ok");
const c = await pub.from("staff_login_attempts").select("id").limit(1);
console.log("attempts table (public key):", c.error ? `blocked (${c.error.code})` : `rows=${c.data.length}`);
const d = await pub.from("bookings").select("id").limit(1);
console.log("bookings (public key):", d.error ? `blocked (${d.error.code})` : `rows=${d.data.length}`);

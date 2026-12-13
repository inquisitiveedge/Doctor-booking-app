// Usage: node --env-file=.env.local scripts/check-db.mjs
import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const r1 = await sb.rpc("get_booked_slots", { p_day: "2030-01-01" });
console.log("get_booked_slots:", r1.error ? `ERROR ${r1.error.code} ${r1.error.message}` : "ok");
const r2 = await sb.from("bookings").select("*").limit(1);
console.log("direct table read (should fail or be empty):", r2.error ? `blocked (${r2.error.code})` : `rows=${r2.data.length}`);

// Fires 20 bookings for the SAME slot at the same moment. Expect exactly 1 success.
// Usage: node --env-file=.env.local scripts/double-booking-test.mjs
// Note: leaves one test booking in the database (patient "Race Test"), on a date
// years ahead so it never blocks a real patient. Delete it in the Supabase table editor.
import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

// 10:00 Asia/Kolkata (UTC+5:30) on a random far-future day, so reruns don't collide.
const day = new Date(Date.UTC(2035, 0, 1 + Math.floor(Math.random() * 300)));
const slot = new Date(day.getTime() + (4 * 60 + 30) * 60_000).toISOString();

const N = 20;
const results = await Promise.all(
  Array.from({ length: N }, (_, i) =>
    sb.rpc("book_slot", { p_slot: slot, p_name: `Race Test ${i}`, p_phone: "9000000000" }),
  ),
);

const ok = results.filter((r) => !r.error).length;
const dup = results.filter((r) => r.error?.code === "23505").length;
const other = results.filter((r) => r.error && r.error.code !== "23505");

console.log(`slot ${slot}: ${ok} booked, ${dup} rejected as duplicate, ${other.length} other errors`);
other.forEach((r) => console.log("  ", r.error.code, r.error.message));

// Bad slots must be rejected by the database too.
const bad = await sb.rpc("book_slot", { p_slot: "2035-06-01T03:15:00Z", p_name: "Bad", p_phone: "9000000000" }); // 08:45 IST
const odd = await sb.rpc("book_slot", { p_slot: "2035-06-01T04:37:00Z", p_name: "Bad", p_phone: "9000000000" }); // 10:07 IST
console.log("08:45 slot rejected:", !!bad.error, bad.error?.code ?? "");
console.log("10:07 slot rejected:", !!odd.error, odd.error?.code ?? "");

const pass = ok === 1 && dup === N - 1 && bad.error && odd.error;
console.log(pass ? "PASS" : "FAIL");
process.exit(pass ? 0 : 1);

"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createSession, pinConfigured, pinMatches } from "@/lib/staff-session";

export type LoginState = { error?: string };

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_IP = 5;
const MAX_FAILS_TOTAL = 20;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!pinConfigured()) return { error: "Staff PIN is not set up yet. Add a 4-digit STAFF_PIN to the server settings." };

  const pin = String(formData.get("pin") ?? "").trim();
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const db = supabaseAdmin();

  const [byIp, total] = await Promise.all([
    db.from("staff_login_attempts").select("id", { count: "exact", head: true }).eq("ok", false).eq("ip", ip).gte("at", since),
    db.from("staff_login_attempts").select("id", { count: "exact", head: true }).eq("ok", false).gte("at", since),
  ]);
  if (byIp.error || total.error) {
    console.error("login attempt check failed", byIp.error?.message ?? total.error?.message);
    return { error: "Login is unavailable right now. Please try again." };
  }
  if ((byIp.count ?? 0) >= MAX_FAILS_PER_IP || (total.count ?? 0) >= MAX_FAILS_TOTAL) {
    return { error: "Too many wrong PINs. Login is locked for 15 minutes." };
  }

  const ok = pinMatches(pin);
  await db.from("staff_login_attempts").insert({ ip, ok });

  if (!ok) {
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    const left = MAX_FAILS_PER_IP - (byIp.count ?? 0) - 1;
    return {
      error: left > 0 ? `Wrong PIN. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong PINs. Login is locked for 15 minutes.",
    };
  }

  await createSession();
  redirect("/staff");
}

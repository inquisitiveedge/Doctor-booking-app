import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "staff_session";
const MAX_AGE_S = 12 * 60 * 60; // 12 hours

function secret() {
  const s = process.env.STAFF_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("STAFF_SESSION_SECRET missing or too short in .env.local.");
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  // Hash first so lengths match and timing reveals nothing.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** True if STAFF_PIN is exactly 4 digits. */
export function pinConfigured() {
  return /^\d{4}$/.test(process.env.STAFF_PIN ?? "");
}

export function pinMatches(pin: string) {
  return pinConfigured() && safeEqual(pin, process.env.STAFF_PIN!);
}

export async function createSession() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE_S);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/staff",
    maxAge: MAX_AGE_S,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/staff" });
}

export async function isStaff() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
  return Number(exp) * 1000 > Date.now();
}

/** Call first in every staff page and action. Redirects to login if not signed in. */
export async function requireStaff() {
  if (!(await isStaff())) redirect("/staff/login");
}

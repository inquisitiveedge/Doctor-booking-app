"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { endSession, requireStaff } from "@/lib/staff-session";

const STATUSES = ["booked", "arrived", "done", "no_show"] as const;
export type Status = (typeof STATUSES)[number];

export async function setStatus(id: string, status: Status) {
  await requireStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id) || !STATUSES.includes(status)) throw new Error("Bad request");

  const { error } = await supabaseAdmin()
    .from("bookings")
    .update({ status, status_at: status === "booked" ? null : new Date().toISOString() })
    .eq("id", id);
  if (error) {
    console.error("setStatus failed", error.code, error.message);
    throw new Error("Could not update status");
  }
  revalidatePath("/staff");
}

export async function logout() {
  await requireStaff();
  await endSession();
  redirect("/staff/login");
}

"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { isBookableSlot } from "@/lib/slots";

export type BookState = { error?: string; taken?: boolean };

export async function bookSlot(_prev: BookState, formData: FormData): Promise<BookState> {
  const slot = String(formData.get("slot") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/[\s\-()]/g, "");

  // Friendly checks for clear messages. The database enforces the real rules.
  if (!isBookableSlot(slot)) return { error: "That time is not available any more. Please pick another slot.", taken: true };
  if (name.length < 1 || name.length > 100) return { error: "Please enter your name." };
  if (!/^\+?[0-9]{7,15}$/.test(phone)) return { error: "Please enter a valid phone number (digits only, 7–15 long)." };

  const { data, error } = await supabase().rpc("book_slot", {
    p_slot: new Date(slot).toISOString(),
    p_name: name,
    p_phone: phone,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Sorry, someone just booked this slot. Please pick another.", taken: true };
    }
    if (error.code === "22023") {
      return { error: "That time has already passed. Please pick another slot.", taken: true };
    }
    console.error("book_slot failed", error.code, error.message);
    return { error: "Something went wrong. Please try again." };
  }

  redirect(`/confirmed?id=${data}`);
}

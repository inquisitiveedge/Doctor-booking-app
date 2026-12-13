"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { isBookableSlot } from "@/lib/slots";

export type BookState = {
  error?: string;
  taken?: boolean;
  fieldErrors?: { name?: string; phone?: string };
  values?: { name: string; phone: string };
};

export async function bookSlot(_prev: BookState, formData: FormData): Promise<BookState> {
  const slot = String(formData.get("slot") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const rawPhone = String(formData.get("phone") ?? "");
  const digits = rawPhone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  const values = { name, phone: rawPhone };

  // Friendly checks for clear messages. The database enforces the real rules.
  if (!isBookableSlot(slot)) {
    return { error: "That time is not available any more. Please pick another time.", taken: true, values };
  }
  const fieldErrors: BookState["fieldErrors"] = {};
  if (name.length < 2 || name.length > 100) fieldErrors.name = "Please enter your full name.";
  if (!/^[6-9]\d{9}$/.test(digits)) fieldErrors.phone = "Please enter a 10-digit mobile number, e.g. 98765 43210.";
  if (fieldErrors.name || fieldErrors.phone) return { fieldErrors, values };

  const { data, error } = await supabase().rpc("book_slot", {
    p_slot: new Date(slot).toISOString(),
    p_name: name,
    p_phone: `+91${digits}`,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Sorry, someone just booked this time. Please pick another.", taken: true, values };
    }
    if (error.code === "22023") {
      return { error: "That time has already passed. Please pick another.", taken: true, values };
    }
    console.error("book_slot failed", error.code, error.message);
    return { error: "Something went wrong. Please try again.", values };
  }

  redirect(`/confirmed?id=${data}`);
}

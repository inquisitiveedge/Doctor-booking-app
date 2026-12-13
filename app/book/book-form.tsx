"use client";

import { useActionState } from "react";
import Link from "next/link";
import { bookSlot, type BookState } from "../actions";
import { btnPrimary } from "../ui";

const inputBase = "min-h-14 w-full rounded-xl border-2 bg-white px-4 text-lg text-gray-900";

export default function BookForm({ slot, day }: { slot: string; day: string }) {
  const [state, action, pending] = useActionState<BookState, FormData>(bookSlot, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} className="mt-6 flex flex-col" noValidate>
      <input type="hidden" name="slot" value={slot} />

      <label htmlFor="name" className="text-lg font-semibold">Full name</label>
      <input
        id="name"
        name="name"
        type="text"
        autoComplete="name"
        autoCapitalize="words"
        required
        maxLength={100}
        defaultValue={state.values?.name}
        aria-invalid={!!fe.name}
        aria-describedby={fe.name ? "name-error" : undefined}
        className={`${inputBase} mt-2 ${fe.name ? "border-red-600" : "border-gray-300"}`}
      />
      {fe.name && <p id="name-error" className="mt-1 text-base text-red-700">{fe.name}</p>}

      <label htmlFor="phone" className="mt-5 text-lg font-semibold">Mobile number</label>
      <div className={`mt-2 flex items-stretch overflow-hidden rounded-xl border-2 bg-white ${fe.phone ? "border-red-600" : "border-gray-300"} focus-within:outline focus-within:outline-3 focus-within:outline-teal-700`}>
        <span className="flex items-center bg-gray-100 px-4 text-lg font-semibold text-gray-700" aria-hidden>+91</span>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          required
          maxLength={14}
          placeholder="98765 43210"
          defaultValue={state.values?.phone}
          aria-invalid={!!fe.phone}
          aria-describedby={fe.phone ? "phone-error" : "phone-hint"}
          className="min-h-14 w-full px-4 text-lg text-gray-900 outline-none"
        />
      </div>
      {fe.phone ? (
        <p id="phone-error" className="mt-1 text-base text-red-700">{fe.phone}</p>
      ) : (
        <p id="phone-hint" className="mt-1 text-base text-gray-600">Indian mobile number, 10 digits.</p>
      )}

      {state.error && (
        <div role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-lg text-red-800 ring-1 ring-red-200">
          {state.error}
          {state.taken && (
            <Link href={`/?date=${day}`} className="mt-3 flex min-h-12 items-center justify-center rounded-xl bg-red-700 font-semibold text-white">
              Pick another time
            </Link>
          )}
        </div>
      )}

      {/* Stays at the bottom of the screen, within thumb reach. */}
      <div className="sticky bottom-0 -mx-4 mt-6 border-t border-gray-200 bg-gray-50/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <button type="submit" disabled={pending} className={`${btnPrimary} text-xl`}>
          {pending ? "Booking…" : "Confirm booking"}
        </button>
      </div>
    </form>
  );
}

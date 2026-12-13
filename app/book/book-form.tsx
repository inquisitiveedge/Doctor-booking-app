"use client";

import { useActionState } from "react";
import Link from "next/link";
import { bookSlot, type BookState } from "../actions";

export default function BookForm({ slot, day }: { slot: string; day: string }) {
  const [state, action, pending] = useActionState<BookState, FormData>(bookSlot, {});

  return (
    <form action={action} className="mt-6 flex flex-col gap-3">
      <input type="hidden" name="slot" value={slot} />

      <label htmlFor="name" className="text-lg font-semibold">Full name</label>
      <input
        id="name"
        name="name"
        type="text"
        autoComplete="name"
        required
        maxLength={100}
        className="min-h-14 w-full rounded-xl border-2 border-gray-400 bg-white px-4 text-lg text-gray-900"
      />

      <label htmlFor="phone" className="mt-2 text-lg font-semibold">Phone number</label>
      <input
        id="phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        placeholder="e.g. 9876543210"
        className="min-h-14 w-full rounded-xl border-2 border-gray-400 bg-white px-4 text-lg text-gray-900"
      />

      {state.error && (
        <div role="alert" className="mt-2 rounded-xl bg-red-50 p-4 text-lg text-red-800">
          {state.error}
          {state.taken && (
            <Link href={`/?date=${day}`} className="mt-3 flex min-h-12 items-center justify-center rounded-xl bg-red-800 font-semibold text-white">
              Pick another time
            </Link>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-4 min-h-14 w-full rounded-xl bg-green-700 text-xl font-semibold text-white active:bg-green-800 disabled:opacity-60"
      >
        {pending ? "Booking…" : "Confirm booking"}
      </button>
    </form>
  );
}

import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { formatDay, formatTime } from "@/lib/slots";

async function ConfirmedContent({ searchParams }: PageProps<"/confirmed">) {
  const sp = await searchParams;
  const id = typeof sp.id === "string" && /^[0-9a-f-]{36}$/i.test(sp.id) ? sp.id : null;

  const { data } = id ? await supabase().rpc("get_booking", { p_id: id }) : { data: null };
  const booking = (data as { slot_start: string; patient_name: string }[] | null)?.[0];

  if (!booking) {
    return (
      <main className="mx-auto w-full max-w-md px-4 py-6">
        <h1 className="text-3xl font-bold">Booking not found</h1>
        <Link href="/" className="mt-6 flex min-h-14 items-center justify-center rounded-xl bg-gray-900 text-lg font-semibold text-white">
          Book an appointment
        </Link>
      </main>
    );
  }

  const t = new Date(booking.slot_start);
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <p className="text-5xl" aria-hidden>✅</p>
      <h1 className="mt-3 text-3xl font-bold">You&apos;re booked</h1>
      <div className="mt-4 rounded-xl bg-green-50 p-4 text-xl text-green-900">
        <p className="font-semibold">{booking.patient_name}</p>
        <p className="mt-2">{formatDay(t)}</p>
        <p className="text-2xl font-bold">{formatTime(t)}</p>
      </div>
      <p className="mt-4 text-lg text-gray-700">Please arrive 5 minutes early. Take a screenshot of this page.</p>
      <Link href="/" className="mt-6 flex min-h-14 items-center justify-center rounded-xl border-2 border-gray-900 text-lg font-semibold">
        Book another
      </Link>
    </main>
  );
}

export default function Confirmed(props: PageProps<"/confirmed">) {
  return (
    <Suspense fallback={<p className="mx-auto w-full max-w-md px-4 py-6 text-lg">Loading…</p>}>
      <ConfirmedContent {...props} />
    </Suspense>
  );
}

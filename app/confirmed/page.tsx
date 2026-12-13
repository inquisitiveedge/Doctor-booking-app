import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { CLINIC_NAME } from "@/lib/clinic";
import { formatDay, formatTime } from "@/lib/slots";
import { Steps, Skeleton, btnPrimary, btnSecondary } from "../ui";

async function ConfirmedContent({ searchParams }: PageProps<"/confirmed">) {
  const sp = await searchParams;
  const id = typeof sp.id === "string" && /^[0-9a-f-]{36}$/i.test(sp.id) ? sp.id : null;

  const { data } = id ? await supabase().rpc("get_booking", { p_id: id }) : { data: null };
  const booking = (data as { slot_start: string; patient_name: string }[] | null)?.[0];

  if (!booking) {
    return (
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
        <h1 className="text-2xl font-bold">Booking not found</h1>
        <Link href="/" className={`${btnPrimary} mt-5`}>Book an appointment</Link>
      </div>
    );
  }

  const t = new Date(booking.slot_start);
  return (
    <>
      <Steps current={3} />
      <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
        <div className="flex flex-col items-center bg-teal-700 px-4 py-6 text-white">
          <span aria-hidden className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-4xl font-bold text-teal-700">
            ✓
          </span>
          <h1 className="mt-3 text-3xl font-bold">You&apos;re booked</h1>
        </div>
        <dl className="divide-y divide-gray-200 px-5 text-lg">
          <div className="py-4">
            <dt className="text-base text-gray-600">Time</dt>
            <dd className="text-3xl font-bold text-gray-900">{formatTime(t)}</dd>
          </div>
          <div className="py-4">
            <dt className="text-base text-gray-600">Date</dt>
            <dd className="font-semibold">{formatDay(t)}</dd>
          </div>
          <div className="py-4">
            <dt className="text-base text-gray-600">Patient</dt>
            <dd className="font-semibold">{booking.patient_name}</dd>
          </div>
          <div className="py-4">
            <dt className="text-base text-gray-600">Clinic</dt>
            <dd className="font-semibold">{CLINIC_NAME}</dd>
          </div>
        </dl>
      </div>
      <p className="mt-4 rounded-xl bg-amber-50 p-4 text-lg text-amber-900 ring-1 ring-amber-200">
        Please arrive 5 minutes early. Take a screenshot of this page to keep your booking details.
      </p>
      <Link href="/" className={`${btnSecondary} mt-6`}>Book another</Link>
    </>
  );
}

export default function Confirmed(props: PageProps<"/confirmed">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <ConfirmedContent {...props} />
    </Suspense>
  );
}

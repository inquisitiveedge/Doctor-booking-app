import { Fragment, Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireStaff } from "@/lib/staff-session";
import { clinicToday, addDays, formatTime, formatDay, isValidDay, dayBounds, SLOT_MINUTES, currentTime } from "@/lib/slots";
import { Skeleton } from "../ui";
import { setStatus, logout, type Status } from "./actions";
import AutoRefresh from "./auto-refresh";
import StatusButton from "./status-button";

type Booking = { id: string; slot_start: string; patient_name: string; phone: string; status: Status };

const CHIP: Record<Status, { label: string; cls: string }> = {
  booked: { label: "Booked", cls: "bg-gray-100 text-gray-800" },
  arrived: { label: "Arrived", cls: "bg-blue-100 text-blue-900" },
  done: { label: "Done", cls: "bg-green-100 text-green-900" },
  no_show: { label: "No-show", cls: "bg-red-100 text-red-900" },
};

const actBtn = "min-h-12 flex-1 rounded-xl px-3 text-lg font-semibold active:opacity-80";

async function QueueContent({ searchParams }: PageProps<"/staff">) {
  const sp = await searchParams;
  await io();
  await requireStaff();

  const today = clinicToday();
  const day = typeof sp.date === "string" && isValidDay(sp.date) ? sp.date : today;
  const { start, end } = dayBounds(day);

  const { data, error } = await supabaseAdmin()
    .from("bookings")
    .select("id, slot_start, patient_name, phone, status")
    .gte("slot_start", start.toISOString())
    .lt("slot_start", end.toISOString())
    .order("slot_start");
  const bookings = (data ?? []) as Booking[];

  const counts = { booked: 0, arrived: 0, done: 0, no_show: 0 } as Record<Status, number>;
  bookings.forEach((b) => counts[b.status]++);

  // "Now" line: before the first booking that hasn't finished yet (today only).
  const now = currentTime().getTime();
  const nowIndex =
    day === today ? bookings.findIndex((b) => new Date(b.slot_start).getTime() + SLOT_MINUTES * 60_000 > now) : -2;
  const nowLine = (
    <li aria-label="Current time" className="flex items-center gap-2 py-1 text-base font-bold text-red-700">
      <span className="h-0.5 flex-1 bg-red-600" />
      Now · {formatTime(new Date(now))}
      <span className="h-0.5 flex-1 bg-red-600" />
    </li>
  );

  return (
    <>
      <AutoRefresh />
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{day === today ? "Today's queue" : "Queue"}</h1>
          <p className="text-lg text-gray-700">{formatDay(new Date(`${day}T12:00:00Z`))}</p>
        </div>
        <form action={logout}>
          <button className="min-h-12 rounded-xl border-2 border-gray-300 bg-white px-4 text-base font-semibold">Log out</button>
        </form>
      </div>

      <nav aria-label="Change day" className="mt-4 flex gap-2">
        <Link href={`/staff?date=${addDays(day, -1)}`} className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-gray-300 bg-white text-lg font-semibold">
          ‹ Prev
        </Link>
        {day !== today && (
          <Link href="/staff" className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-teal-700 text-lg font-semibold text-white">
            Today
          </Link>
        )}
        <Link href={`/staff?date=${addDays(day, 1)}`} className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-gray-300 bg-white text-lg font-semibold">
          Next ›
        </Link>
      </nav>

      <ul className="mt-4 grid grid-cols-4 gap-2 text-center" aria-label="Summary">
        {(Object.keys(CHIP) as Status[]).map((s) => (
          <li key={s} className={`rounded-xl py-2 ${CHIP[s].cls}`}>
            <span className="block text-2xl font-bold">{counts[s]}</span>
            <span className="text-sm font-semibold">{CHIP[s].label}</span>
          </li>
        ))}
      </ul>

      {error ? (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-lg text-red-800">Could not load the queue. It will retry in 30 seconds.</p>
      ) : bookings.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-5 text-center text-lg text-gray-700 ring-1 ring-gray-200">No bookings on this day.</p>
      ) : (
        <ol className="mt-6 flex flex-col gap-3">
          {bookings.map((b, i) => {
            const finished = b.status === "done" || b.status === "no_show";
            return (
              <Fragment key={b.id}>
                {i === nowIndex && nowLine}
                <li className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 ${finished ? "opacity-60" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-2xl font-bold">{formatTime(new Date(b.slot_start))}</p>
                      <p className="mt-1 text-xl font-semibold">{b.patient_name}</p>
                      <a href={`tel:${b.phone}`} className="mt-1 inline-flex min-h-11 items-center text-lg font-semibold text-teal-800 underline">
                        📞 {b.phone}
                      </a>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-base font-bold ${CHIP[b.status].cls}`}>{CHIP[b.status].label}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    {b.status === "booked" && (
                      <>
                        <form action={setStatus.bind(null, b.id, "arrived")} className="flex flex-1">
                          <StatusButton label="Arrived" className={`${actBtn} bg-teal-700 text-white`} />
                        </form>
                        <form action={setStatus.bind(null, b.id, "no_show")} className="flex flex-1">
                          <StatusButton label="No-show" className={`${actBtn} border-2 border-red-700 bg-white text-red-800`} />
                        </form>
                      </>
                    )}
                    {b.status === "arrived" && (
                      <form action={setStatus.bind(null, b.id, "done")} className="flex flex-1">
                        <StatusButton label="Done" className={`${actBtn} bg-green-700 text-white`} />
                      </form>
                    )}
                    {b.status !== "booked" && (
                      <form action={setStatus.bind(null, b.id, "booked")} className={`flex ${b.status === "arrived" ? "" : "flex-1"}`}>
                        <StatusButton label="Undo" className={`${actBtn} border-2 border-gray-300 bg-white text-gray-800`} />
                      </form>
                    )}
                  </div>
                </li>
              </Fragment>
            );
          })}
          {nowIndex === -1 && nowLine}
        </ol>
      )}
    </>
  );
}

export default function StaffQueue(props: PageProps<"/staff">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <QueueContent {...props} />
    </Suspense>
  );
}

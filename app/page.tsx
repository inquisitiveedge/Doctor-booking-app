import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { supabase } from "@/lib/supabase";
import { clinicToday, futureSlots, formatTime, formatDay, isValidDay, addDays, dayLabel, clinicHour } from "@/lib/slots";
import { Steps, Skeleton } from "./ui";

const STRIP_DAYS = 14;

async function freeSlotsFor(day: string) {
  const { data, error } = await supabase().rpc("get_booked_slots", { p_day: day });
  if (error) return { slots: [] as Date[], error: true };
  const taken = new Set(((data as string[] | null) ?? []).map((s) => new Date(s).getTime()));
  return { slots: futureSlots(day).filter((t) => !taken.has(t.getTime())), error: false };
}

async function HomeContent({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  await io(); // "now" must be read per request, never frozen at build time
  const today = clinicToday();
  const requested = typeof sp.date === "string" ? sp.date : undefined;
  const day = isValidDay(requested) && requested >= today ? requested : today;

  const stripDays = Array.from({ length: STRIP_DAYS }, (_, i) => addDays(today, i));
  const inStrip = stripDays.includes(day);
  const days = inStrip ? stripDays : [...stripDays, day];
  const results = await Promise.all(days.map(freeSlotsFor));
  const byDay = new Map(days.map((d, i) => [d, results[i]]));
  const selected = byDay.get(day)!;

  const morning = selected.slots.filter((t) => clinicHour(t) < 12);
  const afternoon = selected.slots.filter((t) => clinicHour(t) >= 12);

  return (
    <>
      <Steps current={1} />
      <h1 className="mt-6 text-3xl font-bold">Book an appointment</h1>
      <p className="mt-1 text-lg text-gray-700">Pick a day, then tap a time. Each visit is 15 minutes.</p>

      <nav aria-label="Choose a day" className="no-scrollbar -mx-4 mt-5 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {stripDays.map((d) => {
            const { top, bottom } = dayLabel(d, today);
            const r = byDay.get(d)!;
            const active = d === day;
            const full = !r.error && r.slots.length === 0;
            return (
              <li key={d}>
                <Link
                  href={`/?date=${d}`}
                  scroll={false}
                  aria-current={active ? "date" : undefined}
                  className={`flex h-24 w-24 flex-col items-center justify-center rounded-2xl border-2 text-center ${
                    active
                      ? "border-teal-700 bg-teal-700 text-white"
                      : full
                        ? "border-gray-200 bg-gray-100 text-gray-500"
                        : "border-gray-300 bg-white text-gray-900 active:bg-teal-50"
                  }`}
                >
                  <span className="text-base font-semibold">{top}</span>
                  <span className="text-lg font-bold">{bottom}</span>
                  <span className={`text-sm ${active ? "text-teal-50" : full ? "text-gray-500" : "text-teal-800"}`}>
                    {r.error ? "–" : full ? "Full" : `${r.slots.length} free`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <details className="mt-3">
        <summary className="inline-flex min-h-12 cursor-pointer items-center text-lg font-semibold text-teal-800 underline">
          Pick a later date
        </summary>
        <form method="get" className="mt-2 flex gap-2">
          <label htmlFor="date" className="sr-only">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            min={today}
            defaultValue={day}
            required
            className="min-h-14 flex-1 rounded-xl border-2 border-gray-300 bg-white px-3 text-lg"
          />
          <button type="submit" className="min-h-14 rounded-xl bg-teal-700 px-6 text-lg font-semibold text-white active:bg-teal-800">Go</button>
        </form>
      </details>

      <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200">
        <h2 className="text-xl font-bold">{formatDay(new Date(`${day}T12:00:00Z`))}</h2>

        {selected.error ? (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-lg text-red-800">
            Could not load times right now. Please try again.
          </p>
        ) : selected.slots.length === 0 ? (
          <p className="mt-4 rounded-xl bg-gray-100 p-4 text-lg text-gray-800">
            No free times on this day. Please pick another day.
          </p>
        ) : (
          <>
            <SlotGroup title="Morning" slots={morning} />
            <SlotGroup title="Afternoon" slots={afternoon} />
          </>
        )}
      </section>
    </>
  );
}

function SlotGroup({ title, slots }: { title: string; slots: Date[] }) {
  if (slots.length === 0) return null;
  return (
    <div className="mt-5">
      <h3 className="text-base font-semibold uppercase tracking-wide text-gray-600">
        {title} <span className="font-normal normal-case">· {slots.length} free</span>
      </h3>
      <ul className="mt-2 grid grid-cols-3 gap-2">
        {slots.map((t) => (
          <li key={t.toISOString()}>
            <Link
              href={`/book?slot=${encodeURIComponent(t.toISOString())}`}
              className="flex min-h-14 items-center justify-center rounded-xl border-2 border-teal-700 bg-white text-lg font-semibold text-teal-900 active:bg-teal-700 active:text-white"
            >
              {formatTime(t)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home(props: PageProps<"/">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <HomeContent {...props} />
    </Suspense>
  );
}

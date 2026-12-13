import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { clinicToday, futureSlots, formatTime, formatDay, isValidDay } from "@/lib/slots";

async function HomeContent({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const today = clinicToday();
  const requested = typeof sp.date === "string" ? sp.date : undefined;
  const day = isValidDay(requested) && requested >= today ? requested : today;

  const { data: booked, error } = await supabase().rpc("get_booked_slots", { p_day: day });
  const taken = new Set((booked as string[] | null ?? []).map((s) => new Date(s).getTime()));
  const free = futureSlots(day).filter((t) => !taken.has(t.getTime()));

  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <h1 className="text-3xl font-bold">Book an appointment</h1>
      <p className="mt-2 text-lg text-gray-700">Pick a day, then tap a time. Each visit is 15 minutes.</p>

      <form method="get" className="mt-6 flex flex-col gap-3">
        <label htmlFor="date" className="text-lg font-semibold">Day</label>
        <input
          id="date"
          name="date"
          type="date"
          min={today}
          defaultValue={day}
          required
          className="min-h-14 w-full rounded-xl border-2 border-gray-400 bg-white px-4 text-lg text-gray-900"
        />
        <button type="submit" className="min-h-14 w-full rounded-xl bg-gray-900 text-lg font-semibold text-white active:bg-gray-700">
          Show times
        </button>
      </form>

      <h2 className="mt-8 text-xl font-semibold">{formatDay(new Date(`${day}T12:00:00Z`))}</h2>

      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-lg text-red-800">
          Could not load times right now. Please try again.
        </p>
      ) : free.length === 0 ? (
        <p className="mt-4 rounded-xl bg-gray-100 p-4 text-lg text-gray-800">
          No free times left on this day. Please pick another day.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {free.map((t) => (
            <li key={t.toISOString()}>
              <Link
                href={`/book?slot=${encodeURIComponent(t.toISOString())}`}
                className="flex min-h-14 items-center justify-center rounded-xl border-2 border-blue-700 bg-blue-50 text-lg font-semibold text-blue-900 active:bg-blue-100"
              >
                {formatTime(t)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default function Home(props: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="mx-auto w-full max-w-md px-4 py-6 text-lg">Loading…</p>}>
      <HomeContent {...props} />
    </Suspense>
  );
}

import { Suspense } from "react";
import Link from "next/link";
import { isBookableSlot, formatDay, formatTime, dayOf } from "@/lib/slots";
import BookForm from "./book-form";

async function BookPageContent({ searchParams }: PageProps<"/book">) {
  const sp = await searchParams;
  const slot = typeof sp.slot === "string" ? sp.slot : "";

  if (!isBookableSlot(slot)) {
    return (
      <main className="mx-auto w-full max-w-md px-4 py-6">
        <h1 className="text-3xl font-bold">Time not available</h1>
        <p className="mt-3 text-lg">This time can&apos;t be booked. Please pick another.</p>
        <Link href="/" className="mt-6 flex min-h-14 items-center justify-center rounded-xl bg-gray-900 text-lg font-semibold text-white">
          See available times
        </Link>
      </main>
    );
  }

  const t = new Date(slot);
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <Link href={`/?date=${dayOf(t)}`} className="inline-flex min-h-12 items-center text-lg font-semibold text-blue-800 underline">
        ← Change time
      </Link>
      <h1 className="mt-2 text-3xl font-bold">Your details</h1>
      <p className="mt-3 rounded-xl bg-blue-50 p-4 text-xl font-semibold text-blue-900">
        {formatDay(t)}
        <br />
        {formatTime(t)}
      </p>
      <BookForm slot={t.toISOString()} day={dayOf(t)} />
    </main>
  );
}

export default function BookPage(props: PageProps<"/book">) {
  return (
    <Suspense fallback={<p className="mx-auto w-full max-w-md px-4 py-6 text-lg">Loading…</p>}>
      <BookPageContent {...props} />
    </Suspense>
  );
}

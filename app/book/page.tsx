import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { isBookableSlot, formatDay, formatTime, dayOf } from "@/lib/slots";
import BookForm from "./book-form";
import { Steps, Skeleton, btnPrimary } from "../ui";

async function BookPageContent({ searchParams }: PageProps<"/book">) {
  const sp = await searchParams;
  await io(); // "now" must be read per request, never frozen at build time
  const slot = typeof sp.slot === "string" ? sp.slot : "";

  if (!isBookableSlot(slot)) {
    return (
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
        <h1 className="text-2xl font-bold">Time not available</h1>
        <p className="mt-2 text-lg text-gray-700">This time can&apos;t be booked. Please pick another.</p>
        <Link href="/" className={`${btnPrimary} mt-5`}>See available times</Link>
      </div>
    );
  }

  const t = new Date(slot);
  return (
    <>
      <Steps current={2} />
      <Link href={`/?date=${dayOf(t)}`} className="mt-4 inline-flex min-h-12 items-center text-lg font-semibold text-teal-800 underline">
        ← Change time
      </Link>
      <div className="mt-2 flex items-center gap-4 rounded-2xl bg-teal-700 p-4 text-white">
        <span aria-hidden className="text-3xl">🕘</span>
        <div>
          <p className="text-2xl font-bold">{formatTime(t)}</p>
          <p className="text-lg text-teal-50">{formatDay(t)}</p>
        </div>
      </div>
      <h1 className="mt-6 text-2xl font-bold">Your details</h1>
      <BookForm slot={t.toISOString()} day={dayOf(t)} />
    </>
  );
}

export default function BookPage(props: PageProps<"/book">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <BookPageContent {...props} />
    </Suspense>
  );
}

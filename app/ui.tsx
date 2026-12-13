// Small shared UI pieces.

export function Steps({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["Time", "Details", "Done"];
  return (
    <ol className="flex items-center gap-2" aria-label="Booking progress">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base font-bold ${
                active || done ? "bg-teal-700 text-white" : "bg-gray-200 text-gray-600"
              }`}
            >
              {done ? "✓" : n}
            </span>
            <span className={`text-base ${active ? "font-semibold text-gray-900" : "text-gray-600"}`}>{label}</span>
            {n < steps.length && <span className={`h-0.5 flex-1 ${done ? "bg-teal-700" : "bg-gray-200"}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

export function Skeleton() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-2/3 rounded-lg bg-gray-200" />
      <div className="mt-6 flex gap-3 overflow-hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-20 w-20 shrink-0 rounded-2xl bg-gray-200" />
        ))}
      </div>
      <div className="mt-8 h-6 w-1/3 rounded bg-gray-200" />
      <div className="mt-4 grid grid-cols-3 gap-3">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="h-14 rounded-xl bg-gray-200" />
        ))}
      </div>
    </div>
  );
}

export const btnPrimary =
  "flex min-h-14 w-full items-center justify-center rounded-xl bg-teal-700 px-4 text-lg font-semibold text-white active:bg-teal-800 disabled:opacity-60";
export const btnSecondary =
  "flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-teal-700 bg-white px-4 text-lg font-semibold text-teal-800 active:bg-teal-50";

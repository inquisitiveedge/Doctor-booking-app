"use client";

import { useFormStatus } from "react-dom";

/** Submit button that shows "Saving…" and blocks double taps while the status is being saved. */
export default function StatusButton({ label, className }: { label: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={`${className} disabled:opacity-60`}>
      {pending ? "Saving…" : label}
    </button>
  );
}

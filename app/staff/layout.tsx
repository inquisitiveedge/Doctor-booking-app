import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Staff · Queue",
  robots: { index: false, follow: false },
};

export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return (
    <>
      <p className="mb-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-bold uppercase tracking-wide text-amber-900">
        Staff only
      </p>
      {children}
    </>
  );
}

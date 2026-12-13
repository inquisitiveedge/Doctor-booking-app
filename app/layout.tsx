import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { CLINIC_NAME } from "@/lib/clinic";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `Book an appointment · ${CLINIC_NAME}`,
  description: `Book a 15-minute appointment at ${CLINIC_NAME}`,
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-gray-50">
        <header className="bg-teal-700 text-white">
          <div className="mx-auto flex h-14 w-full max-w-md items-center gap-2 px-4">
            <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xl font-bold text-teal-700">
              +
            </span>
            <Link href="/" className="text-xl font-bold tracking-tight">
              {CLINIC_NAME}
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-md flex-1 px-4 pb-8 pt-5">{children}</main>
      </body>
    </html>
  );
}

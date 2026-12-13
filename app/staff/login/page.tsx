import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isStaff } from "@/lib/staff-session";
import LoginForm from "./login-form";

// Already signed in? Go straight to the queue.
async function RedirectIfSignedIn() {
  if (await isStaff()) redirect("/staff");
  return null;
}

export default function StaffLogin() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
        <h1 className="text-3xl font-bold">Staff sign in</h1>
        <p className="mt-2 text-lg text-gray-700">Enter the clinic PIN to see today&apos;s queue.</p>
        <LoginForm />
      </div>
    </>
  );
}

"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";
import { btnPrimary } from "../../ui";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-6 flex flex-col">
      <label htmlFor="pin" className="text-lg font-semibold">Clinic PIN</label>
      <input
        id="pin"
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        required
        minLength={4}
        maxLength={4}
        pattern="[0-9]{4}"
        autoFocus
        aria-invalid={!!state.error}
        aria-describedby={state.error ? "pin-error" : undefined}
        className={`mt-2 min-h-16 w-full rounded-xl border-2 bg-white px-4 text-center text-3xl tracking-[0.4em] ${
          state.error ? "border-red-600" : "border-gray-300"
        }`}
      />
      {state.error && (
        <p id="pin-error" role="alert" className="mt-2 text-lg text-red-700">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className={`${btnPrimary} mt-6 text-xl`}>
        {pending ? "Checking…" : "Open queue"}
      </button>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { updatePassword } from "./actions";

export default function UpdatePasswordPage() {
  const [state, formAction, pending] = useActionState(updatePassword, { error: null });

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-bold">Set a new password</h1>
      <form action={formAction} className="space-y-3">
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          aria-label="New password"
          placeholder="New password"
          className="w-full rounded-lg border border-border bg-card px-3 py-2"
        />
        <button disabled={pending} className="w-full rounded-lg bg-primary py-2 text-primary-foreground disabled:opacity-50">
          {pending ? "Saving..." : "Save password"}
        </button>
      </form>
      {state.error && <p className="mt-3 text-sm text-red-600">{state.error}</p>}
    </main>
  );
}
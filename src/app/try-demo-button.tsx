"use client";

import { useActionState } from "react";
import { startDemo } from "./demo-actions";

export default function TryDemoButton() {
  const [state, formAction, pending] = useActionState(startDemo, undefined);

  return (
    <form action={formAction}>
      <button
        disabled={pending}
        className="w-full px-6 py-3 text-sm font-medium border border-border rounded-lg hover:bg-muted disabled:opacity-50"
      >
        {pending ? "Opening..." : "Try the demo"}
      </button>
      {state?.error && <p className="mt-1 text-sm text-red-500">{state.error}</p>}
    </form>
  );
}
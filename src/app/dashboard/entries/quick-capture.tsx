"use client";

// QUICK CAPTURE: title + "what happened" + type, saved in seconds.
// Root cause, solution and lesson get filled in later (needs_details = true).

import { useActionState } from "react";
import { createEntry, type CaptureState } from "./actions";

const initialState: CaptureState = { error: null, success: false };

export default function QuickCapture() {
  // useActionState (React 19) wires the form to the Server Action:
  //   state     → whatever createEntry returned last time
  //   formAction → pass this to <form action={...}>
  //   pending   → true while the server is working
  const [state, formAction, pending] = useActionState(createEntry, initialState);

  return (
    <form
      action={formAction}
      className="rounded-xl border border-border bg-card p-4 mb-8 space-y-3"
    >
      <div className="flex gap-3">
        <select
          name="type"
          defaultValue="bug"
          className="px-3 py-2 text-sm border border-border rounded-lg bg-background"
        >
          <option value="ticket">🎫 Ticket</option>
          <option value="bug">🐛 Bug</option>
          <option value="learning">💡 Learning</option>
        </select>
        <input
          name="title"
          required
          maxLength={200}
          placeholder="What did you work on? e.g. Login fails after token refresh"
          className="flex-1 px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      <textarea
        name="what_happened"
        rows={2}
                placeholder="What happened? (optional — a quick note is enough)"
        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
      />

      <input
        name="tags"
        placeholder="Tags, comma-separated (optional) — e.g. jwt, auth, nextjs"
        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
      />

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Describe it in your own words — never paste company code or ticket IDs.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save entry"}
        </button>
      </div>

      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
    </form>
  );
}
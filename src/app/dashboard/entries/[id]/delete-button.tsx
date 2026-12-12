"use client";

// Two-step delete: first click asks "Are you sure?", second click deletes.
// Deleting can't be undone, so we never do it on a single click.

import { useState, useTransition } from "react";

type DeleteButtonProps = {
  action: () => Promise<void>; // deleteEntry, already bound to this entry's id
};

export default function DeleteButton({ action }: DeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);
  // useTransition gives us "pending" for an action that isn't a form submit
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="mt-10 text-sm text-red-500 hover:underline"
      >
        Delete entry
      </button>
    );
  }

  return (
    <div className="mt-10 flex items-center gap-3 rounded-lg border border-red-300 p-3">
      <span className="text-sm">Delete this entry permanently?</span>
      <button
        onClick={() => startTransition(() => action())}
        disabled={pending}
        className="px-3 py-1.5 text-sm font-medium rounded-lg bg-red-600 text-white disabled:opacity-50"
      >
        {pending ? "Deleting..." : "Yes, delete"}
      </button>
      <button
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        Cancel
      </button>
    </div>
  );
}
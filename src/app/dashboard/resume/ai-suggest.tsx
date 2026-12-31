"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { suggestBullets } from "./ai-actions";

export type Pick = {
  id: string;
  title: string;
  what_happened: string | null;
  root_cause: string | null;
  solution: string | null;
  lesson: string | null;
};

export default function AiSuggest({ entries }: { entries: Pick[] }) {
  const [state, formAction, pending] = useActionState(suggestBullets, { error: null, suggestions: [] });

  return (
    <section className="mt-8 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">AI suggestions</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        The text of ticked entries is sent to Google Gemini&apos;s free tier, which may use it and let people
        review it. Don&apos;t tick anything confidential. Expand an entry to see its text.
      </p>
      <form
        // onSubmit instead of action, so the ticks stay after submitting
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data));
        }}
        className="mt-4 space-y-2"
      >
        {entries.map((e) => (
          <div key={e.id} className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="ids" value={e.id} aria-label={e.title} className="mt-1" />
            <details>
              <summary>{e.title}</summary>
              <p className="whitespace-pre-wrap text-muted-foreground">
                {[e.what_happened, e.root_cause, e.solution, e.lesson].filter(Boolean).join("\n")}
              </p>
            </details>
          </div>
        ))}
        <button disabled={pending} className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">
          {pending ? "Thinking..." : "Suggest bullets"}
        </button>
      </form>
      {state.error && <p className="mt-3 text-sm text-red-600">{state.error}</p>}
      {state.suggestions.map((s) => (
        <div key={s.id + s.bullet} className="mt-4">
          <textarea
            defaultValue={s.bullet}
            aria-label="Suggested bullet"
            rows={2}
            className="w-full rounded-lg border border-border bg-background p-2 text-sm"
          />
          <p className="text-xs text-muted-foreground">
            {s.why}{" "}
            <Link href={`/dashboard/entries/${s.id}`} className="text-primary hover:underline">Check the entry</Link>
          </p>
        </div>
      ))}
    </section>
  );
}
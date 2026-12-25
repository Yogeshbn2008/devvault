// REVISION PAGE — URL: /dashboard/revision
// Shows the most overdue entry, one at a time. Grade it → the next one appears.

import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { reviewEntry } from "./actions";
import ReviewCard from "./review-card";

export default function RevisionPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Revision</h1>
      <p className="text-muted-foreground mt-1">
        Practise explaining your past bugs and lessons, spaced out so they stick.
      </p>

      <Suspense fallback={<p className="mt-8 text-sm text-muted-foreground">Loading...</p>}>
        <RevisionSession />
      </Suspense>
    </div>
  );
}

async function RevisionSession() {
  const supabase = await createClient();
  const now = new Date().toISOString();

  // SQL:
  //   SELECT ... FROM entries
  //   WHERE needs_details = false AND next_review_at <= now()
  //   ORDER BY next_review_at LIMIT 1;
  // { count: "exact" } ALSO returns how many rows match in total (ignoring the limit)
  const { data, count, error } = await supabase
    .from("entries")
    .select(
      "id, type, title, what_happened, root_cause, solution, lesson, interval_days, ease_factor, review_count",
      { count: "exact" }
    )
    .eq("needs_details", false)
    .lte("next_review_at", now)
    .order("next_review_at", { ascending: true })
    .limit(1);

  if (error) {
    return <p className="mt-8 text-sm text-red-500">Could not load: {error.message}</p>;
  }

  const entry = data?.[0];

  if (!entry) {
    // Nothing due: show when the next one will be
    const { data: upcoming } = await supabase
      .from("entries")
      .select("next_review_at")
      .eq("needs_details", false)
      .order("next_review_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    return (
      <div className="mt-8 rounded-xl border border-dashed border-border p-12 text-center">
        <div className="text-4xl mb-4">🎉</div>
        <h2 className="text-lg font-semibold">All caught up</h2>
        <p className="text-sm text-muted-foreground mt-2">
          {upcoming
            ? `Next review: ${new Date(upcoming.next_review_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}`
            : "Fill in root cause and lesson on an entry to start revising it."}
        </p>
        <Link
          href="/dashboard/entries"
          className="inline-block mt-4 text-sm font-medium text-primary hover:underline"
        >
          Go to entries →
        </Link>
      </div>
    );
  }

  const reviewThisEntry = reviewEntry.bind(null, entry.id);

  // key={entry.id}: a NEW entry gets a fresh card, so "revealed" resets to false
  return (
    <ReviewCard key={entry.id} entry={entry} dueCount={count ?? 1} action={reviewThisEntry} />
  );
}
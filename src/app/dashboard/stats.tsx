// DASHBOARD STATS — a Server Component that reads real numbers from Supabase.
// It reads cookies (who is logged in), so page.tsx wraps it in <Suspense>.

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { reviewStreak } from "@/lib/streak";

const TYPES: Record<string, { label: string; bar: string; text: string }> = {
  ticket: { label: "Ticket", bar: "bg-ticket", text: "text-ticket" },
  bug: { label: "Bug", bar: "bg-bug", text: "text-bug" },
  learning: { label: "Learning", bar: "bg-learning", text: "text-learning" },
};

export default async function DashboardStats() {
  const supabase = await createClient();
  const now = new Date();
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  // A COUNT query: { count: "exact", head: true } returns only the number,
  // no rows. SQL: SELECT count(*) FROM entries WHERE ...
  const countEntries = () =>
    supabase.from("entries").select("id", { count: "exact", head: true });

  // Promise.all runs all 8 queries AT THE SAME TIME instead of one after another.
  // 8 queries × ~100 ms each: ~100 ms in parallel vs ~800 ms in a row.
  const [total, tickets, bugs, learnings, due, needsDetails, recent, reviews] =
    await Promise.all([
      countEntries(),
      countEntries().eq("type", "ticket"),
      countEntries().eq("type", "bug"),
      countEntries().eq("type", "learning"),
      countEntries().eq("needs_details", false).lte("next_review_at", now.toISOString()),
      countEntries().eq("needs_details", true),
      supabase
        .from("entries")
        .select("id, type, title, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("reviews")
        .select("reviewed_at")
        .gte("reviewed_at", sixtyDaysAgo.toISOString()),
    ]);

  const streak = reviewStreak((reviews.data ?? []).map((r) => r.reviewed_at));
  const recentEntries = recent.data ?? [];

  const stats = [
    ["Entries", total.count],
    ["Tickets", tickets.count],
    ["Bugs", bugs.count],
    ["Learnings", learnings.count],
    ["Need details", needsDetails.count],
  ] as const;
  const dueCount = due.count ?? 0;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sidebar p-7 text-white">
        <div>
          <p className="text-2xl font-semibold">
            {dueCount === 0 ? "All caught up" : `Due for revision: ${dueCount}`}
          </p>
          <p className="mt-1 text-white/85">Review streak in days: {streak}</p>
        </div>
        <Link href="/dashboard/revision" className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white">
          Open revision
        </Link>
      </section>

      <section className="flex flex-wrap gap-6 rounded-2xl border border-border bg-card px-7 py-5">
        {stats.map(([label, value]) => (
          <div key={label} className="min-w-28 flex-1">
            <p className="text-3xl font-semibold">{value ?? 0}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-border bg-card px-7 py-5">
        <h2 className="mb-3 text-lg font-semibold">Recent entries</h2>
        {recentEntries.length === 0 && (
          <p className="text-muted-foreground">
            No entries yet. <Link href="/dashboard/entries" className="text-primary">Add your first one</Link>
          </p>
        )}
        {recentEntries.map((entry) => (
          <Link key={entry.id} href={`/dashboard/entries/${entry.id}`} className="flex items-center gap-4 border-t border-border py-4 hover:bg-muted">
            <span className={`h-8 w-1 rounded ${TYPES[entry.type]?.bar}`} />
            <span className="min-w-0 flex-1 font-semibold">{entry.title}</span>
            <span className={`text-sm font-semibold ${TYPES[entry.type]?.text}`}>{TYPES[entry.type]?.label}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
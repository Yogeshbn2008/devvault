// DASHBOARD STATS — a Server Component that reads real numbers from Supabase.
// It reads cookies (who is logged in), so page.tsx wraps it in <Suspense>.

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { reviewStreak } from "@/lib/streak";

const TYPE_ICONS: Record<string, string> = { ticket: "🎫", bug: "🐛", learning: "💡" };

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

  return (
    <>
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <StatCard label="Total Entries" value={total.count ?? 0} icon="📋" />
        <StatCard label="Tickets" value={tickets.count ?? 0} icon="🎫" />
        <StatCard label="Bugs Debugged" value={bugs.count ?? 0} icon="🐛" />
        <StatCard label="Concepts Learned" value={learnings.count ?? 0} icon="💡" />
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-3 mt-4">
        <StatCard
          label="Due for revision"
          value={due.count ?? 0}
          icon="🔄"
          href="/dashboard/revision"
        />
        <StatCard
          label="Need details"
          value={needsDetails.count ?? 0}
          icon="✏️"
          href="/dashboard/entries"
        />
        <StatCard label="Day review streak" value={streak} icon="🔥" />
      </div>

      <div className="mt-12">
        <h2 className="text-lg font-semibold mb-4">Recent Entries</h2>
        {recentEntries.length === 0 ? (
          <div className="rounded-xl border border-border p-12 text-center">
            <p className="text-muted-foreground">
              No entries yet. Start by recording your first ticket or learning.
            </p>
            <Link
              href="/dashboard/entries"
              className="inline-block mt-4 text-sm font-medium text-primary hover:underline"
            >
              Create your first entry →
            </Link>
          </div>
        ) : (
          <ul className="space-y-2">
            {recentEntries.map((entry) => (
              <li key={entry.id}>
                <Link
                  href={`/dashboard/entries/${entry.id}`}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 hover:bg-muted transition-colors"
                >
                  <span>{TYPE_ICONS[entry.type] ?? "📝"}</span>
                  <span className="flex-1 font-medium">{entry.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(entry.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

// Moved here from page.tsx. With href it becomes a clickable link.
function StatCard({
  label,
  value,
  icon,
  href,
}: {
  label: string;
  value: number;
  icon: string;
  href?: string; // "?" = optional prop
}) {
  const content = (
    <>
      <span className="text-2xl">{icon}</span>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </>
  );

  const className = "block rounded-xl border border-border bg-card p-6";

  return href ? (
    <Link href={href} className={`${className} hover:bg-muted transition-colors`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
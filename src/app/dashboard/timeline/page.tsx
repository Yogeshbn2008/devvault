import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { groupByMonth } from "@/lib/timeline";

async function Timeline() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("entries")
    .select("id, type, title, resume_worthy, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const months = groupByMonth(data ?? []);
  if (months.length === 0) return <p className="text-muted-foreground">No entries yet.</p>;

  return (
    <div className="space-y-8">
      {months.map((month) => (
        <section key={month.key} className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">{month.label}</h2>
          <p className="text-sm text-muted-foreground">
            Tickets: {month.counts.ticket} · Bugs: {month.counts.bug} · Learnings: {month.counts.learning}
          </p>
          <ul className="mt-4 space-y-2">
            {month.entries.map((e) => (
              <li key={e.id} className="text-sm">
                <span className="capitalize text-muted-foreground">{e.type}: </span>
                <Link href={`/dashboard/entries/${e.id}`} className="hover:underline">
                  {e.title}
                </Link>
                {e.resume_worthy && <span title="Resume-worthy"> ⭐</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function TimelinePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Timeline</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading...</p>}>
        <Timeline />
      </Suspense>
    </div>
  );
}
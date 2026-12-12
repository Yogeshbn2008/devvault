// ENTRIES LIST: a Server Component that reads from Supabase.
// It reads cookies (who is logged in), so the page wraps it in <Suspense>.

import { createClient } from "@/lib/supabase/server";
import type { Entry } from "@/lib/types";

const TYPE_STYLES = {
  ticket: { icon: "🎫", label: "Ticket" },
  bug: { icon: "🐛", label: "Bug" },
  learning: { icon: "💡", label: "Learning" },
};

export default async function EntriesList() {
  const supabase = await createClient();

  // SQL equivalent:
  //   SELECT id, type, ... FROM entries ORDER BY created_at DESC;
  // No "WHERE user_id = ..." needed — RLS adds that for us.
  const { data, error } = await supabase
    .from("entries")
    .select("id, type, title, what_happened, needs_details, resume_worthy, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="text-sm text-red-500">Could not load entries: {error.message}</p>;
  }

  const entries = (data ?? []) as Entry[];

  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-border border-dashed p-16 text-center">
        <div className="text-4xl mb-4">📝</div>
        <h3 className="text-lg font-semibold">No entries yet</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
          Use the form above to record your first ticket, bug or learning.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <li key={entry.id} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              {TYPE_STYLES[entry.type].icon} {TYPE_STYLES[entry.type].label}
            </span>
            <span>·</span>
            <span>
              {new Date(entry.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </span>
            {entry.needs_details && (
              <span className="ml-auto rounded-full bg-muted px-2 py-0.5">
                Needs details
              </span>
            )}
          </div>
          <h3 className="mt-2 font-medium">{entry.title}</h3>
          {entry.what_happened && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {entry.what_happened}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
// ENTRIES LIST: a Server Component that reads from Supabase.
// It reads cookies (who is logged in), so the page wraps it in <Suspense>.

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isEntryType, type EntryWithTags } from "@/lib/types";

const TYPE_STYLES = {
  ticket: { icon: "🎫", label: "Ticket" },
  bug: { icon: "🐛", label: "Bug" },
  learning: { icon: "💡", label: "Learning" },
};

type EntriesListProps = {
  searchParams: Promise<{ type?: string; tag?: string; q?: string }>;
};

export default async function EntriesList({ searchParams }: EntriesListProps) {
    const { type, tag, q } = await searchParams;
  const search = q?.trim();
  const activeTag = tag?.trim().toLowerCase();
  const supabase = await createClient();
    // tags(name) = "also fetch each entry's tags". Supabase sees that
  // entry_tags links entries ↔ tags and does the JOIN for us.
  // tag_filter:tags!inner(name) = a SECOND copy of the tags, used only to
  // filter. !inner makes it an INNER JOIN: entries without a match drop out.
  let columns: string =
    "id, type, title, what_happened, needs_details, resume_worthy, created_at, tags(name)";
  if (activeTag) {
    columns += ", tag_filter:tags!inner(name)";
  }

  // SQL equivalent:
  //   SELECT id, type, ... FROM entries ORDER BY created_at DESC;
  // No "WHERE user_id = ..." needed — RLS adds that for us.
    let query = supabase
    .from("entries")
        .select(columns)
    .order("created_at", { ascending: false });

  // ?tag=supabase → only entries that have that tag
  if (activeTag) {
        query = query.eq("tag_filter.name", activeTag);
  }

  // ?q=timeout → full-text search on the generated "search" column
  // SQL: WHERE search @@ websearch_to_tsquery('english', 'timeout')
  if (search) {
    query = query.textSearch("search", search, { type: "websearch", config: "english" });
  }

  // Only filter when the URL has a VALID type, e.g. ?type=bug
  // (anything else, like ?type=hello, just shows all entries)
  if (isEntryType(type)) {
    query = query.eq("type", type); // SQL: WHERE type = 'bug'
  }

  const { data, error } = await query;

  if (error) {
    return <p className="text-sm text-red-500">Could not load entries: {error.message}</p>;
  }

    // "as unknown as": Supabase can't work out the type of a select string built at
  // runtime, so we tell TypeScript the shape ourselves.
  const entries = (data ?? []) as unknown as EntryWithTags[];
   if (entries.length === 0 && search) {
    return (
      <div className="rounded-xl border border-border border-dashed p-16 text-center">
        <div className="text-4xl mb-4">🔍</div>
        <h3 className="text-lg font-semibold">No results for &ldquo;{search}&rdquo;</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
          Try a different word, or remove the type/tag filter.
        </p>
      </div>
    );
  }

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
                    <h3 className="mt-2 font-medium">
            <Link href={`/dashboard/entries/${entry.id}`} className="hover:underline">
              {entry.title}
            </Link>
          </h3>
          {entry.what_happened && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                            {entry.what_happened}
            </p>
          )}
          {entry.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {entry.tags
                .map((t) => t.name)
                .sort()
                .map((name) => (
                  <Link
                    key={name}
                    href={`/dashboard/entries?tag=${encodeURIComponent(name)}`}
                    className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    #{name}
                  </Link>
                ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
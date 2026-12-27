import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

const PAGE_SIZE = 1000;

// Supabase returns at most 1000 rows per request, so read in pages
async function readAll(supabase: Supabase, table: string, columns: string, order: string[]) {
  const rows: unknown[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    let query = supabase.from(table).select(columns);
    for (const column of order) query = query.order(column);

    const { data, error } = await query.range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);

    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
}

export async function GET() {
  const supabase = await createClient();

  // The proxy already guards /dashboard, but check again close to the data
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) {
    return new Response("Not logged in", { status: 401 });
  }

  // No user_id filters: RLS only returns your own rows
  const [entries, tags, entryTags, entryLinks, reviews] = await Promise.all([
    readAll(
      supabase,
      "entries",
      "id, type, title, what_happened, root_cause, solution, lesson, difficulty, needs_details, resume_worthy, interval_days, ease_factor, review_count, last_reviewed_at, next_review_at, created_at, updated_at",
      ["created_at", "id"]
    ),
    readAll(supabase, "tags", "id, name, created_at", ["id"]),
    readAll(supabase, "entry_tags", "entry_id, tag_id", ["entry_id", "tag_id"]),
    readAll(supabase, "entry_links", "source_id, target_id, relation, created_at", ["source_id", "target_id"]),
    readAll(supabase, "reviews", "id, entry_id, grade, new_interval_days, reviewed_at", ["id"]),
  ]);

  const exportedAt = new Date().toISOString();
  const body = JSON.stringify(
    { exportedAt, entries, tags, entryTags, entryLinks, reviews },
    null,
    2
  );

  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="devvault-export-${exportedAt.slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
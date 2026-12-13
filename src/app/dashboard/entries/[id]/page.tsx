// ENTRY DETAIL PAGE — URL: /dashboard/entries/<some-uuid>
// [id] in the folder name is a DYNAMIC SEGMENT: it matches any value,
// and Next.js hands that value to the page as params.id.
// (CodeTrack equivalent: React Router's /problems/:id + useParams)

import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { EntryDetail } from "@/lib/types";
import { updateEntry, deleteEntry } from "./actions";
import EditForm from "./edit-form";
import DeleteButton from "./delete-button";

type EntryPageProps = {
  params: Promise<{ id: string }>;
};

export default function EntryPage({ params }: EntryPageProps) {
  return (
    <div className="max-w-2xl">
      <Link
        href="/dashboard/entries"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back to entries
      </Link>

      <Suspense fallback={<p className="mt-6 text-sm text-muted-foreground">Loading entry...</p>}>
        <EntryDetailView params={params} />
      </Suspense>
    </div>
  );
}

async function EntryDetailView({ params }: EntryPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // SQL: SELECT * FROM entries WHERE id = '<id>'  (+ RLS: AND user_id = you)
  const { data, error } = await supabase
    .from("entries")
    .select(
            "id, type, title, what_happened, root_cause, solution, lesson, difficulty, needs_details, resume_worthy, created_at, tags(name)"
    )
    .eq("id", id)
    .maybeSingle(); // 0 rows → null instead of an error

  // Not found, not yours (RLS hides it), or a broken id in the URL → 404
  if (error || !data) {
    notFound();
  }

   const entry = data as EntryDetail & { tags: { name: string }[] };
  const tagNames = entry.tags.map((t) => t.name).sort();
  // bind() pre-fills the first argument (the id), so the form
  // only has to send the fields. The id never comes from the browser.
  const updateThisEntry = updateEntry.bind(null, entry.id);
  const deleteThisEntry = deleteEntry.bind(null, entry.id);

  return (
    <div className="mt-6">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{entry.type}</p>
      <h1 className="mt-1 text-2xl font-bold">{entry.title}</h1>
      {entry.what_happened && (
        <p className="mt-3 text-muted-foreground">{entry.what_happened}</p>
      )}

            <EditForm entry={entry} tagNames={tagNames} action={updateThisEntry} />
      <DeleteButton action={deleteThisEntry} />
    </div>
  );
}
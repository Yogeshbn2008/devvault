import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Match = { id: string; type: string; title: string };

export default async function SimilarEntries({ entryId }: { entryId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("similar_entries", { p_entry_id: entryId });
  const matches = (data ?? []) as Match[];

  // This is an extra, so a failure shouldn't break the whole page
  if (error || matches.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Have you seen this before?</h2>
      <ul className="mt-2 space-y-2">
        {matches.map((m) => (
          <li key={m.id} className="text-sm">
            <span className="text-muted-foreground capitalize">{m.type}: </span>
            <Link href={`/dashboard/entries/${m.id}`} className="hover:underline">
              {m.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
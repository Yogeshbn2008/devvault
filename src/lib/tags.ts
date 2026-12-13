// TAG HELPERS — shared by quick capture and the edit form.

import type { createClient } from "@/lib/supabase/server";

// The type of our server Supabase client, taken from the function itself
type Supabase = Awaited<ReturnType<typeof createClient>>;

const MAX_TAGS = 10;

// " JWT, auth ,, Auth " → ["jwt", "auth"]
export function parseTags(raw: FormDataEntryValue | null): string[] {
  const names = String(raw ?? "")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter((name) => name.length >= 1 && name.length <= 30);

  // new Set() removes duplicates ("auth" typed twice)
  return [...new Set(names)].slice(0, MAX_TAGS);
}

// Replace ALL tags of one entry with `names`.
// Returns an error message, or null if everything worked.
export async function setEntryTags(
  supabase: Supabase,
  entryId: string,
  names: string[]
): Promise<string | null> {
  // 1. Make sure every tag exists.
  //    SQL: INSERT INTO tags (name) VALUES (...) ON CONFLICT (user_id, name) DO NOTHING
  if (names.length > 0) {
    const { error } = await supabase
      .from("tags")
      .upsert(
        names.map((name) => ({ name })),
        { onConflict: "user_id,name", ignoreDuplicates: true }
      );
    if (error) return error.message;
  }

  // 2. Remove the entry's old links (RLS: only links on MY entries)
  const { error: deleteError } = await supabase
    .from("entry_tags")
    .delete()
    .eq("entry_id", entryId);
  if (deleteError) return deleteError.message;

  if (names.length === 0) return null;

  // 3. Look up the ids of the tags we need (RLS: only MY tags)
  const { data: tags, error: selectError } = await supabase
    .from("tags")
    .select("id")
    .in("name", names); // SQL: WHERE name IN ('jwt', 'auth')
  if (selectError) return selectError.message;

  // 4. Link them: one entry_tags row per tag
  const { error: linkError } = await supabase
    .from("entry_tags")
    .insert(tags.map((tag) => ({ entry_id: entryId, tag_id: tag.id })));
  if (linkError) return linkError.message;

  return null;
}
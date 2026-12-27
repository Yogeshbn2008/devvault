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
  // One RPC = one transaction: old links are removed and new ones added together
  const { error } = await supabase.rpc("set_entry_tags", {
    p_entry_id: entryId,
    p_names: names,
  });

  return error ? error.message : null;
}
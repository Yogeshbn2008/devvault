"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseTags, setEntryTags } from "@/lib/tags";

export type UpdateState = {
  error: string | null;
  saved: boolean;
};

// Turns an empty textbox into NULL in the database
function clean(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();
  return text === "" ? null : text;
}

export async function updateEntry(
  id: string, // pre-filled with bind() on the page
  _prevState: UpdateState,
  formData: FormData
): Promise<UpdateState> {
  const rootCause = clean(formData.get("root_cause"));
  const solution = clean(formData.get("solution"));
  const lesson = clean(formData.get("lesson"));

  const difficultyRaw = clean(formData.get("difficulty"));
  const difficulty = difficultyRaw ? Number(difficultyRaw) : null;
  if (difficulty !== null && (difficulty < 1 || difficulty > 5)) {
    return { error: "Difficulty must be between 1 and 5.", saved: false };
  }

  // A checkbox sends "on" when ticked and nothing when not
  const resumeWorthy = formData.get("resume_worthy") === "on";

  const supabase = await createClient();
  const { error } = await supabase
    .from("entries")
    .update({
      root_cause: rootCause,
      solution,
      lesson,
      difficulty,
      resume_worthy: resumeWorthy,
      // The entry is "complete" once it has a root cause and a lesson
      needs_details: !(rootCause && lesson),
    })
    .eq("id", id); // RLS also makes sure it's YOUR entry

    if (error) {
    return { error: error.message, saved: false };
  }

  // Replace this entry's tags with whatever is in the Tags box now
  const tagError = await setEntryTags(supabase, id, parseTags(formData.get("tags")));
  if (tagError) {
    return { error: `Details saved, but tags failed: ${tagError}`, saved: false };
  }

  refresh();
  return { error: null, saved: true };
}

export async function deleteEntry(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("entries").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  // Entry is gone, so its page can't be shown anymore: go back to the list
  redirect("/dashboard/entries");
}
"use server";

// SERVER ACTION: a function that runs on the server,
// but you can call it straight from a form — no API route needed.
// In CodeTrack this would have been: axios.post("/api/problems") + an Express route.

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CaptureState = {
  error: string | null;
  success: boolean;
};

const ENTRY_TYPES = ["ticket", "bug", "learning"];

export async function createEntry(
  _prevState: CaptureState,
  formData: FormData
): Promise<CaptureState> {
  // 1. Read the form fields (the "name" attribute of each input)
  const type = String(formData.get("type") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const whatHappened = String(formData.get("what_happened") ?? "").trim();

  // 2. Validate on the server — never trust the browser
  if (!ENTRY_TYPES.includes(type)) {
    return { error: "Pick ticket, bug or learning.", success: false };
  }
  if (!title) {
    return { error: "Title is required.", success: false };
  }
  if (title.length > 200) {
    return { error: "Title must be 200 characters or less.", success: false };
  }

  // 3. Insert. No user_id here: the column defaults to auth.uid(),
  //    and RLS rejects the row if it doesn't belong to the logged-in user.
  const supabase = await createClient();
  const { error } = await supabase.from("entries").insert({
    type,
    title,
    what_happened: whatHappened || null,
  });

  if (error) {
    return { error: error.message, success: false };
  }

  // 4. Re-render the page so the new entry shows up in the list
  refresh();
  return { error: null, success: true };
}
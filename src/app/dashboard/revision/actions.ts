"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { nextReview, type Grade } from "@/lib/sm2";

const GRADES = ["again", "hard", "good", "easy"];

export async function reviewEntry(id: string, grade: Grade) {
  // The grade comes from a button in the browser → never trust it blindly
  if (!GRADES.includes(grade)) {
    throw new Error("Invalid grade");
  }

  const supabase = await createClient();

  // 1. Read the entry's current SM-2 state (RLS: only YOUR entry)
  const { data: entry, error: readError } = await supabase
    .from("entries")
    .select("interval_days, ease_factor, review_count")
    .eq("id", id)
    .single();
  if (readError) throw new Error(readError.message);

  // 2. Your pure function does the maths
  const result = nextReview(
    {
      intervalDays: entry.interval_days,
      easeFactor: Number(entry.ease_factor),
      reviewCount: entry.review_count,
    },
    grade
  );

  // 3. Save the new state on the entry
  const { error: updateError } = await supabase
    .from("entries")
    .update({
      interval_days: result.intervalDays,
      ease_factor: result.easeFactor,
      review_count: result.reviewCount,
      last_reviewed_at: new Date().toISOString(),
      next_review_at: result.nextReviewAt.toISOString(),
    })
    .eq("id", id);
  if (updateError) throw new Error(updateError.message);

  // 4. Add a row to the review history (append-only table)
  const { error: insertError } = await supabase.from("reviews").insert({
    entry_id: id,
    grade,
    new_interval_days: result.intervalDays,
  });
  if (insertError) throw new Error(insertError.message);

  // 5. Re-render the page → the next due entry appears
  refresh();
}

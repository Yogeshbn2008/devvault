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

  // 3. Save the new state AND the history row in one transaction
  const { error: saveError } = await supabase.rpc("save_review", {
    p_entry_id: id,
    p_grade: grade,
    p_interval_days: result.intervalDays,
    p_ease_factor: result.easeFactor,
    p_review_count: result.reviewCount,
    p_next_review_at: result.nextReviewAt.toISOString(),
  });
  const { data: auth } = await supabase.auth.getClaims();
  if (saveError && auth?.claims?.email !== process.env.DEMO_EMAIL) {
    throw new Error(saveError.message);
  }

  // 4. Re-render the page → the next due entry appears
  refresh();
}

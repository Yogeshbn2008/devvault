"use client";

// ONE REVISION CARD: question side → "Reveal" → answer side + grade buttons.

import { useState, useTransition } from "react";
import { nextReview, type Grade } from "@/lib/sm2";

type ReviewEntry = {
  id: string;
  type: string;
  title: string;
  what_happened: string | null;
  root_cause: string | null;
  solution: string | null;
  lesson: string | null;
  interval_days: number;
  ease_factor: number;
  review_count: number;
};

type ReviewCardProps = {
  entry: ReviewEntry;
  dueCount: number;
  action: (grade: Grade) => Promise<void>; // reviewEntry, bound to this entry's id
};

const GRADE_BUTTONS: { grade: Grade; label: string; className: string }[] = [
  { grade: "again", label: "Again", className: "border-red-300 hover:bg-red-50 dark:hover:bg-red-950" },
  { grade: "hard", label: "Hard", className: "border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950" },
  { grade: "good", label: "Good", className: "border-green-300 hover:bg-green-50 dark:hover:bg-green-950" },
  { grade: "easy", label: "Easy", className: "border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950" },
];

export default function ReviewCard({ entry, dueCount, action }: ReviewCardProps) {
  const [revealed, setRevealed] = useState(false);
  const [pending, startTransition] = useTransition();

  // The same pure function runs here in the browser, just to PREVIEW
  // what each button would do ("Good → 3d"). The real save happens on the server.
  const state = {
    intervalDays: entry.interval_days,
    easeFactor: Number(entry.ease_factor),
    reviewCount: entry.review_count,
  };

  return (
    <div className="mt-8 rounded-xl border border-border bg-card p-6">
      <p className="text-xs text-muted-foreground">
        {dueCount} due · {entry.type} · reviewed {entry.review_count} time
        {entry.review_count === 1 ? "" : "s"}
      </p>
      <h2 className="mt-2 text-xl font-semibold">{entry.title}</h2>
      {entry.what_happened && (
        <p className="mt-2 text-muted-foreground">{entry.what_happened}</p>
      )}

      {!revealed ? (
        <div className="mt-8">
          <p className="text-sm">
            🎤 <strong>Explain it out loud first</strong>, like in an interview: what was the
            root cause, how did you fix it, and what did you learn?
          </p>
          <button
            onClick={() => setRevealed(true)}
            className="mt-4 px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
          >
            Reveal my notes
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {entry.root_cause && (
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">Root cause</p>
              <p className="mt-1">{entry.root_cause}</p>
            </div>
          )}
          {entry.solution && (
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">Fix</p>
              <p className="mt-1">{entry.solution}</p>
            </div>
          )}
          {entry.lesson && (
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">Lesson</p>
              <p className="mt-1">{entry.lesson}</p>
            </div>
          )}

          <p className="pt-4 text-sm font-medium">How well did you remember it?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GRADE_BUTTONS.map(({ grade, label, className }) => (
              <button
                key={grade}
                disabled={pending}
                onClick={() => startTransition(() => action(grade))}
                className={`rounded-lg border px-3 py-2 text-sm transition-colors disabled:opacity-50 ${className}`}
              >
                <span className="font-medium">{label}</span>
                <span className="block text-xs text-muted-foreground">
                  {nextReview(state, grade).intervalDays}d
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
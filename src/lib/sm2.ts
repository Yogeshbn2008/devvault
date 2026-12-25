// SM-2 SPACED REPETITION — ported from CodeTrack (routes/problems.js, PATCH /:id/revise)
//
// A PURE FUNCTION: same input → same output, no database, no side effects.
// That makes it the easiest kind of code to unit test.

export type Grade = "again" | "hard" | "good" | "easy";

export type Sm2State = {
  intervalDays: number; // days until the next review
  easeFactor: number; // how "easy" this entry is for you (1.30 – 3.50)
  reviewCount: number; // how many times you've reviewed it
};

export type Sm2Result = Sm2State & {
  nextReviewAt: Date;
};

const MIN_EASE = 1.3;
const MAX_EASE = 3.5;
const DAY_MS = 24 * 60 * 60 * 1000;

export function nextReview(state: Sm2State, grade: Grade, now: Date = new Date()): Sm2Result {
  let interval = state.intervalDays;
  let ease = state.easeFactor;

  switch (grade) {
    case "again": // forgot it → see it again tomorrow, and it gets "harder"
      interval = 1;
      ease = Math.max(MIN_EASE, ease - 0.2);
      break;
    case "hard": // remembered with difficulty → grow the interval a little
      interval = Math.max(2, Math.round(interval * 1.2));
      ease = Math.max(MIN_EASE, ease - 0.15);
      break;
    case "good": // remembered → multiply by the ease factor
      interval = Math.max(3, Math.round(interval * ease));
      break;
    case "easy": // remembered instantly → bigger jump, and it gets "easier"
      interval = Math.max(5, Math.round(interval * ease * 1.3));
      ease = Math.min(MAX_EASE, ease + 0.15);
      break;
  }

  return {
    intervalDays: interval,
    easeFactor: Number(ease.toFixed(2)), // the database column is numeric(3,2)
    reviewCount: state.reviewCount + 1,
    nextReviewAt: new Date(now.getTime() + interval * DAY_MS),
  };
}
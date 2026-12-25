// REVIEW STREAK — how many days in a row you've done at least one review.
// A pure function again: list of timestamps in → number out. Easy to test.

const DAY_MS = 24 * 60 * 60 * 1000;

// Both DevVault users are in India, so "today" means today in IST.
// (A multi-country app would store each user's time zone instead.)
const TIME_ZONE = "Asia/Kolkata";

// A Date → "2026-12-25" in the given time zone ("en-CA" formats dates as YYYY-MM-DD)
export function dayKey(date: Date, timeZone: string = TIME_ZONE): string {
  return date.toLocaleDateString("en-CA", { timeZone });
}

export function reviewStreak(
  reviewedAt: string[],
  now: Date = new Date(),
  timeZone: string = TIME_ZONE
): number {
  // A Set keeps each day once, however many reviews you did that day
  const days = new Set(reviewedAt.map((t) => dayKey(new Date(t), timeZone)));

  let cursor = now;
  // The streak is still alive if you reviewed today OR yesterday
  // (today isn't over yet, so not having reviewed today doesn't break it)
  if (!days.has(dayKey(cursor, timeZone))) {
    cursor = new Date(cursor.getTime() - DAY_MS);
  }

  let streak = 0;
  while (days.has(dayKey(cursor, timeZone))) {
    streak++;
    cursor = new Date(cursor.getTime() - DAY_MS); // step back one day
  }
  return streak;
}
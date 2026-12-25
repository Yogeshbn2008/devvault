import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewStreak, dayKey } from "./streak.ts";

// 25 Dec 2026, 6 PM in India (12:30 UTC)
const NOW = new Date("2026-12-25T12:30:00Z");

test("no reviews → streak 0", () => {
  assert.equal(reviewStreak([], NOW), 0);
});

test("reviewed only today → 1", () => {
  assert.equal(reviewStreak(["2026-12-25T05:00:00Z"], NOW), 1);
});

test("today, yesterday and the day before → 3", () => {
  const reviews = ["2026-12-25T05:00:00Z", "2026-12-24T05:00:00Z", "2026-12-23T05:00:00Z"];
  assert.equal(reviewStreak(reviews, NOW), 3);
});

test("not reviewed today yet, but yesterday → streak still alive", () => {
  const reviews = ["2026-12-24T05:00:00Z", "2026-12-23T05:00:00Z"];
  assert.equal(reviewStreak(reviews, NOW), 2);
});

test("a missed day breaks the streak", () => {
  // 25th and 23rd, but nothing on the 24th
  const reviews = ["2026-12-25T05:00:00Z", "2026-12-23T05:00:00Z"];
  assert.equal(reviewStreak(reviews, NOW), 1);
});

test("several reviews on the same day count once", () => {
  const reviews = ["2026-12-25T03:00:00Z", "2026-12-25T06:00:00Z", "2026-12-25T09:00:00Z"];
  assert.equal(reviewStreak(reviews, NOW), 1);
});

test("days follow India time, not UTC", () => {
  // 20:00 UTC on 31 Dec is already 1:30 AM on 1 Jan in India
  assert.equal(dayKey(new Date("2026-12-31T20:00:00Z")), "2027-01-01");
});
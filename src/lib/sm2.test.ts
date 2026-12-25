// UNIT TESTS for sm2.ts, using Node's built-in test runner (no extra packages).
// Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { nextReview, type Sm2State } from "./sm2.ts";

// A brand-new entry, as the database creates it
const fresh: Sm2State = { intervalDays: 1, easeFactor: 2.5, reviewCount: 0 };
const NOW = new Date("2027-01-01T10:00:00Z");

test("good on a new entry: 1 day → 3 days", () => {
  const r = nextReview(fresh, "good", NOW);
  assert.equal(r.intervalDays, 3);
  assert.equal(r.easeFactor, 2.5);
  assert.equal(r.reviewCount, 1);
});

test("good, good, good grows 3 → 8 → 20 days", () => {
  const r1 = nextReview(fresh, "good", NOW);
  const r2 = nextReview(r1, "good", NOW);
  const r3 = nextReview(r2, "good", NOW);
  assert.deepEqual([r1.intervalDays, r2.intervalDays, r3.intervalDays], [3, 8, 20]);
});

test("again resets to 1 day and lowers ease by 0.2", () => {
  const r = nextReview({ intervalDays: 20, easeFactor: 2.5, reviewCount: 3 }, "again", NOW);
  assert.equal(r.intervalDays, 1);
  assert.equal(r.easeFactor, 2.3);
});

test("ease never drops below 1.30", () => {
  const r = nextReview({ intervalDays: 5, easeFactor: 1.4, reviewCount: 2 }, "again", NOW);
  assert.equal(r.easeFactor, 1.3);
});

test("easy jumps further and raises ease, capped at 3.50", () => {
  const r = nextReview(fresh, "easy", NOW);
  assert.equal(r.intervalDays, 5);
  assert.equal(r.easeFactor, 2.65);

  const capped = nextReview({ intervalDays: 10, easeFactor: 3.45, reviewCount: 5 }, "easy", NOW);
  assert.equal(capped.easeFactor, 3.5);
});

test("hard gives at least 2 days and lowers ease by 0.15", () => {
  const r = nextReview(fresh, "hard", NOW);
  assert.equal(r.intervalDays, 2);
  assert.equal(r.easeFactor, 2.35);
});

test("nextReviewAt is exactly intervalDays after now", () => {
  const r = nextReview(fresh, "good", NOW);
  assert.equal(r.nextReviewAt.toISOString(), "2027-01-04T10:00:00.000Z");
});

test("does not change the object you pass in", () => {
  const before = { ...fresh };
  nextReview(fresh, "easy", NOW);
  assert.deepEqual(fresh, before);
});
import { test } from "node:test";
import assert from "node:assert/strict";
import { groupByMonth } from "./timeline.ts";

const entry = (id: string, type: string, created_at: string) => ({
  id, type, title: id, resume_worthy: false, created_at,
});

test("uses the IST month, not the UTC month", () => {
  // 19:30 UTC on 28 Feb is 01:00 IST on 1 March
  const [month] = groupByMonth([entry("a", "bug", "2027-02-28T19:30:00Z")]);
  assert.equal(month.label, "March 2027");
});

test("groups by month, counts types and keeps the order", () => {
  const months = groupByMonth([
    entry("c", "bug", "2027-03-10T10:00:00Z"),
    entry("b", "ticket", "2027-03-02T10:00:00Z"),
    entry("a", "bug", "2027-02-05T10:00:00Z"),
  ]);
  assert.deepEqual(months.map((m) => m.label), ["March 2027", "February 2027"]);
  assert.deepEqual(months[0].counts, { ticket: 1, bug: 1, learning: 0 });
});

test("returns nothing for no entries", () => {
  assert.deepEqual(groupByMonth([]), []);
});
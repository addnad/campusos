import assert from "node:assert/strict";
import { test } from "node:test";
import { groupTimelineDeadlines } from "../src/modules/academics/timeline-deadlines.ts";

// Use explicit WAT instants so the same cases run in any host timezone.
const now = new Date("2026-12-21T12:00:00+01:00");
const deadline = (id, at, state = "PENDING") => ({ id, at, state });

test("overdue deadlines stay in the timeline but are not due tonight", () => {
  const yesterday = deadline("yesterday", new Date("2026-12-20T18:00:00.000+01:00"));
  const thisMorning = deadline("this morning", new Date("2026-12-21T09:00:00.000+01:00"));
  const tonight = deadline("tonight", new Date("2026-12-21T19:00:00.000+01:00"));
  const tomorrow = deadline("tomorrow", new Date("2026-12-22T09:00:00.000+01:00"));

  assert.deepEqual(groupTimelineDeadlines([yesterday, thisMorning, tonight, tomorrow], now), {
    throughToday: [yesterday, thisMorning, tonight],
    upcoming: [tomorrow],
    dueToday: 1,
    overdue: 2,
  });
});

test("the current instant and end of today are included; midnight starts tomorrow", () => {
  const dueNow = deadline("now", new Date(now));
  const lastMillisecond = deadline("end of today", new Date("2026-12-21T23:59:59.999+01:00"));
  const midnight = deadline("midnight", new Date("2026-12-22T00:00:00.000+01:00"));

  assert.deepEqual(groupTimelineDeadlines([dueNow, lastMillisecond, midnight], now), {
    throughToday: [dueNow, lastMillisecond],
    upcoming: [midnight],
    dueToday: 2,
    overdue: 0,
  });
});

test("completed and dismissed deadlines do not appear or count", () => {
  const completed = deadline("completed", new Date("2026-12-21T09:00:00.000+01:00"), "DONE");
  const dismissed = deadline("dismissed", new Date("2026-12-21T19:00:00.000+01:00"), "DISMISSED");
  const completedTomorrow = deadline("completed tomorrow", new Date("2026-12-22T09:00:00.000+01:00"), "DONE");

  assert.deepEqual(groupTimelineDeadlines([completed, dismissed, completedTomorrow], now), {
    throughToday: [],
    upcoming: [],
    dueToday: 0,
    overdue: 0,
  });
});

test("the deadline buckets roll over at Lagos midnight, not UTC midnight", () => {
  const beforeMidnight = deadline("before midnight", new Date("2026-12-21T22:59:59.999Z"));
  const atMidnight = deadline("at midnight", new Date("2026-12-21T23:00:00.000Z"));
  const pending = [beforeMidnight, atMidnight];

  assert.deepEqual(groupTimelineDeadlines(pending, new Date("2026-12-21T22:59:00Z")), {
    throughToday: [beforeMidnight], upcoming: [atMidnight], dueToday: 1, overdue: 0,
  });
  assert.deepEqual(groupTimelineDeadlines(pending, atMidnight.at), {
    throughToday: pending, upcoming: [], dueToday: 1, overdue: 1,
  });
});

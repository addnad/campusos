import assert from "node:assert/strict";
import { test } from "node:test";
import { groupTimelineDeadlines } from "../src/modules/academics/timeline-deadlines.ts";

// Use local components, matching the timeline's current calendar-day semantics.
const now = new Date(2026, 11, 21, 12);
const deadline = (id, at, state = "PENDING") => ({ id, at, state });

test("overdue deadlines stay in the timeline but are not due tonight", () => {
  const yesterday = deadline("yesterday", new Date(2026, 11, 20, 18));
  const thisMorning = deadline("this morning", new Date(2026, 11, 21, 9));
  const tonight = deadline("tonight", new Date(2026, 11, 21, 19));
  const tomorrow = deadline("tomorrow", new Date(2026, 11, 22, 9));

  assert.deepEqual(groupTimelineDeadlines([yesterday, thisMorning, tonight, tomorrow], now), {
    throughToday: [yesterday, thisMorning, tonight],
    upcoming: [tomorrow],
    dueToday: 1,
    overdue: 2,
  });
});

test("the current instant and end of today are included; midnight starts tomorrow", () => {
  const dueNow = deadline("now", new Date(now));
  const lastMillisecond = deadline("end of today", new Date(2026, 11, 21, 23, 59, 59, 999));
  const midnight = deadline("midnight", new Date(2026, 11, 22));

  assert.deepEqual(groupTimelineDeadlines([dueNow, lastMillisecond, midnight], now), {
    throughToday: [dueNow, lastMillisecond],
    upcoming: [midnight],
    dueToday: 2,
    overdue: 0,
  });
});

test("completed and dismissed deadlines do not appear or count", () => {
  const completed = deadline("completed", new Date(2026, 11, 21, 9), "DONE");
  const dismissed = deadline("dismissed", new Date(2026, 11, 21, 19), "DISMISSED");
  const completedTomorrow = deadline("completed tomorrow", new Date(2026, 11, 22, 9), "DONE");

  assert.deepEqual(groupTimelineDeadlines([completed, dismissed, completedTomorrow], now), {
    throughToday: [],
    upcoming: [],
    dueToday: 0,
    overdue: 0,
  });
});

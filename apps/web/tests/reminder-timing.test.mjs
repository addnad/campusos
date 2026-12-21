import assert from "node:assert/strict";
import { test } from "node:test";
import { classReminderWindows, deadlineReminderWindow } from "../src/modules/notifications/reminder-timing.mjs";

const windows = (utc) => classReminderWindows(new Date(utc));

test("an 08:00 Lagos class is eligible at 07:30 Lagos, not 07:30 UTC", () => {
  const [window] = windows("2026-12-21T06:30:00Z");
  assert.equal(window.weekday, 1);
  assert.equal(window.day, "2026-12-21");
  assert.deepEqual(window.startsAt, { gte: 465, lt: 495 });
  assert.equal(window.minutesUntil(480), 30);
  assert.ok(windows("2026-12-21T07:30:00Z")[0].startsAt.gte > 480);
});

test("the class window splits at Lagos midnight and repeats claim the same class day", () => {
  const [sunday, monday] = windows("2026-12-20T22:30:00Z");
  assert.deepEqual([sunday.weekday, sunday.day, sunday.startsAt], [7, "2026-12-20", { gte: 1425, lt: 1440 }]);
  assert.deepEqual([monday.weekday, monday.day, monday.startsAt], [1, "2026-12-21", { gte: 0, lt: 15 }]);
  assert.equal(monday.minutesUntil(0), 30);

  const [beforeMidnight] = windows("2026-12-20T22:55:00Z");
  const [afterMidnight] = windows("2026-12-20T23:10:00Z");
  assert.equal(beforeMidnight.day, monday.day);
  assert.equal(afterMidnight.day, monday.day);
  assert.deepEqual(beforeMidnight.startsAt, { gte: 10, lt: 40 });
  assert.deepEqual(afterMidnight.startsAt, { gte: 25, lt: 55 });
  assert.equal(beforeMidnight.minutesUntil(30), 35);
  assert.equal(afterMidnight.minutesUntil(30), 20);
});

test("the window excludes its upper bound even when it is Lagos midnight", () => {
  const result = windows("2026-12-20T22:15:00Z");
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].startsAt, { gte: 1410, lt: 1440 });
});

test("the deadline window opens at 06:00 Lagos and ends just before Lagos midnight", () => {
  assert.equal(deadlineReminderWindow(new Date("2026-12-21T04:59:59.999Z")), null);
  const start = new Date("2026-12-21T05:00:00.000Z");
  const last = new Date("2026-12-21T22:59:59.999Z");
  const day = "2026-12-21";
  assert.deepEqual(deadlineReminderWindow(start), { day, dueAt: { gte: start, lte: last } });
  assert.deepEqual(deadlineReminderWindow(last), { day, dueAt: { gte: last, lte: last } });
  assert.equal(deadlineReminderWindow(new Date("2026-12-21T23:00:00.000Z")), null);
});

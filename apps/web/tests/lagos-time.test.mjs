import assert from "node:assert/strict";
import { test } from "node:test";
import {
  atLagosTime, lagosClockTime, lagosEndOfDay, lagosWeekday, sameLagosDay,
} from "../src/modules/academics/lagos-time.mjs";

test("an 08:00 Lagos class is at 07:00 UTC and displays as 08:00", () => {
  // It is already Monday in Lagos, even though the UTC date is still Sunday.
  const earlyMonday = new Date("2026-12-20T23:30:00Z");
  const mondayClass = atLagosTime(earlyMonday, 8 * 60);
  assert.equal(lagosWeekday(earlyMonday), 1);
  assert.equal(mondayClass.toISOString(), "2026-12-21T07:00:00.000Z");
  assert.equal(lagosClockTime(mondayClass), "08:00");
  assert.equal(sameLagosDay(earlyMonday, mondayClass), true);
  assert.equal(atLagosTime(earlyMonday, 8 * 60, 1).toISOString(), "2026-12-22T07:00:00.000Z");
});

test("Lagos midnight crosses the weekday and month independently of UTC", () => {
  const before = new Date("2026-01-31T22:59:59.999Z");
  const after = new Date("2026-01-31T23:00:00.000Z");
  assert.equal(lagosWeekday(before), 6);
  assert.equal(lagosWeekday(after), 7);
  assert.equal(lagosEndOfDay(before).getTime(), before.getTime());
  assert.equal(atLagosTime(before, 0, 1).getTime(), after.getTime());
  assert.equal(sameLagosDay(before, after), false);
});

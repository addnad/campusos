import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAssessmentDeadline, parseAssessmentDeadline } from "../src/modules/academics/assessment-deadline.mjs";
import { lagosCalendarDaysBetween } from "../src/modules/academics/lagos-time.mjs";

test("the deadline form saves and displays the intended Lagos time", () => {
  const deadline = parseAssessmentDeadline("2026-12-21", "08:30");
  assert.equal(deadline.toISOString(), "2026-12-21T07:30:00.000Z");
  assert.match(formatAssessmentDeadline(deadline), /21 Dec.*08:30/);
});

test("a blank time defaults to 23:59 Lagos and midnight saves on the previous UTC date", () => {
  const defaultDeadline = parseAssessmentDeadline("2026-12-21", "");
  assert.equal(defaultDeadline.toISOString(), "2026-12-21T22:59:00.000Z");
  const midnight = parseAssessmentDeadline("2026-12-21", "00:00");
  assert.equal(midnight.toISOString(), "2026-12-20T23:00:00.000Z");
  assert.match(formatAssessmentDeadline(midnight), /21 Dec.*00:00/);
  assert.equal(lagosCalendarDaysBetween(new Date("2026-12-20T22:59:59Z"), midnight), 1);
  assert.equal(lagosCalendarDaysBetween(midnight, defaultDeadline), 0);
});

test("impossible dates and times are rejected rather than silently rolled over", () => {
  for (const date of ["", "2026-02-29", "2026-04-31", "2026-13-01", "2026-2-01", "0000-01-01"])
    assert.equal(parseAssessmentDeadline(date, "08:30"), null);
  for (const time of ["24:00", "12:60", "9:30", "10:00Z"])
    assert.equal(parseAssessmentDeadline("2026-12-21", time), null);
  assert.equal(parseAssessmentDeadline("2028-02-29", "08:30").toISOString(), "2028-02-29T07:30:00.000Z");
});

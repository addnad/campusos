import { atLagosTime, lagosDateKey, lagosEndOfDay, lagosWeekday } from "../academics/lagos-time.mjs";

const MINUTE_MS = 60_000;
const MINUTES_PER_DAY = 24 * 60;

/** Select classes starting 15–45 minutes from the current Lagos clock minute.
 * @param {Date} now
 */
export function classReminderWindows(now) {
  const minute = Math.floor((now.getTime() - atLagosTime(now, 0).getTime()) / MINUTE_MS);
  const from = minute + 15;
  const to = minute + 45;

  return [0, 1].flatMap((daysAhead) => {
    const offset = daysAhead * MINUTES_PER_DAY;
    const gte = Math.max(0, from - offset);
    const lt = Math.min(MINUTES_PER_DAY, to - offset);
    if (gte >= lt) return [];

    const classDay = atLagosTime(now, 0, daysAhead);
    return [{
      weekday: lagosWeekday(classDay),
      startsAt: { gte, lt },
      // Use the class date, not the run date, to dedupe across midnight.
      day: lagosDateKey(classDay),
      /** @param {number} startsAt */
      minutesUntil: (startsAt) => offset + startsAt - minute,
    }];
  });
}

/** Deadline reminders are eligible from 06:00 through the end of the campus day.
 * @param {Date} now
 */
export function deadlineReminderWindow(now) {
  if (now < atLagosTime(now, 6 * 60)) return null;
  return { day: lagosDateKey(now), dueAt: { gte: now, lte: lagosEndOfDay(now) } };
}

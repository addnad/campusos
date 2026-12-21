export const LAGOS_TIME_ZONE = "Africa/Lagos";

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
// Current Nigerian academic calendars use WAT (UTC+01:00) year-round.
const WAT_OFFSET_MS = 60 * MINUTE_MS;

/** @param {Date} at */
function dayNumber(at) {
  return Math.floor((at.getTime() + WAT_OFFSET_MS) / DAY_MS);
}

/** Convert Lagos wall-clock minutes on a campus day into a real instant.
 * @param {Date} day
 * @param {number} minutes
 * @param {number} [daysAhead]
 */
export function atLagosTime(day, minutes, daysAhead = 0) {
  return new Date((dayNumber(day) + daysAhead) * DAY_MS - WAT_OFFSET_MS + minutes * MINUTE_MS);
}

/** Local YYYY-MM-DD key, independent of the host clock. @param {Date} day */
export function lagosDateKey(day) {
  return new Date(dayNumber(day) * DAY_MS).toISOString().slice(0, 10);
}

/** Monday is 1, Sunday is 7. @param {Date} day */
export function lagosWeekday(day) {
  return new Date(dayNumber(day) * DAY_MS).getUTCDay() || 7;
}

/** @param {Date} day */
export function lagosEndOfDay(day) {
  return new Date(atLagosTime(day, 0, 1).getTime() - 1);
}

/** @param {Date} a @param {Date} b */
export function sameLagosDay(a, b) {
  return lagosCalendarDaysBetween(a, b) === 0;
}

/** @param {Date} from @param {Date} to */
export function lagosCalendarDaysBetween(from, to) {
  return dayNumber(to) - dayNumber(from);
}

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: LAGOS_TIME_ZONE, hour: "2-digit", minute: "2-digit",
});

/** @param {Date} at */
export function lagosClockTime(at) {
  return clock.format(at);
}

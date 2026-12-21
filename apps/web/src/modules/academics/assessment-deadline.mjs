import { atLagosTime, LAGOS_TIME_ZONE } from "./lagos-time.mjs";

/** Convert the form's date and time to an instant; blank time means end of day.
 * @param {string} date
 * @param {string} time
 */
export function parseAssessmentDeadline(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000-")) return null;
  // UTC midnight here is 01:00 on the same campus date, not the due time.
  const day = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return null;

  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time || "23:59");
  if (!match) return null;
  return atLagosTime(day, Number(match[1]) * 60 + Number(match[2]));
}

const dateAndTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: LAGOS_TIME_ZONE, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
});

/** @param {Date} at */
export function formatAssessmentDeadline(at) {
  return dateAndTime.format(at);
}

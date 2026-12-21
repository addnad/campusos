import type { TaskState } from "@/generated/prisma/client";
import { lagosEndOfDay } from "./lagos-time.mjs";

type Deadline = { at: Date; state: TaskState };

export function groupTimelineDeadlines<T extends Deadline>(deadlines: readonly T[], now: Date) {
  const endOfDay = lagosEndOfDay(now);

  const throughToday: T[] = [];
  const upcoming: T[] = [];
  let dueToday = 0;
  let overdue = 0;

  for (const deadline of deadlines) {
    if (deadline.state !== "PENDING") continue;

    if (deadline.at > endOfDay) {
      upcoming.push(deadline);
    } else {
      // Keep overdue deadlines visible in the timeline without counting them twice.
      throughToday.push(deadline);
      if (deadline.at < now) overdue++;
      else dueToday++;
    }
  }

  return { throughToday, upcoming, dueToday, overdue };
}

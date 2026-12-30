import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EnrolmentStatus, TaskState } from "@/generated/prisma/client";
import { notify } from "@/modules/notifications/push";
import { classReminderWindows, deadlineReminderWindow } from "@/modules/notifications/reminder-timing.mjs";

export const maxDuration = 60;

/// Runs every 15 minutes. Sends a reminder for a class starting in the
/// next window, and for anything due today — once, not on every run.
export async function GET(req: NextRequest) {
  // Require the configured scheduler secret; refuse requests if it is unset.
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("unauthorised", { status: 401 });
  }

  const now = new Date();

  /// Claims a reminder, returning false if it has already gone out. The
  /// unique constraint does the work: two runs racing cannot both win.
  async function claim(userId: string, key: string, day: string) {
    try {
      await prisma.sentReminder.create({ data: { userId, key, day } });
      return true;
    } catch {
      return false;
    }
  }

  /// Only what is on the student's Today: their current profile, a course
  /// they are still taking. Timetables and deadlines outlive a dropped
  /// course or a finished semester, and those should go quiet.
  const current = {
    select: {
      userId: true,
      isActive: true,
      enrolments: { where: { status: EnrolmentStatus.ACTIVE }, select: { courseId: true } },
    },
  } as const;
  const takingIt = (p: { isActive: boolean; enrolments: { courseId: string }[] }, courseId: string) =>
    p.isActive && p.enrolments.some((e) => e.courseId === courseId);

  let sentClasses = 0;
  for (const window of classReminderWindows(now)) {
    const sessions = await prisma.classSession.findMany({
      where: { weekday: window.weekday, startsAt: window.startsAt },
      include: {
        course: { select: { displayCode: true, id: true } },
        profile: current,
      },
    });

    for (const s of sessions) {
      if (!takingIt(s.profile, s.courseId)) continue;
      if (!(await claim(s.profile.userId, `class:${s.id}`, window.day))) continue;
      sentClasses += 1;
      const mins = window.minutesUntil(s.startsAt);
      await notify(s.profile.userId, "classes", {
        title: `${s.course.displayCode} in ${mins} min`,
        body: [s.venue, s.lecturer].filter(Boolean).join(" \u00b7 ") || "Class starting soon",
        url: `/courses/${s.course.id}`,
        tag: `class-${s.id}`,
      });
    }
  }

  // Deadlines: one nudge in the morning for anything due today.
  let deadlines = 0;
  // Any run after 6am will do — the claim stops it repeating, and a
  // missed run no longer loses that day entirely.
  const deadlineWindow = deadlineReminderWindow(now);
  if (deadlineWindow) {
    const due = await prisma.assessment.findMany({
      where: { dueAt: deadlineWindow.dueAt },
      include: {
        course: { select: { displayCode: true, id: true } },
        profile: current,
        tasks: { select: { profileId: true, state: true } },
      },
    });

    for (const a of due) {
      if (!takingIt(a.profile, a.courseId)) continue;
      // Done or dismissed: nothing to remind them about.
      const mine = a.tasks.find((t) => t.profileId === a.profileId);
      if (mine && mine.state !== TaskState.PENDING) continue;
      if (!(await claim(a.profile.userId, `due:${a.id}`, deadlineWindow.day))) continue;
      await notify(a.profile.userId, "deadlines", {
        title: `${a.course.displayCode} due today`,
        body: a.title,
        url: `/courses/${a.course.id}`,
        tag: `due-${a.id}`,
      });
      deadlines += 1;
    }
  }

  return NextResponse.json({ classes: sentClasses, deadlines });
}

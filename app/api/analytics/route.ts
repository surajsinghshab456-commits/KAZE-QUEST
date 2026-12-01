import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toDateKey } from "@/lib/rpg";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const days: { dateKey: string; dayLabel: string; shortDate: string }[] = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    const dateKey = toDateKey(d);
    const dayLabel = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
    const shortDate = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    days.push({ dateKey, dayLabel, shortDate });
  }

  const logs = await prisma.studyLog.findMany({
    where: {
      userId: user.id,
      dateKey: { in: days.map((d) => d.dateKey) },
    },
  });

  const grouped = new Map<string, { xpGained: number; minutes: number }>();
  for (const log of logs) {
    const prev = grouped.get(log.dateKey) ?? { xpGained: 0, minutes: 0 };
    grouped.set(log.dateKey, {
      xpGained: prev.xpGained + log.xpGained,
      minutes: prev.minutes + log.minutes,
    });
  }

  const weeklyStats = days.map((d) => {
    const entry = grouped.get(d.dateKey) ?? { xpGained: 0, minutes: 0 };
    return {
      dateKey: d.dateKey,
      dayLabel: d.dayLabel,
      shortDate: d.shortDate,
      xpGained: entry.xpGained,
      minutes: entry.minutes,
      hoursStudied: Number((entry.minutes / 60).toFixed(2)),
      hasActivity: entry.xpGained > 0 || entry.minutes > 0,
    };
  });

  const totalWeeklyXp = weeklyStats.reduce((sum, d) => sum + d.xpGained, 0);
  const totalWeeklyMinutes = weeklyStats.reduce((sum, d) => sum + d.minutes, 0);

  return NextResponse.json({
    weeklyStats,
    summary: {
      totalWeeklyXp,
      totalWeeklyMinutes,
      totalWeeklyHours: Number((totalWeeklyMinutes / 60).toFixed(1)),
      activeDays: weeklyStats.filter((d) => d.hasActivity).length,
    },
  });
}

import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { awardHunterProgress } from "@/lib/progression";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const rawMinutes = Number(body.minutes ?? 25);
    const minutes = Number.isFinite(rawMinutes)
      ? Math.min(120, Math.max(5, Math.round(rawMinutes)))
      : 25;

    // 25 min Pomodoro grants +40 XP (scales fairly if custom duration is used)
    const baseXp = minutes === 25 ? 40 : Math.max(15, Math.round((minutes / 25) * 40));
    const goldGain = Math.max(8, Math.round((minutes / 25) * 15));

    const progression = await awardHunterProgress({
      userId: user.id,
      baseXp,
      goldGain,
      studyMinutes: minutes,
      source: "FOCUS",
    });

    return NextResponse.json(progression);
  } catch (error) {
    console.error("Focus complete error:", error);
    return NextResponse.json(
      { error: "Failed to record Dungeon Raid completion." },
      { status: 500 }
    );
  }
}

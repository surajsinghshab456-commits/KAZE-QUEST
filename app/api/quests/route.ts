import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QUEST_RANK_CONFIG, QuestRank, toDateKey } from "@/lib/rpg";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Auto-reset daily quests completed on previous UTC days
  const todayKey = toDateKey(new Date());
  const dailyCompletedQuests = await prisma.quest.findMany({
    where: {
      userId: user.id,
      isDaily: true,
      isCompleted: true,
    },
  });

  const idsToReset = dailyCompletedQuests
    .filter((q) => !q.completedAt || toDateKey(q.completedAt) < todayKey)
    .map((q) => q.id);

  if (idsToReset.length > 0) {
    await prisma.quest.updateMany({
      where: { id: { in: idsToReset } },
      data: { isCompleted: false, completedAt: null },
    });
  }

  const quests = await prisma.quest.findMany({
    where: { userId: user.id },
    orderBy: [{ isCompleted: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ quests });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const subject = String(body.subject || "General").trim() || "General";
    const rank = String(body.rank || "E").toUpperCase() as QuestRank;
    const isDaily = Boolean(body.isDaily ?? true);

    if (!title || title.length > 140) {
      return NextResponse.json(
        { error: "Quest title is required (max 140 characters)." },
        { status: 400 }
      );
    }

    if (!QUEST_RANK_CONFIG[rank]) {
      return NextResponse.json({ error: "Invalid Quest Rank." }, { status: 400 });
    }

    const config = QUEST_RANK_CONFIG[rank];

    const quest = await prisma.quest.create({
      data: {
        userId: user.id,
        title,
        subject: subject.slice(0, 50),
        rank,
        xpReward: config.xp,
        goldReward: config.gold,
        isDaily,
      },
    });

    return NextResponse.json({ quest }, { status: 201 });
  } catch (error) {
    console.error("Create quest error:", error);
    return NextResponse.json({ error: "Failed to create quest." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QUEST_RANK_CONFIG, QuestRank } from "@/lib/rpg";
import { awardHunterProgress } from "@/lib/progression";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const existing = await prisma.quest.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Quest not found." }, { status: 404 });
    }

    const body = await req.json();

    // Completion flow
    if (body.action === "complete") {
      if (existing.isCompleted) {
        return NextResponse.json(
          { error: "Quest has already been cleared." },
          { status: 400 }
        );
      }

      const quest = await prisma.quest.update({
        where: { id: existing.id },
        data: {
          isCompleted: true,
          completedAt: new Date(),
        },
      });

      const rankConfig =
        QUEST_RANK_CONFIG[(existing.rank as QuestRank) || "E"] ?? QUEST_RANK_CONFIG.E;

      const progression = await awardHunterProgress({
        userId: user.id,
        baseXp: existing.xpReward,
        goldGain: existing.goldReward,
        studyMinutes: rankConfig.minutes,
        source: "QUEST",
      });

      return NextResponse.json({
        quest,
        ...progression,
      });
    }

    // Edit flow
    const title =
      body.title !== undefined ? String(body.title).trim() : existing.title;
    const subject =
      body.subject !== undefined
        ? String(body.subject).trim() || "General"
        : existing.subject;
    const rank = (
      body.rank !== undefined ? String(body.rank).toUpperCase() : existing.rank
    ) as QuestRank;
    const isDaily =
      body.isDaily !== undefined ? Boolean(body.isDaily) : existing.isDaily;

    if (!title || title.length > 140) {
      return NextResponse.json(
        { error: "Quest title is required (max 140 characters)." },
        { status: 400 }
      );
    }

    const rankConfig = QUEST_RANK_CONFIG[rank];
    if (!rankConfig) {
      return NextResponse.json({ error: "Invalid Quest Rank." }, { status: 400 });
    }

    const quest = await prisma.quest.update({
      where: { id: existing.id },
      data: {
        title,
        subject: subject.slice(0, 50),
        rank,
        xpReward: rankConfig.xp,
        goldReward: rankConfig.gold,
        isDaily,
      },
    });

    return NextResponse.json({ quest });
  } catch (error) {
    console.error("Update quest error:", error);
    return NextResponse.json({ error: "Failed to update quest." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const existing = await prisma.quest.findFirst({
    where: { id, userId: user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Quest not found." }, { status: 404 });
  }

  await prisma.quest.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true, id: existing.id });
}

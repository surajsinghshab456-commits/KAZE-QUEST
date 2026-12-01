import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEffectiveStreak, getHunterRank } from "@/lib/rpg";

export async function GET() {
  const currentUser = await getSessionUser();

  const hunters = await prisma.user.findMany({
    orderBy: [{ level: "desc" }, { xp: "desc" }, { streak: "desc" }],
    take: 25,
    select: {
      id: true,
      username: true,
      hunterClass: true,
      level: true,
      xp: true,
      gold: true,
      streak: true,
      lastCompletedDate: true,
      equippedWeapon: {
        select: {
          id: true,
          name: true,
          rarity: true,
          iconName: true,
          statBonus: true,
        },
      },
    },
  });

  const leaderboard = hunters.map((h, index) => ({
    position: index + 1,
    id: h.id,
    username: h.username,
    hunterClass: h.hunterClass,
    hunterRank: getHunterRank(h.level),
    level: h.level,
    xp: h.xp,
    streak:
      h.id === currentUser?.id
        ? getEffectiveStreak(h.streak, h.lastCompletedDate)
        : h.streak,
    equippedWeapon: h.equippedWeapon,
    isCurrentUser: currentUser?.id === h.id,
  }));

  return NextResponse.json({ leaderboard });
}

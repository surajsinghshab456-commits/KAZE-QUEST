import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [weapons, userWeapons] = await Promise.all([
    prisma.weapon.findMany({
      orderBy: [{ unlockLevel: "asc" }, { goldCost: "asc" }],
    }),
    prisma.userWeapon.findMany({
      where: { userId: user.id },
      select: { weaponId: true, unlockedAt: true },
    }),
  ]);

  const unlockedMap = new Map(userWeapons.map((uw) => [uw.weaponId, uw.unlockedAt]));

  // Ensure any weapon whose unlockLevel <= user.level is synced as unlocked
  const formatted = [];
  for (const weapon of weapons) {
    let unlockedAt = unlockedMap.get(weapon.id) ?? null;
    if (!unlockedAt && weapon.unlockLevel <= user.level) {
      const created = await prisma.userWeapon.upsert({
        where: {
          userId_weaponId: { userId: user.id, weaponId: weapon.id },
        },
        update: {},
        create: { userId: user.id, weaponId: weapon.id },
      });
      unlockedAt = created.unlockedAt;
    }

    formatted.push({
      ...weapon,
      isUnlocked: Boolean(unlockedAt),
      unlockedAt,
      isEquipped: user.equippedWeaponId === weapon.id,
    });
  }

  return NextResponse.json({ weapons: formatted });
}

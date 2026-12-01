import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatSafeUserResponse } from "@/lib/progression";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const weaponId = String(body.weaponId || "");

    if (!weaponId) {
      return NextResponse.json({ error: "Weapon ID is required." }, { status: 400 });
    }

    const weapon = await prisma.weapon.findUnique({ where: { id: weaponId } });
    if (!weapon) {
      return NextResponse.json({ error: "Weapon not found." }, { status: 404 });
    }

    const existing = await prisma.userWeapon.findUnique({
      where: { userId_weaponId: { userId: user.id, weaponId: weapon.id } },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You already own this weapon in your Armory." },
        { status: 400 }
      );
    }

    if (user.gold < weapon.goldCost) {
      return NextResponse.json(
        {
          error: `Insufficient Gold. Need ${weapon.goldCost} Gold (you have ${user.gold}).`,
        },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { gold: { decrement: weapon.goldCost } },
      }),
      prisma.userWeapon.create({
        data: { userId: user.id, weaponId: weapon.id },
      }),
    ]);

    const safeUser = await formatSafeUserResponse(user.id);
    return NextResponse.json({ user: safeUser, unlockedWeapon: weapon });
  } catch (error) {
    console.error("Buy weapon error:", error);
    return NextResponse.json({ error: "Purchase failed." }, { status: 500 });
  }
}

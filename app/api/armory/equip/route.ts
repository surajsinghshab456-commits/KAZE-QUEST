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

    const weapon = await prisma.weapon.findUnique({ where: { id: weaponId } });
    if (!weapon) {
      return NextResponse.json({ error: "Weapon not found." }, { status: 404 });
    }

    const owned = await prisma.userWeapon.findUnique({
      where: { userId_weaponId: { userId: user.id, weaponId: weapon.id } },
    });

    if (!owned) {
      if (weapon.unlockLevel <= user.level) {
        await prisma.userWeapon.create({
          data: { userId: user.id, weaponId: weapon.id },
        });
      } else {
        return NextResponse.json(
          { error: "Unlock or purchase this weapon before equipping it." },
          { status: 403 }
        );
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { equippedWeaponId: weapon.id },
    });

    const safeUser = await formatSafeUserResponse(user.id);
    return NextResponse.json({ user: safeUser, equippedWeapon: weapon });
  } catch (error) {
    console.error("Equip weapon error:", error);
    return NextResponse.json({ error: "Failed to equip weapon." }, { status: 500 });
  }
}

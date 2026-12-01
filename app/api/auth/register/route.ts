import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import { HUNTER_CLASSES, HunterClass } from "@/lib/rpg";
import { formatSafeUserResponse } from "@/lib/progression";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const hunterClass = String(body.hunterClass || "Shadow Assassin") as HunterClass;

    if (!username || username.length < 3 || username.length > 24) {
      return NextResponse.json(
        { error: "Hunter Codename must be 3–24 characters." },
        { status: 400 }
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (!Object.keys(HUNTER_CLASSES).includes(hunterClass)) {
      return NextResponse.json({ error: "Invalid Hunter Class selected." }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.email === email
              ? "An awakened hunter with this email already exists."
              : "This Hunter Codename is already claimed.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Find Level 1 starter weapon if seeded
    const starterWeapon = await prisma.weapon.findFirst({
      where: { unlockLevel: { lte: 1 } },
      orderBy: { goldCost: "asc" },
    });

    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        hunterClass,
        level: 1,
        xp: 0,
        gold: 50,
        streak: 0,
        equippedWeaponId: starterWeapon?.id ?? null,
      },
    });

    if (starterWeapon) {
      await prisma.userWeapon.create({
        data: {
          userId: user.id,
          weaponId: starterWeapon.id,
        },
      });
    }

    // Create 3 starter quests so new hunters enter an active quest board
    await prisma.quest.createMany({
      data: [
        {
          userId: user.id,
          title: "Warmup Study Sprint (15 mins)",
          subject: "System Awakening",
          rank: "E",
          xpReward: 25,
          goldReward: 10,
          isDaily: true,
        },
        {
          userId: user.id,
          title: "Core Topic Deep Focus (45 mins)",
          subject: "Primary Craft",
          rank: "C",
          xpReward: 60,
          goldReward: 25,
          isDaily: true,
        },
        {
          userId: user.id,
          title: "Conquer Practice Problem Set (2 hrs)",
          subject: "Dungeon Mastery",
          rank: "A",
          xpReward: 150,
          goldReward: 60,
          isDaily: false,
        },
      ],
    });

    const token = await signSessionToken({ userId: user.id, username: user.username });
    await setSessionCookie(token);

    const safeUser = await formatSafeUserResponse(user.id);
    return NextResponse.json({ user: safeUser }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "System registration failed." }, { status: 500 });
  }
}

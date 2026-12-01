import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const WEAPONS = [
  {
    name: "Wooden Bokken",
    description: "A weathered oak training blade carried by newly awakened E-Rank initiates.",
    rarity: "Common",
    unlockLevel: 1,
    goldCost: 0,
    iconName: "bokken",
    statBonus: "+0% Base Discipline",
    xpBonusPct: 0,
  },
  {
    name: "Astral Grimoire",
    description: "An enchanted obsidian tome humming with compressed lecture notes and arcane formulas.",
    rarity: "Common",
    unlockLevel: 2,
    goldCost: 60,
    iconName: "grimoire",
    statBonus: "+5% Study XP",
    xpBonusPct: 5,
  },
  {
    name: "Lightning Katana",
    description: "Forged in neon-plasma arcs. Slices through procrastination at blinding speed.",
    rarity: "Rare",
    unlockLevel: 3,
    goldCost: 140,
    iconName: "katana",
    statBonus: "+10% Quest XP",
    xpBonusPct: 10,
  },
  {
    name: "Crimson Oni Odachi",
    description: "A towering ruby-edged greatblade resonating with relentless late-night exam grit.",
    rarity: "Rare",
    unlockLevel: 4,
    goldCost: 220,
    iconName: "odachi",
    statBonus: "+12% Boss XP",
    xpBonusPct: 12,
  },
  {
    name: "Shadow Daggers",
    description: "Twin obsidian fangs of the Phantom Guild. Silent, lethal, and zero distractions.",
    rarity: "Epic",
    unlockLevel: 5,
    goldCost: 350,
    iconName: "daggers",
    statBonus: "+15% Focus XP",
    xpBonusPct: 15,
  },
  {
    name: "Voidwalker Twinblades",
    description: "Phased cyber-scythes that cleave multi-hour problem sets into effortless fragments.",
    rarity: "Epic",
    unlockLevel: 6,
    goldCost: 480,
    iconName: "twinblades",
    statBonus: "+18% All XP",
    xpBonusPct: 18,
  },
  {
    name: "Dragon Slayer Greatsword",
    description: "A colossal cyber-forged monolith radiating molten fury against S-Rank finals.",
    rarity: "Legendary",
    unlockLevel: 8,
    goldCost: 750,
    iconName: "greatsword",
    statBonus: "+25% All XP",
    xpBonusPct: 25,
  },
  {
    name: "Monarch's Crown",
    description: "The sovereign diadem of the Shadow Monarch. Commands absolute focus over any dungeon.",
    rarity: "Mythic",
    unlockLevel: 10,
    goldCost: 1200,
    iconName: "crown",
    statBonus: "+35% Sovereign XP",
    xpBonusPct: 35,
  },
  {
    name: "Celestial Railgun Staff",
    description: "Overclocked orbital arcane accelerator reserved for transcendent S-Rank scholars.",
    rarity: "Mythic",
    unlockLevel: 12,
    goldCost: 1800,
    iconName: "staff",
    statBonus: "+45% Transcendent XP",
    xpBonusPct: 45,
  },
];

function getDateKeyOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

async function main() {
  console.log("⚡ Initializing KAZE QUEST System Database...");

  // 1. Upsert Weapons
  const weaponMap: Record<string, string> = {};
  for (const w of WEAPONS) {
    const record = await prisma.weapon.upsert({
      where: { name: w.name },
      update: w,
      create: w,
    });
    weaponMap[w.name] = record.id;
  }
  console.log(`✅ Seeded ${WEAPONS.length} Armory Weapons.`);

  // 2. Create Demo Hunters for Guild Leaderboard
  const demoPasswordHash = await bcrypt.hash("DemoHunter#2026", 10);
  const leaderboardHunters = [
    {
      username: "SungJinWoo_KR",
      email: "jinwoo@guild.kazequest.gg",
      hunterClass: "Shadow Assassin",
      level: 14,
      xp: 420,
      gold: 2450,
      streak: 29,
      equippedWeaponId: weaponMap["Monarch's Crown"],
    },
    {
      username: "Akira_CyberBlade",
      email: "akira@guild.kazequest.gg",
      hunterClass: "Cyber Samurai",
      level: 11,
      xp: 310,
      gold: 1620,
      streak: 18,
      equippedWeaponId: weaponMap["Dragon Slayer Greatsword"],
    },
    {
      username: "Sora_Arcanum",
      email: "sora@guild.kazequest.gg",
      hunterClass: "Arcane Scholar",
      level: 9,
      xp: 180,
      gold: 1140,
      streak: 14,
      equippedWeaponId: weaponMap["Voidwalker Twinblades"],
    },
    {
      username: "Ren_Phantom",
      email: "ren@guild.kazequest.gg",
      hunterClass: "Shadow Assassin",
      level: 7,
      xp: 260,
      gold: 890,
      streak: 11,
      equippedWeaponId: weaponMap["Shadow Daggers"],
    },
    {
      username: "Yuki_Algorithm",
      email: "yuki@guild.kazequest.gg",
      hunterClass: "Arcane Scholar",
      level: 5,
      xp: 120,
      gold: 430,
      streak: 7,
      equippedWeaponId: weaponMap["Crimson Oni Odachi"],
    },
    {
      username: "Kenji_Protocol",
      email: "kenji@guild.kazequest.gg",
      hunterClass: "Cyber Samurai",
      level: 2,
      xp: 80,
      gold: 140,
      streak: 3,
      equippedWeaponId: weaponMap["Astral Grimoire"],
    },
  ];

  for (const hunter of leaderboardHunters) {
    const created = await prisma.user.upsert({
      where: { email: hunter.email },
      update: {
        level: hunter.level,
        xp: hunter.xp,
        gold: hunter.gold,
        streak: hunter.streak,
        hunterClass: hunter.hunterClass,
        equippedWeaponId: hunter.equippedWeaponId,
      },
      create: {
        ...hunter,
        passwordHash: demoPasswordHash,
        lastCompletedDate: new Date(),
      },
    });

    // Unlock Wooden Bokken + equipped weapon for each NPC hunter
    for (const wId of [weaponMap["Wooden Bokken"], hunter.equippedWeaponId].filter(Boolean) as string[]) {
      await prisma.userWeapon.upsert({
        where: { userId_weaponId: { userId: created.id, weaponId: wId } },
        update: {},
        create: { userId: created.id, weaponId: wId },
      });
    }
  }

  // 3. Create Primary Playable Demo Account
  const playableHash = await bcrypt.hash("ShadowMonarch123!", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "hunter@kazequest.gg" },
    update: {},
    create: {
      username: "KazeHunter",
      email: "hunter@kazequest.gg",
      passwordHash: playableHash,
      hunterClass: "Shadow Assassin",
      level: 3,
      xp: 145,
      gold: 210,
      streak: 5,
      lastCompletedDate: new Date(Date.now() - 86400000), // yesterday so today's quest keeps streak climbing!
      equippedWeaponId: weaponMap["Lightning Katana"],
    },
  });

  // Unlock Lv 1-3 weapons for demo user
  for (const wName of ["Wooden Bokken", "Astral Grimoire", "Lightning Katana"]) {
    await prisma.userWeapon.upsert({
      where: { userId_weaponId: { userId: demoUser.id, weaponId: weaponMap[wName] } },
      update: {},
      create: { userId: demoUser.id, weaponId: weaponMap[wName] },
    });
  }

  // Seed Sample Quests if demoUser has none
  const existingQuests = await prisma.quest.count({ where: { userId: demoUser.id } });
  if (existingQuests === 0) {
    await prisma.quest.createMany({
      data: [
        {
          userId: demoUser.id,
          title: "Review 25 Japanese Kanji Flashcards",
          subject: "Languages",
          rank: "E",
          xpReward: 25,
          goldReward: 10,
          isCompleted: true,
          isDaily: true,
          completedAt: new Date(Date.now() - 86400000),
        },
        {
          userId: demoUser.id,
          title: "Solve 3 Dynamic Programming Problems",
          subject: "Algorithms",
          rank: "C",
          xpReward: 60,
          goldReward: 25,
          isCompleted: false,
          isDaily: true,
        },
        {
          userId: demoUser.id,
          title: "Deep Dive: Distributed Systems Chapter 4",
          subject: "Computer Science",
          rank: "A",
          xpReward: 150,
          goldReward: 60,
          isCompleted: false,
          isDaily: false,
        },
        {
          userId: demoUser.id,
          title: "Full Mock Exam Simulation (Timed)",
          subject: "Finals Prep",
          rank: "S",
          xpReward: 300,
          goldReward: 150,
          isCompleted: false,
          isDaily: false,
        },
        {
          userId: demoUser.id,
          title: "15m Morning Mobility & Hydration",
          subject: "Vitality",
          rank: "E",
          xpReward: 25,
          goldReward: 10,
          isCompleted: false,
          isDaily: true,
        },
      ],
    });
  }

  // Seed 7 days of study logs for demoUser if none exist
  const existingLogs = await prisma.studyLog.count({ where: { userId: demoUser.id } });
  if (existingLogs === 0) {
    const sampleWeek = [
      { daysAgo: 6, xpGained: 85, minutes: 60, source: "QUEST" },
      { daysAgo: 5, xpGained: 125, minutes: 95, source: "FOCUS" },
      { daysAgo: 4, xpGained: 60, minutes: 45, source: "QUEST" },
      { daysAgo: 3, xpGained: 190, minutes: 145, source: "QUEST" },
      { daysAgo: 2, xpGained: 110, minutes: 75, source: "FOCUS" },
      { daysAgo: 1, xpGained: 150, minutes: 120, source: "QUEST" },
      { daysAgo: 0, xpGained: 40, minutes: 25, source: "FOCUS" },
    ];
    await prisma.studyLog.createMany({
      data: sampleWeek.map((entry) => ({
        userId: demoUser.id,
        dateKey: getDateKeyOffset(entry.daysAgo),
        xpGained: entry.xpGained,
        minutes: entry.minutes,
        source: entry.source,
      })),
    });
  }

  console.log("✅ Seeded Demo Hunter (hunter@kazequest.gg / ShadowMonarch123!) & Guild Leaderboard.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

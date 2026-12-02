import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { DEFAULT_WEAPONS } from "../config/rpgConfig.js";
import { Quest } from "../models/Quest.js";
import { StudyLog } from "../models/StudyLog.js";
import { User } from "../models/User.js";
import { Weapon } from "../models/Weapon.js";
import { toDateKey } from "./progression.js";

function dateOffsetKey(daysAgo) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return toDateKey(d);
}

async function seed() {
  await connectDB();
  console.log("Seeding KAZE QUEST MongoDB Atlas database...");

  const weaponMap = {};
  for (const w of DEFAULT_WEAPONS) {
    const doc = await Weapon.findOneAndUpdate(
      { name: w.name },
      { $set: w },
      { upsert: true, new: true }
    );
    weaponMap[w.name] = doc._id;
  }
  console.log(`Seeded ${DEFAULT_WEAPONS.length} weapons.`);

  const npcHash = await bcrypt.hash("DemoHunter#2026", 10);
  const npcs = [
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

  for (const npc of npcs) {
    await User.findOneAndUpdate(
      { email: npc.email },
      {
        $setOnInsert: {
          ...npc,
          passwordHash: npcHash,
          lastCompletedDate: new Date(),
          unlockedWeaponIds: [weaponMap["Wooden Bokken"], npc.equippedWeaponId].filter(
            Boolean
          ),
        },
      },
      { upsert: true }
    );
  }

  const demoHash = await bcrypt.hash("ShadowMonarch123!", 10);
  const demoUser = await User.findOneAndUpdate(
    { email: "hunter@kazequest.gg" },
    {
      $setOnInsert: {
        username: "KazeHunter",
        email: "hunter@kazequest.gg",
        passwordHash: demoHash,
        hunterClass: "Shadow Assassin",
        level: 3,
        xp: 145,
        gold: 210,
        streak: 5,
        lastCompletedDate: new Date(Date.now() - 86400000),
        equippedWeaponId: weaponMap["Lightning Katana"],
        unlockedWeaponIds: [
          weaponMap["Wooden Bokken"],
          weaponMap["Astral Grimoire"],
          weaponMap["Lightning Katana"],
        ],
        achievements: [
          { key: "FIRST_QUEST", unlockedAt: new Date() },
          { key: "STREAK_3", unlockedAt: new Date() },
        ],
      },
    },
    { upsert: true, new: true }
  );

  const qCount = await Quest.countDocuments({ userId: demoUser._id });
  if (qCount === 0) {
    await Quest.insertMany([
      {
        userId: demoUser._id,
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
        userId: demoUser._id,
        title: "Solve 3 Dynamic Programming Problems",
        subject: "Algorithms",
        rank: "C",
        xpReward: 60,
        goldReward: 25,
        isCompleted: false,
        isDaily: true,
      },
      {
        userId: demoUser._id,
        title: "Deep Dive: Distributed Systems Chapter 4",
        subject: "Computer Science",
        rank: "A",
        xpReward: 150,
        goldReward: 60,
        isCompleted: false,
        isDaily: false,
      },
      {
        userId: demoUser._id,
        title: "Full Mock Exam Simulation (Timed)",
        subject: "Finals Prep",
        rank: "S",
        xpReward: 300,
        goldReward: 150,
        isCompleted: false,
        isDaily: false,
      },
    ]);
  }

  const logCount = await StudyLog.countDocuments({ userId: demoUser._id });
  if (logCount === 0) {
    const week = [
      { daysAgo: 6, xpGained: 85, minutes: 60, source: "QUEST" },
      { daysAgo: 5, xpGained: 125, minutes: 95, source: "FOCUS" },
      { daysAgo: 4, xpGained: 60, minutes: 45, source: "QUEST" },
      { daysAgo: 3, xpGained: 190, minutes: 145, source: "QUEST" },
      { daysAgo: 2, xpGained: 110, minutes: 75, source: "FOCUS" },
      { daysAgo: 1, xpGained: 150, minutes: 120, source: "QUEST" },
      { daysAgo: 0, xpGained: 40, minutes: 25, source: "FOCUS" },
    ];
    await StudyLog.insertMany(
      week.map((e) => ({
        userId: demoUser._id,
        dateKey: dateOffsetKey(e.daysAgo),
        xpGained: e.xpGained,
        minutes: e.minutes,
        source: e.source,
      }))
    );
  }

  console.log("MongoDB Atlas seed complete.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

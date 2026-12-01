import { prisma } from "./prisma";
import {
  applyXpGain,
  calculateUpdatedStreak,
  getEffectiveStreak,
  getHunterRank,
  toDateKey,
  xpRequiredForLevel,
} from "./rpg";

export async function awardHunterProgress({
  userId,
  baseXp,
  goldGain,
  studyMinutes,
  source,
}: {
  userId: string;
  baseXp: number;
  goldGain: number;
  studyMinutes: number;
  source: "QUEST" | "FOCUS";
}) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { equippedWeapon: true },
  });

  if (!user) {
    throw new Error("Hunter not found");
  }

  const bonusPct = user.equippedWeapon?.xpBonusPct ?? 0;
  const finalXpGain = Math.round(baseXp * (1 + bonusPct / 100));
  const now = new Date();

  const { level, xp, leveledUp, levelsGained, nextLevelXp } = applyXpGain(
    user.level,
    user.xp,
    finalXpGain
  );

  const { newStreak, streakBroken } = calculateUpdatedStreak(
    user.streak,
    user.lastCompletedDate,
    now
  );

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      level,
      xp,
      gold: user.gold + goldGain,
      streak: newStreak,
      lastCompletedDate: now,
    },
    include: {
      equippedWeapon: true,
    },
  });

  await prisma.studyLog.create({
    data: {
      userId,
      dateKey: toDateKey(now),
      xpGained: finalXpGain,
      minutes: studyMinutes,
      source,
    },
  });

  // Auto-unlock any weapons whose unlockLevel <= new level
  const eligibleWeapons = await prisma.weapon.findMany({
    where: {
      unlockLevel: { lte: level },
    },
  });

  const existingUnlocked = await prisma.userWeapon.findMany({
    where: { userId },
    select: { weaponId: true },
  });
  const unlockedSet = new Set(existingUnlocked.map((uw) => uw.weaponId));

  const newlyUnlockedWeapons = [];
  for (const weapon of eligibleWeapons) {
    if (!unlockedSet.has(weapon.id)) {
      await prisma.userWeapon.create({
        data: { userId, weaponId: weapon.id },
      });
      newlyUnlockedWeapons.push(weapon);
    }
  }

  const { passwordHash: _ignored, ...safeUser } = updatedUser;
  void _ignored;

  return {
    user: {
      ...safeUser,
      effectiveStreak: getEffectiveStreak(safeUser.streak, safeUser.lastCompletedDate),
      rank: getHunterRank(safeUser.level),
      nextLevelXp,
    },
    reward: {
      baseXp,
      bonusPct,
      xpGained: finalXpGain,
      goldGained: goldGain,
      minutesLogged: studyMinutes,
    },
    leveledUp,
    levelsGained,
    newLevel: level,
    streakBroken,
    newlyUnlockedWeapons,
  };
}

export async function formatSafeUserResponse(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { equippedWeapon: true },
  });
  if (!user) return null;
  const { passwordHash: _ignored, ...safeUser } = user;
  void _ignored;

  return {
    ...safeUser,
    effectiveStreak: getEffectiveStreak(safeUser.streak, safeUser.lastCompletedDate),
    rank: getHunterRank(safeUser.level),
    nextLevelXp: xpRequiredForLevel(safeUser.level),
  };
}

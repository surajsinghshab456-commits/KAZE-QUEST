import {
  ACHIEVEMENT_DEFINITIONS,
  DEFAULT_WEAPONS,
  getHunterRank,
  xpRequiredForLevel,
} from "../config/rpgConfig.js";
import { Quest } from "../models/Quest.js";
import { StudyLog } from "../models/StudyLog.js";
import { User } from "../models/User.js";
import { Weapon } from "../models/Weapon.js";

export function toDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function getEffectiveStreak(currentStreak, lastCompletedDate) {
  if (!lastCompletedDate || currentStreak <= 0) return 0;
  const now = new Date();
  const todayKey = toDateKey(now);
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = toDateKey(yesterday);
  const lastKey = toDateKey(new Date(lastCompletedDate));
  if (lastKey === todayKey || lastKey === yesterdayKey) {
    return currentStreak;
  }
  return 0;
}

export function calculateUpdatedStreak(currentStreak, lastCompletedDate, now = new Date()) {
  const todayKey = toDateKey(now);
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = toDateKey(yesterday);

  if (!lastCompletedDate) {
    return { newStreak: 1, streakBroken: false, alreadyCompletedToday: false };
  }

  const lastKey = toDateKey(new Date(lastCompletedDate));
  if (lastKey === todayKey) {
    return {
      newStreak: Math.max(1, currentStreak),
      streakBroken: false,
      alreadyCompletedToday: true,
    };
  }
  if (lastKey === yesterdayKey) {
    return { newStreak: currentStreak + 1, streakBroken: false, alreadyCompletedToday: false };
  }

  return { newStreak: 1, streakBroken: currentStreak > 0, alreadyCompletedToday: false };
}

export function applyXpGain(currentLevel, currentXp, xpToAdd) {
  let level = currentLevel;
  let xp = currentXp + xpToAdd;
  let leveledUp = false;
  const levelsGained = [];

  while (xp >= xpRequiredForLevel(level)) {
    xp -= xpRequiredForLevel(level);
    level += 1;
    leveledUp = true;
    levelsGained.push(level);
  }

  return {
    level,
    xp,
    leveledUp,
    levelsGained,
    nextLevelXp: xpRequiredForLevel(level),
  };
}

export async function ensureWeaponsSeeded() {
  const count = await Weapon.countDocuments();
  if (count > 0) return;
  await Weapon.insertMany(DEFAULT_WEAPONS);
}

export async function formatSafeUser(userOrId) {
  const user =
    typeof userOrId === "string"
      ? await User.findById(userOrId).populate("equippedWeaponId")
      : await User.findById(userOrId._id).populate("equippedWeaponId");

  if (!user) return null;

  const json = user.toJSON();
  const equippedWeapon = user.equippedWeaponId
    ? typeof user.equippedWeaponId.toJSON === "function"
      ? user.equippedWeaponId.toJSON()
      : user.equippedWeaponId
    : null;

  return {
    ...json,
    equippedWeaponId: equippedWeapon ? equippedWeapon.id : null,
    equippedWeapon,
    effectiveStreak: getEffectiveStreak(user.streak, user.lastCompletedDate),
    rank: getHunterRank(user.level),
    nextLevelXp: xpRequiredForLevel(user.level),
  };
}

async function evaluateAchievements(user) {
  const unlockedKeys = new Set((user.achievements || []).map((a) => a.key));
  const newlyUnlocked = [];

  const [completedQuestCount, focusCount] = await Promise.all([
    Quest.countDocuments({ userId: user._id, isCompleted: true }),
    StudyLog.countDocuments({ userId: user._id, source: "FOCUS" }),
  ]);

  const rules = {
    FIRST_QUEST: completedQuestCount >= 1,
    STREAK_3: user.streak >= 3,
    STREAK_7: user.streak >= 7,
    LEVEL_5: user.level >= 5,
    LEVEL_10: user.level >= 10,
    FOCUS_MASTER: focusCount >= 3,
    ARSENAL_COLLECTOR: (user.unlockedWeaponIds || []).length >= 4,
  };

  let bonusGold = 0;
  for (const def of ACHIEVEMENT_DEFINITIONS) {
    if (!unlockedKeys.has(def.key) && rules[def.key]) {
      user.achievements.push({ key: def.key, unlockedAt: new Date() });
      bonusGold += def.rewardGold;
      newlyUnlocked.push(def);
    }
  }

  if (bonusGold > 0) {
    user.gold += bonusGold;
  }

  return newlyUnlocked;
}

export async function awardHunterProgress({
  userId,
  baseXp,
  goldGain,
  studyMinutes,
  source,
}) {
  await ensureWeaponsSeeded();
  const user = await User.findById(userId).populate("equippedWeaponId");
  if (!user) {
    const err = new Error("Hunter not found.");
    err.statusCode = 404;
    throw err;
  }

  const bonusPct = user.equippedWeaponId?.xpBonusPct ?? 0;
  const finalXpGain = Math.round(baseXp * (1 + bonusPct / 100));
  const now = new Date();

  const { level, xp, leveledUp, levelsGained } = applyXpGain(
    user.level,
    user.xp,
    finalXpGain
  );

  const { newStreak, streakBroken } = calculateUpdatedStreak(
    user.streak,
    user.lastCompletedDate,
    now
  );

  user.level = level;
  user.xp = xp;
  user.gold += goldGain;
  user.streak = newStreak;
  user.lastCompletedDate = now;

  // Auto-unlock any weapons whose unlockLevel <= new level
  const eligibleWeapons = await Weapon.find({ unlockLevel: { $lte: level } });
  const unlockedSet = new Set((user.unlockedWeaponIds || []).map((id) => id.toString()));
  const newlyUnlockedWeapons = [];

  for (const weapon of eligibleWeapons) {
    const wId = weapon._id.toString();
    if (!unlockedSet.has(wId)) {
      user.unlockedWeaponIds.push(weapon._id);
      unlockedSet.add(wId);
      newlyUnlockedWeapons.push(weapon.toJSON());
    }
  }

  await StudyLog.create({
    userId: user._id,
    dateKey: toDateKey(now),
    xpGained: finalXpGain,
    minutes: studyMinutes,
    source,
  });

  const newlyUnlockedAchievements = await evaluateAchievements(user);
  await user.save();

  const safeUser = await formatSafeUser(user._id.toString());

  return {
    user: safeUser,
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
    newlyUnlockedAchievements,
  };
}

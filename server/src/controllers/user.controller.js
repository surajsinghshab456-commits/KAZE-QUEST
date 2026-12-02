import { ACHIEVEMENT_DEFINITIONS, HUNTER_CLASSES } from "../config/rpgConfig.js";
import { User } from "../models/User.js";
import { formatSafeUser } from "../utils/progression.js";

export async function getProfile(req, res, next) {
  try {
    const user = await formatSafeUser(req.userId);
    if (!user) {
      return res.status(404).json({ error: "Hunter not found." });
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const updates = {};
    if (req.body.username !== undefined) {
      const username = String(req.body.username).trim();
      if (username.length < 3 || username.length > 24) {
        return res
          .status(400)
          .json({ error: "Hunter Codename must be 3–24 characters." });
      }
      updates.username = username;
    }

    if (req.body.hunterClass !== undefined) {
      const hunterClass = String(req.body.hunterClass);
      if (!HUNTER_CLASSES.includes(hunterClass)) {
        return res.status(400).json({ error: "Invalid Hunter Class." });
      }
      updates.hunterClass = hunterClass;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid profile fields provided." });
    }

    await User.findByIdAndUpdate(req.userId, { $set: updates }, { runValidators: true });
    const user = await formatSafeUser(req.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function getAchievements(req, res, next) {
  try {
    const user = await User.findById(req.userId).select("achievements");
    if (!user) {
      return res.status(404).json({ error: "Hunter not found." });
    }

    const unlockedMap = new Map(
      (user.achievements || []).map((a) => [a.key, a.unlockedAt])
    );

    const achievements = ACHIEVEMENT_DEFINITIONS.map((def) => ({
      ...def,
      isUnlocked: unlockedMap.has(def.key),
      unlockedAt: unlockedMap.get(def.key) || null,
    }));

    res.json({ achievements });
  } catch (err) {
    next(err);
  }
}

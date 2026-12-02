import mongoose from "mongoose";
import { getHunterRank } from "../config/rpgConfig.js";
import { StudyLog } from "../models/StudyLog.js";
import { User } from "../models/User.js";
import {
  awardHunterProgress,
  getEffectiveStreak,
  toDateKey,
} from "../utils/progression.js";

export async function completeStudySession(req, res, next) {
  try {
    const rawMinutes = Number(req.body.minutes ?? 25);
    const minutes = Number.isFinite(rawMinutes)
      ? Math.min(120, Math.max(5, Math.round(rawMinutes)))
      : 25;

    const baseXp = minutes === 25 ? 40 : Math.max(15, Math.round((minutes / 25) * 40));
    const goldGain = Math.max(8, Math.round((minutes / 25) * 15));

    const progression = await awardHunterProgress({
      userId: req.userId,
      baseXp,
      goldGain,
      studyMinutes: minutes,
      source: "FOCUS",
    });

    res.json(progression);
  } catch (err) {
    next(err);
  }
}

export async function getStudySessions(req, res, next) {
  try {
    const sessions = await StudyLog.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
}

export async function getAnalytics(req, res, next) {
  try {
    const days = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setUTCDate(d.getUTCDate() - i);
      days.push({
        dateKey: toDateKey(d),
        dayLabel: d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
        shortDate: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        }),
      });
    }

    const userObjectId = new mongoose.Types.ObjectId(req.userId);
    const aggregated = await StudyLog.aggregate([
      {
        $match: {
          userId: userObjectId,
          dateKey: { $in: days.map((d) => d.dateKey) },
        },
      },
      {
        $group: {
          _id: "$dateKey",
          xpGained: { $sum: "$xpGained" },
          minutes: { $sum: "$minutes" },
        },
      },
    ]);

    const grouped = new Map(
      aggregated.map((row) => [
        row._id,
        { xpGained: row.xpGained, minutes: row.minutes },
      ])
    );

    const weeklyStats = days.map((d) => {
      const entry = grouped.get(d.dateKey) || { xpGained: 0, minutes: 0 };
      return {
        dateKey: d.dateKey,
        dayLabel: d.dayLabel,
        shortDate: d.shortDate,
        xpGained: entry.xpGained,
        minutes: entry.minutes,
        hoursStudied: Number((entry.minutes / 60).toFixed(2)),
        hasActivity: entry.xpGained > 0 || entry.minutes > 0,
      };
    });

    const totalWeeklyXp = weeklyStats.reduce((sum, d) => sum + d.xpGained, 0);
    const totalWeeklyMinutes = weeklyStats.reduce((sum, d) => sum + d.minutes, 0);

    res.json({
      weeklyStats,
      summary: {
        totalWeeklyXp,
        totalWeeklyMinutes,
        totalWeeklyHours: Number((totalWeeklyMinutes / 60).toFixed(1)),
        activeDays: weeklyStats.filter((d) => d.hasActivity).length,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getLeaderboard(req, res, next) {
  try {
    const hunters = await User.find()
      .sort({ level: -1, xp: -1, streak: -1 })
      .limit(25)
      .select("username hunterClass level xp streak lastCompletedDate equippedWeaponId")
      .populate("equippedWeaponId", "name rarity iconName statBonus");

    const leaderboard = hunters.map((h, index) => ({
      position: index + 1,
      id: h._id.toString(),
      username: h.username,
      hunterClass: h.hunterClass,
      hunterRank: getHunterRank(h.level),
      level: h.level,
      xp: h.xp,
      streak:
        h._id.toString() === req.userId
          ? getEffectiveStreak(h.streak, h.lastCompletedDate)
          : h.streak,
      equippedWeapon: h.equippedWeaponId ? h.equippedWeaponId.toJSON() : null,
      isCurrentUser: h._id.toString() === req.userId,
    }));

    res.json({ leaderboard });
  } catch (err) {
    next(err);
  }
}

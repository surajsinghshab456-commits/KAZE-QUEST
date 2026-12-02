import { QUEST_RANK_CONFIG } from "../config/rpgConfig.js";
import { Quest } from "../models/Quest.js";
import { awardHunterProgress, toDateKey } from "../utils/progression.js";
import { generateQuestsFromSyllabus } from "../utils/questGenerator.js";

export async function getQuests(req, res, next) {
  try {
    const todayKey = toDateKey(new Date());
    const completedDaily = await Quest.find({
      userId: req.userId,
      isDaily: true,
      isCompleted: true,
    });

    const idsToReset = completedDaily
      .filter((q) => !q.completedAt || toDateKey(new Date(q.completedAt)) < todayKey)
      .map((q) => q._id);

    if (idsToReset.length > 0) {
      await Quest.updateMany(
        { _id: { $in: idsToReset } },
        { $set: { isCompleted: false, completedAt: null } }
      );
    }

    const quests = await Quest.find({ userId: req.userId }).sort({
      isCompleted: 1,
      createdAt: -1,
    });

    res.json({ quests });
  } catch (err) {
    next(err);
  }
}

export async function createQuest(req, res, next) {
  try {
    const title = String(req.body.title || "").trim();
    const subject = String(req.body.subject || "General").trim() || "General";
    const rank = String(req.body.rank || "E").toUpperCase();
    const isDaily = Boolean(req.body.isDaily ?? true);

    if (!title || title.length > 140) {
      return res
        .status(400)
        .json({ error: "Quest title is required (max 140 characters)." });
    }
    const cfg = QUEST_RANK_CONFIG[rank];
    if (!cfg) {
      return res.status(400).json({ error: "Invalid Quest Rank." });
    }

    const quest = await Quest.create({
      userId: req.userId,
      title,
      subject: subject.slice(0, 50),
      rank,
      xpReward: cfg.xp,
      goldReward: cfg.gold,
      isDaily,
    });

    res.status(201).json({ quest });
  } catch (err) {
    next(err);
  }
}

export async function updateQuest(req, res, next) {
  try {
    const { id } = req.params;

    // Support PATCH { action: "complete" } for compatibility with frontend
    if (req.body.action === "complete") {
      return completeQuest(req, res, next);
    }

    const existing = await Quest.findOne({ _id: id, userId: req.userId });
    if (!existing) {
      return res.status(404).json({ error: "Quest not found." });
    }
    if (existing.isCompleted) {
      return res.status(400).json({ error: "Completed quests cannot be edited." });
    }

    const title =
      req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
    const subject =
      req.body.subject !== undefined
        ? String(req.body.subject).trim() || "General"
        : existing.subject;
    const rank =
      req.body.rank !== undefined
        ? String(req.body.rank).toUpperCase()
        : existing.rank;
    const isDaily =
      req.body.isDaily !== undefined ? Boolean(req.body.isDaily) : existing.isDaily;

    if (!title || title.length > 140) {
      return res
        .status(400)
        .json({ error: "Quest title is required (max 140 characters)." });
    }

    const cfg = QUEST_RANK_CONFIG[rank];
    if (!cfg) {
      return res.status(400).json({ error: "Invalid Quest Rank." });
    }

    existing.title = title;
    existing.subject = subject.slice(0, 50);
    existing.rank = rank;
    existing.xpReward = cfg.xp;
    existing.goldReward = cfg.gold;
    existing.isDaily = isDaily;
    await existing.save();

    res.json({ quest: existing });
  } catch (err) {
    next(err);
  }
}

export async function completeQuest(req, res, next) {
  try {
    const { id } = req.params;

    // Atomic check-and-set guarantees XP/Gold are awarded at most ONCE per quest
    const quest = await Quest.findOneAndUpdate(
      { _id: id, userId: req.userId, isCompleted: false },
      { $set: { isCompleted: true, completedAt: new Date() } },
      { new: true }
    );

    if (!quest) {
      const exists = await Quest.findOne({ _id: id, userId: req.userId });
      if (!exists) {
        return res.status(404).json({ error: "Quest not found." });
      }
      return res.status(400).json({ error: "Quest has already been cleared." });
    }

    const rankCfg = QUEST_RANK_CONFIG[quest.rank] || QUEST_RANK_CONFIG.E;
    const progression = await awardHunterProgress({
      userId: req.userId,
      baseXp: quest.xpReward,
      goldGain: quest.goldReward,
      studyMinutes: rankCfg.minutes,
      source: "QUEST",
    });

    res.json({ quest, ...progression });
  } catch (err) {
    next(err);
  }
}

export async function deleteQuest(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await Quest.findOneAndDelete({ _id: id, userId: req.userId });
    if (!deleted) {
      return res.status(404).json({ error: "Quest not found." });
    }
    res.json({ ok: true, id: deleted._id.toString() });
  } catch (err) {
    next(err);
  }
}

export async function generateQuests(req, res) {
  const syllabus = String(req.body.syllabus || "").trim();
  if (!syllabus || syllabus.length < 3) {
    return res
      .status(400)
      .json({ error: "Please enter a study topic or syllabus notes." });
  }

  const quests = generateQuestsFromSyllabus(syllabus);
  res.json({ quests });
}

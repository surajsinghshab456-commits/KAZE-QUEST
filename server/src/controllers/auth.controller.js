import bcrypt from "bcryptjs";
import { HUNTER_CLASSES } from "../config/rpgConfig.js";
import { signToken } from "../middleware/auth.js";
import { Quest } from "../models/Quest.js";
import { User } from "../models/User.js";
import { Weapon } from "../models/Weapon.js";
import { ensureWeaponsSeeded, formatSafeUser } from "../utils/progression.js";

export async function register(req, res, next) {
  try {
    await ensureWeaponsSeeded();

    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const hunterClass = String(req.body.hunterClass || "Shadow Assassin");

    if (username.length < 3 || username.length > 24) {
      return res
        .status(400)
        .json({ error: "Hunter Codename must be 3–24 characters." });
    }
    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "Valid email is required." });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters." });
    }
    if (!HUNTER_CLASSES.includes(hunterClass)) {
      return res.status(400).json({ error: "Invalid Hunter Class selected." });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(409).json({
        error:
          existing.email === email
            ? "An awakened hunter with this email already exists."
            : "This Hunter Codename is already claimed.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const starterWeapon = await Weapon.findOne({ unlockLevel: { $lte: 1 } }).sort({
      goldCost: 1,
    });

    const user = await User.create({
      username,
      email,
      passwordHash,
      hunterClass,
      level: 1,
      xp: 0,
      gold: 50,
      streak: 0,
      equippedWeaponId: starterWeapon ? starterWeapon._id : null,
      unlockedWeaponIds: starterWeapon ? [starterWeapon._id] : [],
    });

    await Quest.insertMany([
      {
        userId: user._id,
        title: "Warmup Study Sprint (15 mins)",
        subject: "System Awakening",
        rank: "E",
        xpReward: 25,
        goldReward: 10,
        isDaily: true,
      },
      {
        userId: user._id,
        title: "Core Topic Deep Focus (45 mins)",
        subject: "Primary Craft",
        rank: "C",
        xpReward: 60,
        goldReward: 25,
        isDaily: true,
      },
      {
        userId: user._id,
        title: "Conquer Practice Problem Set (2 hrs)",
        subject: "Dungeon Mastery",
        rank: "A",
        xpReward: 150,
        goldReward: 60,
        isDaily: false,
      },
    ]);

    const token = signToken({ userId: user._id.toString(), username: user.username });
    const safeUser = await formatSafeUser(user._id.toString());

    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const identifier = String(req.body.email || req.body.identifier || "").trim();
    const password = String(req.body.password || "");

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ error: "Email/Username and password are required." });
    }

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid Hunter credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid Hunter credentials." });
    }

    const token = signToken({ userId: user._id.toString(), username: user.username });
    const safeUser = await formatSafeUser(user._id.toString());

    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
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

export async function logout(_req, res) {
  res.json({ ok: true });
}

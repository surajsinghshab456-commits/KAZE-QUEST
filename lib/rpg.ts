export type QuestRank = "E" | "C" | "A" | "S";
export type HunterClass = "Shadow Assassin" | "Arcane Scholar" | "Cyber Samurai";
export type HunterRank = "E-Rank" | "D-Rank" | "C-Rank" | "B-Rank" | "A-Rank" | "S-Rank";

export const QUEST_RANK_CONFIG: Record<
  QuestRank,
  {
    label: string;
    durationLabel: string;
    xp: number;
    gold: number;
    minutes: number;
    color: string;
    border: string;
    bg: string;
    glow: string;
  }
> = {
  E: {
    label: "E-RANK",
    durationLabel: "Easy · 15 mins",
    xp: 25,
    gold: 10,
    minutes: 15,
    color: "text-emerald-400",
    border: "border-emerald-500/40",
    bg: "bg-emerald-500/10",
    glow: "shadow-[0_0_15px_rgba(16,185,129,0.2)]",
  },
  C: {
    label: "C-RANK",
    durationLabel: "Medium · 45 mins",
    xp: 60,
    gold: 25,
    minutes: 45,
    color: "text-cyan-400",
    border: "border-cyan-500/40",
    bg: "bg-cyan-500/10",
    glow: "shadow-[0_0_15px_rgba(6,182,212,0.25)]",
  },
  A: {
    label: "A-RANK",
    durationLabel: "Hard · 2 hrs",
    xp: 150,
    gold: 60,
    minutes: 120,
    color: "text-purple-400",
    border: "border-purple-500/40",
    bg: "bg-purple-500/10",
    glow: "shadow-[0_0_18px_rgba(139,92,246,0.3)]",
  },
  S: {
    label: "S-RANK",
    durationLabel: "Boss Battle · Exam Prep",
    xp: 300,
    gold: 150,
    minutes: 180,
    color: "text-rose-400",
    border: "border-rose-500/50",
    bg: "bg-rose-500/15",
    glow: "shadow-[0_0_22px_rgba(244,63,94,0.35)]",
  },
};

export const HUNTER_CLASSES: Record<
  HunterClass,
  {
    title: HunterClass;
    subtitle: string;
    perk: string;
    accentColor: string;
    borderColor: string;
    glowClass: string;
    description: string;
  }
> = {
  "Shadow Assassin": {
    title: "Shadow Assassin",
    subtitle: "Phantom Strike · Speed Mastery",
    perk: "High-velocity task slayer",
    accentColor: "#8B5CF6",
    borderColor: "border-purple-500/50",
    glowClass: "shadow-neon-purple",
    description:
      "Masters of stealth and intense focus bursts. Eliminates distractions silently and clears quests before dawn.",
  },
  "Arcane Scholar": {
    title: "Arcane Scholar",
    subtitle: "Runic Synthesis · Deep Lore",
    perk: "Dungeon & research tactician",
    accentColor: "#06B6D4",
    borderColor: "border-cyan-500/50",
    glowClass: "shadow-neon-cyan",
    description:
      "Architects of knowledge who decode complex subjects into pure mana. Unmatched inside prolonged Focus Dungeons.",
  },
  "Cyber Samurai": {
    title: "Cyber Samurai",
    subtitle: "Neon Bushido · Iron Streak",
    perk: "Unbreakable daily discipline",
    accentColor: "#F43F5E",
    borderColor: "border-rose-500/50",
    glowClass: "shadow-neon-crimson",
    description:
      "Relentless warriors bound by the System code. Forges multi-week streaks through pure willpower and precision.",
  },
};

export function xpRequiredForLevel(level: number): number {
  return 100 + Math.max(0, level - 1) * 75;
}

export function getHunterRank(level: number): HunterRank {
  if (level >= 12) return "S-Rank";
  if (level >= 9) return "A-Rank";
  if (level >= 7) return "B-Rank";
  if (level >= 5) return "C-Rank";
  if (level >= 3) return "D-Rank";
  return "E-Rank";
}

export function getRankBadgeStyle(rank: HunterRank): string {
  switch (rank) {
    case "S-Rank":
      return "text-rose-300 border-rose-500/60 bg-rose-500/20 shadow-[0_0_16px_rgba(244,63,94,0.45)]";
    case "A-Rank":
      return "text-purple-300 border-purple-500/60 bg-purple-500/20 shadow-[0_0_14px_rgba(139,92,246,0.4)]";
    case "B-Rank":
      return "text-cyan-300 border-cyan-500/60 bg-cyan-500/20";
    case "C-Rank":
      return "text-sky-300 border-sky-500/50 bg-sky-500/15";
    case "D-Rank":
      return "text-emerald-300 border-emerald-500/50 bg-emerald-500/15";
    default:
      return "text-zinc-300 border-zinc-500/50 bg-zinc-500/15";
  }
}

export function applyXpGain(currentLevel: number, currentXp: number, xpToAdd: number) {
  let level = currentLevel;
  let xp = currentXp + xpToAdd;
  let leveledUp = false;
  const levelsGained: number[] = [];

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

export function toDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function calculateUpdatedStreak(
  currentStreak: number,
  lastCompletedDate: Date | null,
  now: Date = new Date()
): { newStreak: number; streakBroken: boolean; alreadyCompletedToday: boolean } {
  const todayKey = toDateKey(now);
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = toDateKey(yesterday);

  if (!lastCompletedDate) {
    return { newStreak: 1, streakBroken: false, alreadyCompletedToday: false };
  }

  const lastKey = toDateKey(lastCompletedDate);
  if (lastKey === todayKey) {
    return {
      newStreak: Math.max(1, currentStreak),
      streakBroken: false,
      alreadyCompletedToday: true,
    };
  }

  if (lastKey === yesterdayKey) {
    return {
      newStreak: currentStreak + 1,
      streakBroken: false,
      alreadyCompletedToday: false,
    };
  }

  // Missed 1+ full day -> Penalty resets streak back to 1 on new completion
  return {
    newStreak: 1,
    streakBroken: currentStreak > 0,
    alreadyCompletedToday: false,
  };
}

export function getEffectiveStreak(currentStreak: number, lastCompletedDate: Date | null): number {
  if (!lastCompletedDate || currentStreak <= 0) return 0;
  const todayKey = toDateKey(new Date());
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = toDateKey(yesterday);
  const lastKey = toDateKey(lastCompletedDate);
  if (lastKey === todayKey || lastKey === yesterdayKey) {
    return currentStreak;
  }
  return 0;
}

export function getRarityStyle(rarity: string) {
  switch (rarity) {
    case "Mythic":
      return {
        text: "text-rose-400",
        border: "border-rose-500/60",
        bg: "bg-rose-500/15",
        glow: "shadow-[0_0_24px_rgba(244,63,94,0.35)]",
      };
    case "Legendary":
      return {
        text: "text-amber-400",
        border: "border-amber-500/60",
        bg: "bg-amber-500/15",
        glow: "shadow-[0_0_22px_rgba(245,158,11,0.3)]",
      };
    case "Epic":
      return {
        text: "text-purple-400",
        border: "border-purple-500/50",
        bg: "bg-purple-500/15",
        glow: "shadow-[0_0_20px_rgba(139,92,246,0.3)]",
      };
    case "Rare":
      return {
        text: "text-cyan-400",
        border: "border-cyan-500/50",
        bg: "bg-cyan-500/15",
        glow: "shadow-[0_0_18px_rgba(6,182,212,0.25)]",
      };
    default:
      return {
        text: "text-zinc-300",
        border: "border-zinc-600/50",
        bg: "bg-zinc-500/10",
        glow: "",
      };
  }
}

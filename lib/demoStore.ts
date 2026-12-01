import {
  applyXpGain,
  calculateUpdatedStreak,
  getEffectiveStreak,
  getHunterRank,
  HunterClass,
  QUEST_RANK_CONFIG,
  QuestRank,
  xpRequiredForLevel,
} from "./rpg";
import { HunterProfile } from "@/components/HunterStatusWindow";
import { QuestItem } from "@/components/DailyQuestsBoard";
import { ArmoryWeapon } from "@/components/ArmoryPanel";
import {
  AnalyticsSummary,
  LeaderboardHunter,
  WeeklyStatPoint,
} from "@/components/AnalyticsAndLeaderboard";
import { UnlockedWeaponSummary } from "@/components/LevelUpModal";

export interface StudyLogEntry {
  id: string;
  dateKey: string;
  xpGained: number;
  minutes: number;
  source: "QUEST" | "FOCUS";
}

export interface StoredAccount {
  id: string;
  username: string;
  email: string;
  password: string;
  hunterClass: HunterClass;
  level: number;
  xp: number;
  gold: number;
  streak: number;
  lastCompletedDate: string | null;
  equippedWeaponId: string | null;
  unlockedWeaponIds: string[];
  quests: QuestItem[];
  studyLogs: StudyLogEntry[];
}

export interface KazeStoreState {
  currentAccountId: string | null;
  accounts: Record<string, StoredAccount>;
}

const STORAGE_KEY = "kaze_quest_frontend_store_v1";

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getLocalDateKeyOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toLocalDateKey(d);
}

export interface BaseWeaponDef {
  id: string;
  name: string;
  description: string;
  rarity: string;
  unlockLevel: number;
  goldCost: number;
  iconName: string;
  statBonus: string;
  xpBonusPct: number;
}

export const DEMO_WEAPONS: BaseWeaponDef[] = [
  {
    id: "w-bokken",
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
    id: "w-grimoire",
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
    id: "w-katana",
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
    id: "w-odachi",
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
    id: "w-daggers",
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
    id: "w-twinblades",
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
    id: "w-greatsword",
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
    id: "w-crown",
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
    id: "w-staff",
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

const NPC_LEADERBOARD_HUNTERS: Omit<LeaderboardHunter, "position" | "isCurrentUser">[] = [
  {
    id: "npc-1",
    username: "SungJinWoo_KR",
    hunterClass: "Shadow Assassin",
    hunterRank: getHunterRank(14),
    level: 14,
    xp: 420,
    streak: 29,
    equippedWeapon: DEMO_WEAPONS[7],
  },
  {
    id: "npc-2",
    username: "Akira_CyberBlade",
    hunterClass: "Cyber Samurai",
    hunterRank: getHunterRank(11),
    level: 11,
    xp: 310,
    streak: 18,
    equippedWeapon: DEMO_WEAPONS[6],
  },
  {
    id: "npc-3",
    username: "Sora_Arcanum",
    hunterClass: "Arcane Scholar",
    hunterRank: getHunterRank(9),
    level: 9,
    xp: 180,
    streak: 14,
    equippedWeapon: DEMO_WEAPONS[5],
  },
  {
    id: "npc-4",
    username: "Ren_Phantom",
    hunterClass: "Shadow Assassin",
    hunterRank: getHunterRank(7),
    level: 7,
    xp: 260,
    streak: 11,
    equippedWeapon: DEMO_WEAPONS[4],
  },
  {
    id: "npc-5",
    username: "Yuki_Algorithm",
    hunterClass: "Arcane Scholar",
    hunterRank: getHunterRank(5),
    level: 5,
    xp: 120,
    streak: 7,
    equippedWeapon: DEMO_WEAPONS[3],
  },
  {
    id: "npc-6",
    username: "Kenji_Protocol",
    hunterClass: "Cyber Samurai",
    hunterRank: getHunterRank(2),
    level: 2,
    xp: 80,
    streak: 3,
    equippedWeapon: DEMO_WEAPONS[1],
  },
];

function createDemoHunterAccount(): StoredAccount {
  const yesterdayIso = new Date(Date.now() - 86400000).toISOString();
  return {
    id: "demo-hunter",
    username: "KazeHunter",
    email: "hunter@kazequest.gg",
    password: "ShadowMonarch123!",
    hunterClass: "Shadow Assassin",
    level: 3,
    xp: 145,
    gold: 210,
    streak: 5,
    lastCompletedDate: yesterdayIso,
    equippedWeaponId: "w-katana",
    unlockedWeaponIds: ["w-bokken", "w-grimoire", "w-katana"],
    quests: [
      {
        id: "q-demo-1",
        title: "Review 25 Japanese Kanji Flashcards",
        subject: "Languages",
        rank: "E",
        xpReward: 25,
        goldReward: 10,
        isCompleted: false,
        isDaily: true,
        createdAt: yesterdayIso,
      },
      {
        id: "q-demo-2",
        title: "Solve 3 Dynamic Programming Problems",
        subject: "Algorithms",
        rank: "C",
        xpReward: 60,
        goldReward: 25,
        isCompleted: false,
        isDaily: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "q-demo-3",
        title: "Deep Dive: Distributed Systems Chapter 4",
        subject: "Computer Science",
        rank: "A",
        xpReward: 150,
        goldReward: 60,
        isCompleted: false,
        isDaily: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "q-demo-4",
        title: "Full Mock Exam Simulation (Timed)",
        subject: "Finals Prep",
        rank: "S",
        xpReward: 300,
        goldReward: 150,
        isCompleted: false,
        isDaily: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "q-demo-5",
        title: "15m Morning Mobility & Hydration",
        subject: "Vitality",
        rank: "E",
        xpReward: 25,
        goldReward: 10,
        isCompleted: false,
        isDaily: true,
        createdAt: new Date().toISOString(),
      },
    ],
    studyLogs: [
      { id: "log-6", dateKey: getLocalDateKeyOffset(6), xpGained: 85, minutes: 60, source: "QUEST" },
      { id: "log-5", dateKey: getLocalDateKeyOffset(5), xpGained: 125, minutes: 95, source: "FOCUS" },
      { id: "log-4", dateKey: getLocalDateKeyOffset(4), xpGained: 60, minutes: 45, source: "QUEST" },
      { id: "log-3", dateKey: getLocalDateKeyOffset(3), xpGained: 190, minutes: 145, source: "QUEST" },
      { id: "log-2", dateKey: getLocalDateKeyOffset(2), xpGained: 110, minutes: 75, source: "FOCUS" },
      { id: "log-1", dateKey: getLocalDateKeyOffset(1), xpGained: 150, minutes: 120, source: "QUEST" },
      { id: "log-0", dateKey: getLocalDateKeyOffset(0), xpGained: 40, minutes: 25, source: "FOCUS" },
    ],
  };
}

function getDefaultStore(): KazeStoreState {
  const demo = createDemoHunterAccount();
  return {
    currentAccountId: null,
    accounts: {
      [demo.id]: demo,
    },
  };
}

export function loadStore(): KazeStoreState {
  if (typeof window === "undefined") {
    return getDefaultStore();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as KazeStoreState;
    if (!parsed || typeof parsed !== "object" || !parsed.accounts) {
      const initial = getDefaultStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    // Ensure demo account always exists
    if (!parsed.accounts["demo-hunter"]) {
      parsed.accounts["demo-hunter"] = createDemoHunterAccount();
    }
    return parsed;
  } catch {
    return getDefaultStore();
  }
}

export function saveStore(store: KazeStoreState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.error("Failed to persist state to localStorage:", err);
  }
}

export function getActiveAccount(): StoredAccount | null {
  const store = loadStore();
  if (!store.currentAccountId) return null;
  const account = store.accounts[store.currentAccountId] ?? null;
  if (!account) return null;

  // Reset daily quests only if they were completed on an earlier calendar day
  const todayKey = toLocalDateKey(new Date());
  let changed = false;
  account.quests = account.quests.map((q) => {
    if (q.isDaily && q.isCompleted && q.completedAt) {
      const completedDay = toLocalDateKey(new Date(q.completedAt));
      if (completedDay < todayKey) {
        changed = true;
        return { ...q, isCompleted: false, completedAt: null };
      }
    }
    return q;
  });
  if (changed) {
    saveStore(store);
  }
  return account;
}

export function loginDemoAccount(): StoredAccount {
  const store = loadStore();
  if (!store.accounts["demo-hunter"]) {
    store.accounts["demo-hunter"] = createDemoHunterAccount();
  }
  store.currentAccountId = "demo-hunter";
  saveStore(store);
  return store.accounts["demo-hunter"];
}

export function loginWithCredentials(
  identifier: string,
  password: string
): { account?: StoredAccount; error?: string } {
  const store = loadStore();
  const normalized = identifier.trim().toLowerCase();
  const found = Object.values(store.accounts).find(
    (acc) =>
      acc.email.toLowerCase() === normalized ||
      acc.username.toLowerCase() === normalized
  );
  if (!found || found.password !== password) {
    return { error: "Invalid Hunter credentials." };
  }
  store.currentAccountId = found.id;
  saveStore(store);
  return { account: found };
}

export function registerAccount({
  username,
  email,
  password,
  hunterClass,
}: {
  username: string;
  email: string;
  password: string;
  hunterClass: HunterClass;
}): { account?: StoredAccount; error?: string } {
  const cleanUser = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanUser.length < 3 || cleanUser.length > 24) {
    return { error: "Hunter Codename must be 3–24 characters." };
  }
  if (!cleanEmail.includes("@")) {
    return { error: "Valid email is required." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const store = loadStore();
  const conflict = Object.values(store.accounts).find(
    (a) =>
      a.email.toLowerCase() === cleanEmail ||
      a.username.toLowerCase() === cleanUser.toLowerCase()
  );
  if (conflict) {
    return {
      error:
        conflict.email.toLowerCase() === cleanEmail
          ? "An awakened hunter with this email already exists."
          : "This Hunter Codename is already claimed.",
    };
  }

  const nowIso = new Date().toISOString();
  const id = `hunter-${Date.now()}`;
  const newAccount: StoredAccount = {
    id,
    username: cleanUser,
    email: cleanEmail,
    password,
    hunterClass,
    level: 1,
    xp: 0,
    gold: 50,
    streak: 0,
    lastCompletedDate: null,
    equippedWeaponId: "w-bokken",
    unlockedWeaponIds: ["w-bokken"],
    quests: [
      {
        id: `q-${Date.now()}-1`,
        title: "Warmup Study Sprint (15 mins)",
        subject: "System Awakening",
        rank: "E",
        xpReward: 25,
        goldReward: 10,
        isCompleted: false,
        isDaily: true,
        createdAt: nowIso,
      },
      {
        id: `q-${Date.now()}-2`,
        title: "Core Topic Deep Focus (45 mins)",
        subject: "Primary Craft",
        rank: "C",
        xpReward: 60,
        goldReward: 25,
        isCompleted: false,
        isDaily: true,
        createdAt: nowIso,
      },
      {
        id: `q-${Date.now()}-3`,
        title: "Conquer Practice Problem Set (2 hrs)",
        subject: "Dungeon Mastery",
        rank: "A",
        xpReward: 150,
        goldReward: 60,
        isCompleted: false,
        isDaily: false,
        createdAt: nowIso,
      },
    ],
    studyLogs: [],
  };

  store.accounts[id] = newAccount;
  store.currentAccountId = id;
  saveStore(store);
  return { account: newAccount };
}

export function logoutCurrentAccount(): void {
  const store = loadStore();
  store.currentAccountId = null;
  saveStore(store);
}

export function syncLevelUnlocks(account: StoredAccount): UnlockedWeaponSummary[] {
  const unlockedSet = new Set(account.unlockedWeaponIds);
  const newlyUnlocked: UnlockedWeaponSummary[] = [];
  for (const w of DEMO_WEAPONS) {
    if (w.unlockLevel <= account.level && !unlockedSet.has(w.id)) {
      unlockedSet.add(w.id);
      newlyUnlocked.push({
        id: w.id,
        name: w.name,
        rarity: w.rarity,
        iconName: w.iconName,
        statBonus: w.statBonus,
      });
    }
  }
  account.unlockedWeaponIds = Array.from(unlockedSet);
  return newlyUnlocked;
}

export function buildHunterProfile(account: StoredAccount): HunterProfile {
  const equipped =
    DEMO_WEAPONS.find((w) => w.id === account.equippedWeaponId) ?? null;
  const lastDate = account.lastCompletedDate
    ? new Date(account.lastCompletedDate)
    : null;

  return {
    id: account.id,
    username: account.username,
    email: account.email,
    hunterClass: account.hunterClass,
    level: account.level,
    xp: account.xp,
    nextLevelXp: xpRequiredForLevel(account.level),
    gold: account.gold,
    streak: account.streak,
    effectiveStreak: getEffectiveStreak(account.streak, lastDate),
    rank: getHunterRank(account.level),
    equippedWeapon: equipped
      ? {
          id: equipped.id,
          name: equipped.name,
          rarity: equipped.rarity,
          iconName: equipped.iconName,
          statBonus: equipped.statBonus,
          xpBonusPct: equipped.xpBonusPct,
        }
      : null,
  };
}

export function buildArmoryWeapons(account: StoredAccount): ArmoryWeapon[] {
  const unlockedSet = new Set(account.unlockedWeaponIds);
  return DEMO_WEAPONS.map((w) => ({
    ...w,
    isUnlocked: unlockedSet.has(w.id) || w.unlockLevel <= account.level,
    isEquipped: account.equippedWeaponId === w.id,
  }));
}

export function buildAnalytics(account: StoredAccount): {
  weeklyStats: WeeklyStatPoint[];
  summary: AnalyticsSummary;
} {
  const days: { dateKey: string; dayLabel: string; shortDate: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      dateKey: toLocalDateKey(d),
      dayLabel: d.toLocaleDateString("en-US", { weekday: "short" }),
      shortDate: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    });
  }

  const grouped = new Map<string, { xpGained: number; minutes: number }>();
  for (const log of account.studyLogs) {
    const prev = grouped.get(log.dateKey) ?? { xpGained: 0, minutes: 0 };
    grouped.set(log.dateKey, {
      xpGained: prev.xpGained + log.xpGained,
      minutes: prev.minutes + log.minutes,
    });
  }

  const weeklyStats: WeeklyStatPoint[] = days.map((d) => {
    const entry = grouped.get(d.dateKey) ?? { xpGained: 0, minutes: 0 };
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

  const totalWeeklyXp = weeklyStats.reduce((s, d) => s + d.xpGained, 0);
  const totalWeeklyMinutes = weeklyStats.reduce((s, d) => s + d.minutes, 0);

  return {
    weeklyStats,
    summary: {
      totalWeeklyXp,
      totalWeeklyMinutes,
      totalWeeklyHours: Number((totalWeeklyMinutes / 60).toFixed(1)),
      activeDays: weeklyStats.filter((d) => d.hasActivity).length,
    },
  };
}

export function buildLeaderboard(account: StoredAccount): LeaderboardHunter[] {
  const equipped =
    DEMO_WEAPONS.find((w) => w.id === account.equippedWeaponId) ?? null;
  const lastDate = account.lastCompletedDate
    ? new Date(account.lastCompletedDate)
    : null;

  const entries: Omit<LeaderboardHunter, "position">[] = [
    ...NPC_LEADERBOARD_HUNTERS.map((npc) => ({ ...npc, isCurrentUser: false })),
    {
      id: account.id,
      username: account.username,
      hunterClass: account.hunterClass,
      hunterRank: getHunterRank(account.level),
      level: account.level,
      xp: account.xp,
      streak: getEffectiveStreak(account.streak, lastDate),
      equippedWeapon: equipped,
      isCurrentUser: true,
    },
  ];

  entries.sort((a, b) => {
    if (b.level !== a.level) return b.level - a.level;
    if (b.xp !== a.xp) return b.xp - a.xp;
    return b.streak - a.streak;
  });

  return entries.map((e, idx) => ({ ...e, position: idx + 1 }));
}

export function applyProgressToAccount(
  account: StoredAccount,
  {
    baseXp,
    goldGain,
    studyMinutes,
    source,
  }: {
    baseXp: number;
    goldGain: number;
    studyMinutes: number;
    source: "QUEST" | "FOCUS";
  }
) {
  const equipped =
    DEMO_WEAPONS.find((w) => w.id === account.equippedWeaponId) ?? null;
  const bonusPct = equipped?.xpBonusPct ?? 0;
  const finalXpGain = Math.round(baseXp * (1 + bonusPct / 100));

  const { level, xp, leveledUp, levelsGained } = applyXpGain(
    account.level,
    account.xp,
    finalXpGain
  );

  const now = new Date();
  const lastDate = account.lastCompletedDate
    ? new Date(account.lastCompletedDate)
    : null;

  const { newStreak } = calculateUpdatedStreak(account.streak, lastDate, now);

  account.level = level;
  account.xp = xp;
  account.gold += goldGain;
  account.streak = newStreak;
  account.lastCompletedDate = now.toISOString();

  account.studyLogs.push({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateKey: toLocalDateKey(now),
    xpGained: finalXpGain,
    minutes: studyMinutes,
    source,
  });

  const newlyUnlockedWeapons = syncLevelUnlocks(account);

  return {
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
    newlyUnlockedWeapons,
  };
}

export function createQuestInStore(
  accountId: string,
  payload: { title: string; subject: string; rank: QuestRank; isDaily: boolean }
): QuestItem | null {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return null;

  const cfg = QUEST_RANK_CONFIG[payload.rank] ?? QUEST_RANK_CONFIG.E;
  const newQuest: QuestItem = {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: payload.title.trim(),
    subject: payload.subject.trim() || "General",
    rank: payload.rank,
    xpReward: cfg.xp,
    goldReward: cfg.gold,
    isCompleted: false,
    isDaily: payload.isDaily,
    createdAt: new Date().toISOString(),
  };

  acc.quests = [newQuest, ...acc.quests];
  saveStore(store);
  return newQuest;
}

export function updateQuestInStore(
  accountId: string,
  questId: string,
  payload: { title: string; subject: string; rank: QuestRank; isDaily: boolean }
): QuestItem | null {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return null;

  const idx = acc.quests.findIndex((q) => q.id === questId);
  if (idx === -1) return null;

  // Prevent editing an already-completed quest
  if (acc.quests[idx].isCompleted) return acc.quests[idx];

  const cfg = QUEST_RANK_CONFIG[payload.rank] ?? QUEST_RANK_CONFIG.E;
  const updated: QuestItem = {
    ...acc.quests[idx],
    title: payload.title.trim(),
    subject: payload.subject.trim() || "General",
    rank: payload.rank,
    xpReward: cfg.xp,
    goldReward: cfg.gold,
    isDaily: payload.isDaily,
  };

  acc.quests[idx] = updated;
  saveStore(store);
  return updated;
}

export function completeQuestInStore(accountId: string, questId: string) {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return { error: "Account not found." };

  const quest = acc.quests.find((q) => q.id === questId);
  if (!quest) return { error: "Quest not found." };

  // Strict guard: XP and Gold can only be awarded ONCE per quest completion
  if (quest.isCompleted) {
    return { error: "Quest has already been cleared." };
  }

  quest.isCompleted = true;
  quest.completedAt = new Date().toISOString();
  const rankCfg = QUEST_RANK_CONFIG[quest.rank] ?? QUEST_RANK_CONFIG.E;

  const progress = applyProgressToAccount(acc, {
    baseXp: quest.xpReward,
    goldGain: quest.goldReward,
    studyMinutes: rankCfg.minutes,
    source: "QUEST",
  });

  saveStore(store);
  return { account: acc, quest, ...progress };
}

export function deleteQuestInStore(accountId: string, questId: string): boolean {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return false;
  acc.quests = acc.quests.filter((q) => q.id !== questId);
  saveStore(store);
  return true;
}

export function completeFocusInStore(accountId: string, minutes: number) {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return { error: "Account not found." };

  const safeMinutes = Math.min(120, Math.max(5, Math.round(minutes)));
  const baseXp =
    safeMinutes === 25 ? 40 : Math.max(15, Math.round((safeMinutes / 25) * 40));
  const goldGain = Math.max(8, Math.round((safeMinutes / 25) * 15));

  const progress = applyProgressToAccount(acc, {
    baseXp,
    goldGain,
    studyMinutes: safeMinutes,
    source: "FOCUS",
  });

  saveStore(store);
  return { account: acc, ...progress };
}

export function buyWeaponInStore(accountId: string, weaponId: string) {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return { error: "Account not found." };

  const weapon = DEMO_WEAPONS.find((w) => w.id === weaponId);
  if (!weapon) return { error: "Weapon not found." };

  const unlockedSet = new Set(acc.unlockedWeaponIds);
  if (unlockedSet.has(weapon.id) || weapon.unlockLevel <= acc.level) {
    return { error: "You already own this weapon in your Armory." };
  }

  if (acc.gold < weapon.goldCost) {
    return {
      error: `Insufficient Gold. Need ${weapon.goldCost} Gold (you have ${acc.gold}).`,
    };
  }

  acc.gold -= weapon.goldCost;
  acc.unlockedWeaponIds.push(weapon.id);
  saveStore(store);
  return { account: acc, unlockedWeapon: weapon };
}

export function equipWeaponInStore(accountId: string, weaponId: string) {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return { error: "Account not found." };

  const weapon = DEMO_WEAPONS.find((w) => w.id === weaponId);
  if (!weapon) return { error: "Weapon not found." };

  const isUnlocked =
    acc.unlockedWeaponIds.includes(weapon.id) || weapon.unlockLevel <= acc.level;
  if (!isUnlocked) {
    return { error: "Unlock or purchase this weapon before equipping it." };
  }

  if (!acc.unlockedWeaponIds.includes(weapon.id)) {
    acc.unlockedWeaponIds.push(weapon.id);
  }
  acc.equippedWeaponId = weapon.id;
  saveStore(store);
  return { account: acc, equippedWeapon: weapon };
}

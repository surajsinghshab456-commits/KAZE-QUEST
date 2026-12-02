export const HUNTER_CLASSES = [
  "Shadow Assassin",
  "Arcane Scholar",
  "Cyber Samurai",
];

export const QUEST_RANK_CONFIG = {
  E: { label: "E-RANK", durationLabel: "Easy · 15 mins", xp: 25, gold: 10, minutes: 15 },
  C: { label: "C-RANK", durationLabel: "Medium · 45 mins", xp: 60, gold: 25, minutes: 45 },
  A: { label: "A-RANK", durationLabel: "Hard · 2 hrs", xp: 150, gold: 60, minutes: 120 },
  S: { label: "S-RANK", durationLabel: "Boss Battle · Exam Prep", xp: 300, gold: 150, minutes: 180 },
};

export const DEFAULT_WEAPONS = [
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

export const ACHIEVEMENT_DEFINITIONS = [
  {
    key: "FIRST_QUEST",
    title: "System Awakened",
    description: "Complete your very first study quest.",
    rewardGold: 25,
  },
  {
    key: "STREAK_3",
    title: "Iron Discipline",
    description: "Maintain a 3-day consecutive study streak.",
    rewardGold: 50,
  },
  {
    key: "STREAK_7",
    title: "Shadow Monarch Flame",
    description: "Maintain a 7-day consecutive study streak.",
    rewardGold: 150,
  },
  {
    key: "LEVEL_5",
    title: "C-Rank Ascendant",
    description: "Reach Hunter Level 5.",
    rewardGold: 100,
  },
  {
    key: "LEVEL_10",
    title: "Sovereign Candidate",
    description: "Reach Hunter Level 10.",
    rewardGold: 250,
  },
  {
    key: "FOCUS_MASTER",
    title: "Dungeon Raider",
    description: "Complete at least 3 Focus Dungeon study sessions.",
    rewardGold: 75,
  },
  {
    key: "ARSENAL_COLLECTOR",
    title: "Armory Collector",
    description: "Unlock 4 or more weapons in the Armory.",
    rewardGold: 100,
  },
];

export function xpRequiredForLevel(level) {
  return 100 + Math.max(0, level - 1) * 75;
}

export function getHunterRank(level) {
  if (level >= 12) return "S-Rank";
  if (level >= 9) return "A-Rank";
  if (level >= 7) return "B-Rank";
  if (level >= 5) return "C-Rank";
  if (level >= 3) return "D-Rank";
  return "E-Rank";
}

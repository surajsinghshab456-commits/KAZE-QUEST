"use client";

import React from "react";
import { motion } from "framer-motion";
import { Coins, Flame, Shield, Sparkles, Swords } from "lucide-react";
import { HunterAvatar, WeaponIcon } from "./HunterAvatar";
import { HoloCard } from "./HoloCard";
import {
  getRankBadgeStyle,
  getRarityStyle,
  HunterRank,
} from "@/lib/rpg";

export interface EquippedWeapon {
  id: string;
  name: string;
  rarity: string;
  iconName: string;
  statBonus: string;
  xpBonusPct: number;
}

export interface HunterProfile {
  id: string;
  username: string;
  email: string;
  hunterClass: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  gold: number;
  streak: number;
  effectiveStreak: number;
  rank: HunterRank;
  equippedWeapon: EquippedWeapon | null;
}

export interface DayStreakPoint {
  dateKey: string;
  dayLabel: string;
  hasActivity: boolean;
  xpGained: number;
}

export function HunterStatusWindow({
  user,
  weeklyStats,
  onOpenArmory,
  reducedMotion = false,
}: {
  user: HunterProfile;
  weeklyStats: DayStreakPoint[];
  onOpenArmory: () => void;
  reducedMotion?: boolean;
}) {
  const xpPct = Math.min(100, Math.round((user.xp / Math.max(1, user.nextLevelXp)) * 100));
  const weaponRarity = user.equippedWeapon
    ? getRarityStyle(user.equippedWeapon.rarity)
    : null;
  const auraColor =
    user.hunterClass === "Arcane Scholar"
      ? "#06B6D4"
      : user.hunterClass === "Cyber Samurai"
      ? "#F43F5E"
      : "#8B5CF6";

  return (
    <HoloCard
      spotlightColor="rgba(139, 92, 246, 0.2)"
      reducedMotion={reducedMotion}
    >
      <div className="relative border border-purple-500/40 p-5 shadow-neon-purple hud-panel">
      {/* Top Neon Accent Line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-cyan-400 to-rose-500" />

      {/* Header Row */}
      <div className="mb-4 flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-cyan-400" />
          <span className="font-display text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
            STATUS WINDOW
          </span>
        </div>
        <span
          className={`rounded-sm border px-2.5 py-0.5 font-display text-xs font-bold tracking-wider ${getRankBadgeStyle(
            user.rank
          )}`}
        >
          {user.rank}
        </span>
      </div>

      {/* Avatar + Identity */}
      <div className="flex items-center gap-4">
        <div className="group/avatar relative shrink-0">
          {/* Animated SVG Class Aura Ring */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className={`pointer-events-none absolute -inset-2 h-[94px] w-[94px] ${
              reducedMotion ? "opacity-60" : "animate-[spin_14s_linear_infinite]"
            }`}
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={auraColor}
              strokeWidth="1.5"
              strokeDasharray="10 6 4 6"
              strokeOpacity="0.8"
            />
            <circle
              cx="50"
              cy="50"
              r="41"
              fill="none"
              stroke="#06B6D4"
              strokeWidth="1"
              strokeDasharray="3 8"
              strokeOpacity="0.6"
            />
          </svg>
          <div
            className={`relative rounded-full ${
              reducedMotion ? "" : "animate-pulse-glow"
            }`}
          >
            <HunterAvatar hunterClass={user.hunterClass} size={78} />
          </div>
          <div className="absolute -bottom-1 -right-1 rounded-sm border border-cyan-400/70 bg-[#09090B] px-1.5 py-0.5 font-display text-[11px] font-bold text-cyan-300">
            LV.{user.level}
          </div>

          {/* Hover Badge showing Equipped Weapon Stats */}
          <div className="pointer-events-none absolute -top-10 left-1/2 z-20 hidden w-max -translate-x-1/2 whitespace-nowrap border border-cyan-400/60 bg-[#090A12]/95 px-2.5 py-1 font-hud text-[11px] font-bold text-cyan-200 shadow-neon-cyan group-hover/avatar:block hud-clip-sm">
            {user.equippedWeapon
              ? `${user.equippedWeapon.name}: ${user.equippedWeapon.statBonus}`
              : "No Weapon Equipped"}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-xl font-extrabold tracking-wide text-white">
            {user.username}
          </h2>
          <p className="font-hud text-sm font-semibold uppercase tracking-wider text-purple-300">
            {user.hunterClass}
          </p>

          {/* Equipped Gear Badge */}
          <button
            onClick={onOpenArmory}
            className={`mt-2 flex w-full items-center justify-between gap-2 border px-2.5 py-1.5 text-left transition hover:brightness-125 hud-clip-sm ${
              weaponRarity
                ? `${weaponRarity.border} ${weaponRarity.bg}`
                : "border-zinc-700 bg-zinc-900/70"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              {user.equippedWeapon ? (
                <WeaponIcon iconName={user.equippedWeapon.iconName} size={22} />
              ) : (
                <Swords className="h-4 w-4 text-zinc-400" />
              )}
              <div className="min-w-0">
                <p className="truncate font-hud text-xs font-bold text-zinc-100">
                  {user.equippedWeapon ? user.equippedWeapon.name : "No Gear Equipped"}
                </p>
                <p className="truncate text-[10px] text-cyan-300/90">
                  {user.equippedWeapon
                    ? user.equippedWeapon.statBonus
                    : "Visit Armory to equip"}
                </p>
              </div>
            </div>
            <span className="shrink-0 font-hud text-[10px] uppercase tracking-wider text-zinc-400">
              GEAR
            </span>
          </button>
        </div>
      </div>

      {/* Animated XP Progress Bar */}
      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1 font-display tracking-wider text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            EXPERIENCE
          </span>
          <span className="font-hud text-sm font-bold text-cyan-300">
            {user.xp} <span className="text-zinc-500">/ {user.nextLevelXp} XP</span>
          </span>
        </div>

        <div className="relative h-3.5 w-full overflow-hidden rounded-sm border border-purple-500/40 bg-zinc-950/90">
          <motion.div
            className="relative h-full overflow-hidden bg-gradient-to-r from-purple-600 via-cyan-400 to-purple-500 shadow-[0_0_14px_rgba(6,182,212,0.8)]"
            initial={{ width: 0 }}
            animate={{ width: `${xpPct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          >
            {!reducedMotion && (
              <div className="xp-liquid-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
            )}
          </motion.div>
        </div>
        <div className="mt-1 flex justify-between font-hud text-[11px] text-zinc-500">
          <span>{xpPct}% TO LEVEL {user.level + 1}</span>
          <span>{Math.max(0, user.nextLevelXp - user.xp)} XP LEFT</span>
        </div>
      </div>

      {/* Currency & Streak Counters */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="border border-amber-500/35 bg-amber-500/10 p-3 hud-clip-sm">
          <div className="flex items-center gap-1.5 font-hud text-xs uppercase tracking-wider text-amber-300/80">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            Gold Coins
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-amber-300">
            {user.gold.toLocaleString()}
          </p>
        </div>

        <div className="border border-rose-500/40 bg-rose-500/10 p-3 shadow-[0_0_16px_rgba(244,63,94,0.18)] hud-clip-sm">
          <div className="flex items-center gap-1.5 font-hud text-xs uppercase tracking-wider text-rose-300/90">
            <Flame className="h-3.5 w-3.5 animate-pulse text-rose-400" />
            Daily Streak
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-rose-300 hud-text-glow-crimson">
            {user.effectiveStreak}{" "}
            <span className="font-hud text-sm font-medium text-rose-200/70">DAYS</span>
          </p>
        </div>
      </div>

      {/* 7-Day Streak Calendar Bar */}
      <div className="mt-4 border border-zinc-800/90 bg-black/40 p-3 hud-clip-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-hud text-xs font-semibold uppercase tracking-widest text-zinc-400">
            7-Day Streak Matrix
          </span>
          <span className="font-hud text-[11px] text-zinc-500">
            1+ Quest/Day Keeps Flame Alive
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {weeklyStats.map((day) => (
            <div
              key={day.dateKey}
              title={`${day.dateKey}: ${day.xpGained} XP`}
              className={`flex flex-col items-center rounded-sm border py-1.5 transition ${
                day.hasActivity
                  ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.22)]"
                  : "border-zinc-800 bg-zinc-900/50 text-zinc-600"
              }`}
            >
              <span className="font-hud text-[10px] font-bold uppercase">
                {day.dayLabel}
              </span>
              <span className="mt-1">
                {day.hasActivity ? (
                  <Flame className="h-3.5 w-3.5 text-rose-400" />
                ) : (
                  <span className="block h-2 w-2 rounded-full bg-zinc-700" />
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
    </HoloCard>
  );
}

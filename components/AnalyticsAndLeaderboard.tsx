"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Clock, Flame, Trophy, Zap } from "lucide-react";
import { getRankBadgeStyle, HunterRank } from "@/lib/rpg";
import { WeaponIcon } from "./HunterAvatar";

export interface WeeklyStatPoint {
  dateKey: string;
  dayLabel: string;
  shortDate: string;
  xpGained: number;
  minutes: number;
  hoursStudied: number;
  hasActivity: boolean;
}

export interface AnalyticsSummary {
  totalWeeklyXp: number;
  totalWeeklyMinutes: number;
  totalWeeklyHours: number;
  activeDays: number;
}

export interface LeaderboardHunter {
  position: number;
  id: string;
  username: string;
  hunterClass: string;
  hunterRank: HunterRank;
  level: number;
  xp: number;
  streak: number;
  isCurrentUser: boolean;
  equippedWeapon: {
    id: string;
    name: string;
    rarity: string;
    iconName: string;
    statBonus: string;
  } | null;
}

export function AnalyticsAndLeaderboard({
  weeklyStats,
  summary,
  leaderboard,
}: {
  weeklyStats: WeeklyStatPoint[];
  summary: AnalyticsSummary;
  leaderboard: LeaderboardHunter[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Study Analytics Chart */}
      <div className="relative border border-cyan-500/35 p-5 shadow-neon-cyan hud-panel lg:col-span-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 to-purple-500" />

        <div className="mb-4 flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <h2 className="font-display text-base font-bold uppercase tracking-[0.16em] text-white">
              7-DAY STUDY ANALYTICS
            </h2>
          </div>
          <span className="font-hud text-xs uppercase tracking-wider text-zinc-400">
            XP & STUDY HOURS
          </span>
        </div>

        {/* Summary KPI Strip */}
        <div className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="border border-cyan-500/30 bg-cyan-500/10 p-2.5 sm:p-3 hud-clip-sm">
            <div className="flex items-center gap-1 font-hud text-[10px] uppercase text-cyan-300/80 sm:text-[11px]">
              <Zap className="h-3.5 w-3.5 shrink-0" /> Weekly XP
            </div>
            <p className="mt-1 font-display text-base font-bold text-cyan-300 sm:text-xl">
              {summary.totalWeeklyXp.toLocaleString()}
            </p>
          </div>
          <div className="border border-purple-500/30 bg-purple-500/10 p-2.5 sm:p-3 hud-clip-sm">
            <div className="flex items-center gap-1 font-hud text-[10px] uppercase text-purple-300/80 sm:text-[11px]">
              <Clock className="h-3.5 w-3.5 shrink-0" /> Study Time
            </div>
            <p className="mt-1 font-display text-base font-bold text-purple-300 sm:text-xl">
              {summary.totalWeeklyHours}h
            </p>
          </div>
          <div className="border border-rose-500/30 bg-rose-500/10 p-2.5 sm:p-3 hud-clip-sm">
            <div className="flex items-center gap-1 font-hud text-[10px] uppercase text-rose-300/80 sm:text-[11px]">
              <Flame className="h-3.5 w-3.5 shrink-0" /> Active Days
            </div>
            <p className="mt-1 font-display text-base font-bold text-rose-300 sm:text-xl">
              {summary.activeDays}/7
            </p>
          </div>
        </div>

        {/* Recharts BarChart */}
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklyStats}
              margin={{ top: 10, right: 8, left: -14, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.16)" />
              <XAxis
                dataKey="dayLabel"
                stroke="#71717A"
                tick={{ fill: "#A1A1AA", fontSize: 12 }}
              />
              <YAxis
                yAxisId="xp"
                stroke="#06B6D4"
                tick={{ fill: "#67E8F9", fontSize: 11 }}
              />
              <YAxis
                yAxisId="hours"
                orientation="right"
                stroke="#8B5CF6"
                tick={{ fill: "#C4B5FD", fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: "rgba(139,92,246,0.08)" }}
                contentStyle={{
                  backgroundColor: "#0B0C14",
                  border: "1px solid rgba(6,182,212,0.5)",
                  borderRadius: "4px",
                  color: "#F4F4F5",
                }}
              />
              <Bar
                yAxisId="xp"
                dataKey="xpGained"
                name="XP Gained"
                fill="#06B6D4"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                yAxisId="hours"
                dataKey="hoursStudied"
                name="Hours Studied"
                fill="#8B5CF6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Guild Leaderboard */}
      <div className="relative border border-purple-500/35 p-5 shadow-neon-purple hud-panel lg:col-span-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-rose-500 to-amber-400" />

        <div className="mb-4 flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-base font-bold uppercase tracking-[0.16em] text-white">
              GUILD HUNTER LEADERBOARD
            </h2>
          </div>
          <span className="font-hud text-xs uppercase tracking-wider text-zinc-400">
            TOP AWAKENED STUDENTS
          </span>
        </div>

        <div className="max-h-[370px] space-y-2.5 overflow-y-auto pr-1">
          {leaderboard.map((hunter) => (
            <div
              key={hunter.id}
              className={`flex items-center justify-between gap-3 border p-3 transition hud-clip-sm ${
                hunter.isCurrentUser
                  ? "border-cyan-400/80 bg-cyan-500/15 shadow-[0_0_18px_rgba(6,182,212,0.22)]"
                  : "border-zinc-800/90 bg-black/35 hover:border-zinc-700"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center border font-display text-xs font-black hud-clip-sm ${
                    hunter.position === 1
                      ? "border-amber-400/70 bg-amber-500/20 text-amber-300"
                      : hunter.position === 2
                      ? "border-zinc-300/60 bg-zinc-400/15 text-zinc-200"
                      : hunter.position === 3
                      ? "border-rose-400/60 bg-rose-500/20 text-rose-300"
                      : "border-zinc-700 bg-zinc-900 text-zinc-400"
                  }`}
                >
                  #{hunter.position}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-sm font-bold text-white">
                      {hunter.username}
                    </span>
                    {hunter.isCurrentUser && (
                      <span className="rounded-sm border border-cyan-400/60 bg-cyan-500/20 px-1.5 py-0.5 font-hud text-[10px] font-bold uppercase text-cyan-200">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 font-hud text-xs text-zinc-400">
                    <span>{hunter.hunterClass}</span>
                    {hunter.equippedWeapon && (
                      <span className="inline-flex items-center gap-1 text-zinc-300">
                        · <WeaponIcon iconName={hunter.equippedWeapon.iconName} size={14} />{" "}
                        {hunter.equippedWeapon.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 text-right">
                <span
                  className={`hidden rounded-sm border px-2 py-0.5 font-display text-[10px] font-bold sm:inline-block ${getRankBadgeStyle(
                    hunter.hunterRank
                  )}`}
                >
                  {hunter.hunterRank}
                </span>

                <div>
                  <div className="font-display text-sm font-bold text-purple-300">
                    LV. {hunter.level}
                  </div>
                  <div className="flex items-center justify-end gap-1 font-hud text-xs text-rose-300">
                    <Flame className="h-3 w-3 text-rose-400" />
                    {hunter.streak}d
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

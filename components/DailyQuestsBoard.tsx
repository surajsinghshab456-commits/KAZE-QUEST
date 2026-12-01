"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Coins,
  Pencil,
  Plus,
  Repeat,
  Skull,
  Sword,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { QUEST_RANK_CONFIG, QuestRank } from "@/lib/rpg";
import { HoloCard } from "./HoloCard";

export interface QuestItem {
  id: string;
  title: string;
  subject: string;
  rank: QuestRank;
  xpReward: number;
  goldReward: number;
  isCompleted: boolean;
  isDaily: boolean;
  completedAt?: string | null;
  createdAt: string;
}

export function DailyQuestsBoard({
  quests,
  weeklyDamage = 0,
  onOpenAiGenerator,
  reducedMotion = false,
  onCreateQuest,
  onUpdateQuest,
  onCompleteQuest,
  onDeleteQuest,
}: {
  quests: QuestItem[];
  weeklyDamage?: number;
  onOpenAiGenerator?: () => void;
  reducedMotion?: boolean;
  onCreateQuest: (payload: {
    title: string;
    subject: string;
    rank: QuestRank;
    isDaily: boolean;
  }) => Promise<void>;
  onUpdateQuest: (
    id: string,
    payload: { title: string; subject: string; rank: QuestRank; isDaily: boolean }
  ) => Promise<void>;
  onCompleteQuest: (quest: QuestItem) => Promise<void>;
  onDeleteQuest: (id: string) => Promise<void>;
}) {
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "COMPLETED" | "DAILY">("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [rank, setRank] = useState<QuestRank>("E");
  const [isDaily, setIsDaily] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [slashingId, setSlashingId] = useState<string | null>(null);
  const [completingIds, setCompletingIds] = useState<Set<string>>(new Set());
  const [bossShaking, setBossShaking] = useState(false);
  const [lastHitDmg, setLastHitDmg] = useState<number | null>(null);
  const prevDamageRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevDamageRef.current !== null && weeklyDamage > prevDamageRef.current) {
      const delta = weeklyDamage - prevDamageRef.current;
      setLastHitDmg(delta);
      setBossShaking(true);
      const t = setTimeout(() => {
        setBossShaking(false);
        setLastHitDmg(null);
      }, 900);
      prevDamageRef.current = weeklyDamage;
      return () => clearTimeout(t);
    }
    prevDamageRef.current = weeklyDamage;
  }, [weeklyDamage]);

  // Weekly Boss Raid HP calculation (1000 HP per boss phase)
  const bossMaxHp = 1000;
  const bossPhase = Math.floor(weeklyDamage / bossMaxHp) + 1;
  const phaseDamage = weeklyDamage % bossMaxHp;
  const bossCurrentHp =
    weeklyDamage > 0 && phaseDamage === 0 ? 0 : bossMaxHp - phaseDamage;
  const bossHpPct = Math.max(0, Math.min(100, Math.round((bossCurrentHp / bossMaxHp) * 100)));

  const openCreateForm = () => {
    setEditingId(null);
    setTitle("");
    setSubject("");
    setRank("E");
    setIsDaily(true);
    setShowForm(true);
  };

  const openEditForm = (q: QuestItem) => {
    setEditingId(q.id);
    setTitle(q.title);
    setSubject(q.subject);
    setRank(q.rank);
    setIsDaily(q.isDaily);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdateQuest(editingId, {
          title: title.trim(),
          subject: subject.trim() || "General",
          rank,
          isDaily,
        });
      } else {
        await onCreateQuest({
          title: title.trim(),
          subject: subject.trim() || "General",
          rank,
          isDaily,
        });
      }
      setShowForm(false);
      setEditingId(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async (q: QuestItem) => {
    if (q.isCompleted || completingIds.has(q.id)) return;
    setCompletingIds((prev) => new Set(prev).add(q.id));
    setSlashingId(q.id);
    try {
      await onCompleteQuest(q);
    } finally {
      setTimeout(() => {
        setSlashingId((curr) => (curr === q.id ? null : curr));
        setCompletingIds((prev) => {
          const next = new Set(prev);
          next.delete(q.id);
          return next;
        });
      }, 420);
    }
  };

  const filteredQuests = quests.filter((q) => {
    if (filter === "ACTIVE") return !q.isCompleted;
    if (filter === "COMPLETED") return q.isCompleted;
    if (filter === "DAILY") return q.isDaily;
    return true;
  });

  const activeCount = quests.filter((q) => !q.isCompleted).length;
  const completedCount = quests.filter((q) => q.isCompleted).length;

  return (
    <HoloCard
      spotlightColor="rgba(6, 182, 212, 0.16)"
      reducedMotion={reducedMotion}
    >
      <div className="relative border border-cyan-500/35 p-5 shadow-neon-cyan hud-panel">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-purple-500 to-cyan-400" />

        {/* Weekly Boss Raid Progress Banner */}
        <div className="mb-4 border border-rose-500/45 bg-gradient-to-r from-rose-950/50 via-[#120D1A]/90 to-purple-950/40 p-3.5 shadow-[0_0_20px_rgba(244,63,94,0.18)] hud-clip-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 items-center justify-center border border-rose-500/60 bg-rose-500/20 text-rose-300 ${
                  bossShaking && !reducedMotion ? "boss-shake" : ""
                }`}
              >
                <Skull className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-rose-300 hud-text-glow-crimson">
                    WEEKLY BOSS: THE PROCRASTINATION DEMON
                  </span>
                  {bossPhase > 1 && (
                    <span className="rounded-sm border border-amber-400/50 bg-amber-500/15 px-1.5 py-0.5 font-hud text-[10px] font-bold uppercase text-amber-300">
                      PHASE {bossPhase}
                    </span>
                  )}
                </div>
                <p className="font-hud text-[11px] uppercase tracking-wider text-zinc-400">
                  EVERY QUEST &amp; FOCUS XP DEALS DIRECT BOSS DAMAGE
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {lastHitDmg !== null && (
                <motion.span
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: -4 }}
                  className="font-display text-xs font-black text-amber-300"
                >
                  -{lastHitDmg} HP!
                </motion.span>
              )}
              <span className="font-display text-xs font-bold text-rose-200">
                HP: {bossCurrentHp}/{bossMaxHp}
              </span>
            </div>
          </div>

          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-sm border border-rose-500/40 bg-zinc-950">
            <motion.div
              className="h-full bg-gradient-to-r from-rose-600 via-rose-400 to-amber-400 shadow-[0_0_12px_rgba(244,63,94,0.75)]"
              initial={false}
              animate={{ width: `${bossHpPct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
            />
          </div>
        </div>

        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Sword className="h-4 w-4 text-cyan-400" />
              <h2 className="font-display text-base font-bold uppercase tracking-[0.18em] text-white">
                DAILY QUESTS & MISSIONS
              </h2>
            </div>
            <p className="mt-0.5 font-hud text-xs tracking-wider text-zinc-400">
              {activeCount} ACTIVE · {completedCount} CLEARED TODAY
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenAiGenerator && (
              <button
                onClick={onOpenAiGenerator}
                className="inline-flex items-center gap-1.5 border border-purple-400/70 bg-purple-500/20 px-3 py-2 font-display text-xs font-bold uppercase tracking-wider text-purple-200 shadow-neon-purple transition hover:bg-purple-500/35 hud-clip-sm"
              >
                <Zap className="h-3.5 w-3.5 text-cyan-300" />
                AI Quest Generator
              </button>
            )}

            <button
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 border border-cyan-400/60 bg-cyan-500/15 px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-200 transition hover:bg-cyan-500/25 hud-clip-sm"
            >
              <Plus className="h-4 w-4" />
              Issue Quest
            </button>
          </div>
        </div>

      {/* Filter Bar */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(["ALL", "ACTIVE", "DAILY", "COMPLETED"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`border px-3 py-1 font-hud text-xs font-bold uppercase tracking-wider transition hud-clip-sm ${
              filter === tab
                ? "border-purple-400/70 bg-purple-500/25 text-purple-200"
                : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Create / Edit Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="mb-5 overflow-hidden border border-purple-500/40 bg-[#0A0B12]/90 p-4 hud-clip-sm"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-xs font-bold uppercase tracking-widest text-purple-300">
                {editingId ? "Modify Quest Parameters" : "Create New System Quest"}
              </span>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-zinc-500 hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block font-hud text-xs uppercase tracking-wider text-zinc-400">
                  Quest Objective
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Complete Linear Algebra Problem Set 3"
                  className="w-full border border-zinc-700 bg-zinc-950/90 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-hud text-xs uppercase tracking-wider text-zinc-400">
                  Subject / Domain
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Computer Science, Math, Fitness"
                  className="w-full border border-zinc-700 bg-zinc-950/90 px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2.5 border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={isDaily}
                    onChange={(e) => setIsDaily(e.target.checked)}
                    className="h-4 w-4 accent-cyan-400"
                  />
                  <Repeat className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="font-hud text-xs uppercase tracking-wider">
                    Recurring Daily Habit
                  </span>
                </label>
              </div>
            </div>

            {/* Difficulty Rank Cards */}
            <div className="mt-3">
              <label className="mb-1.5 block font-hud text-xs uppercase tracking-wider text-zinc-400">
                Difficulty Rank & Bounty
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(["E", "C", "A", "S"] as QuestRank[]).map((r) => {
                  const cfg = QUEST_RANK_CONFIG[r];
                  const selected = rank === r;
                  return (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setRank(r)}
                      className={`border p-2.5 text-left transition hud-clip-sm ${
                        selected
                          ? `${cfg.border} ${cfg.bg} ${cfg.glow}`
                          : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                      }`}
                    >
                      <div className={`font-display text-xs font-bold ${cfg.color}`}>
                        {cfg.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-400">
                        {cfg.durationLabel}
                      </div>
                      <div className="mt-1 font-hud text-xs font-bold text-zinc-200">
                        +{cfg.xp} XP · +{cfg.gold} G
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-zinc-700 px-4 py-1.5 font-hud text-xs uppercase tracking-wider text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="border border-purple-400/70 bg-purple-600/30 px-5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-purple-100 hover:bg-purple-600/50 disabled:opacity-50 hud-clip-sm"
              >
                {submitting ? "Syncing..." : editingId ? "Save Changes" : "Deploy Quest"}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Quest List */}
      <div className="space-y-2.5">
        {filteredQuests.length === 0 ? (
          <div className="border border-dashed border-zinc-800 bg-black/30 p-8 text-center">
            <p className="font-display text-sm uppercase tracking-widest text-zinc-500">
              No Quests In This Sector
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Click &quot;Issue Quest&quot; above to add a study goal or daily habit.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredQuests.map((quest) => {
              const cfg = QUEST_RANK_CONFIG[quest.rank] ?? QUEST_RANK_CONFIG.E;
              const isSlashing = slashingId === quest.id;

              return (
                <motion.div
                  key={quest.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`group relative overflow-hidden border p-3.5 transition hud-clip-sm ${
                    quest.isCompleted
                      ? "border-zinc-800/80 bg-zinc-950/50 opacity-70"
                      : `${cfg.border} bg-[#0E1019]/90 hover:brightness-110`
                  }`}
                >
                  {/* Diagonal Anime Katana Slash & Floating Reward Particles */}
                  {isSlashing && !reducedMotion && (
                    <>
                      <motion.div
                        initial={{ x: "-110%", y: "35%", opacity: 1 }}
                        animate={{ x: "130%", y: "-35%", opacity: 0 }}
                        transition={{ duration: 0.36, ease: "easeOut" }}
                        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-2/3 -rotate-12 bg-gradient-to-r from-transparent via-cyan-300/85 to-transparent shadow-[0_0_22px_rgba(6,182,212,0.9)]"
                      />
                      <motion.div
                        initial={{ opacity: 1, y: 6, scale: 0.9 }}
                        animate={{ opacity: 0, y: -26, scale: 1.08 }}
                        transition={{ duration: 0.65, ease: "easeOut" }}
                        className="pointer-events-none absolute right-14 top-2 z-30 flex items-center gap-2 font-display text-xs font-black"
                      >
                        <span className="text-cyan-300 hud-text-glow-cyan">
                          +{quest.xpReward} XP
                        </span>
                        <span className="text-amber-300">
                          +{quest.goldReward} G
                        </span>
                      </motion.div>
                    </>
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        onClick={() => handleComplete(quest)}
                        disabled={quest.isCompleted || completingIds.has(quest.id)}
                        aria-label={`Complete ${quest.title}`}
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border transition ${
                          quest.isCompleted
                            ? "border-emerald-500/70 bg-emerald-500/20 text-emerald-300"
                            : "border-cyan-400/60 bg-black/50 text-transparent hover:border-cyan-300 hover:bg-cyan-500/20"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-sm border px-1.5 py-0.5 font-display text-[10px] font-bold ${cfg.border} ${cfg.bg} ${cfg.color}`}
                          >
                            {cfg.label}
                          </span>
                          <span className="font-hud text-xs uppercase tracking-wider text-zinc-400">
                            {quest.subject}
                          </span>
                          {quest.isDaily && (
                            <span className="inline-flex items-center gap-1 rounded-sm border border-zinc-700/70 bg-zinc-900 px-1.5 py-0.5 font-hud text-[10px] uppercase text-zinc-400">
                              <Repeat className="h-2.5 w-2.5 text-cyan-400" />
                              Daily
                            </span>
                          )}
                        </div>

                        <div className="relative mt-1 inline-block max-w-full">
                          <p
                            className={`text-sm font-medium ${
                              quest.isCompleted
                                ? "text-zinc-500 line-through decoration-cyan-400/80 decoration-2"
                                : "text-zinc-100"
                            }`}
                          >
                            {quest.title}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Rewards + Actions */}
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <div className="flex items-center gap-2 font-hud text-xs font-bold">
                        <span className="flex items-center gap-0.5 text-cyan-300">
                          <Zap className="h-3 w-3" />+{quest.xpReward}
                        </span>
                        <span className="flex items-center gap-0.5 text-amber-300">
                          <Coins className="h-3 w-3" />+{quest.goldReward}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 opacity-80 transition group-hover:opacity-100">
                        {!quest.isCompleted && (
                          <button
                            onClick={() => openEditForm(quest)}
                            aria-label="Edit quest"
                            className="rounded border border-zinc-800 p-1 text-zinc-400 hover:border-purple-400/60 hover:text-purple-300"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteQuest(quest.id)}
                          aria-label="Delete quest"
                          className="rounded border border-zinc-800 p-1 text-zinc-400 hover:border-rose-500/60 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
    </HoloCard>
  );
}

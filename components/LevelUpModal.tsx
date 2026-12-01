"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Crown, Sparkles, Swords, X } from "lucide-react";
import { getHunterRank, getRankBadgeStyle } from "@/lib/rpg";
import { WeaponIcon } from "./HunterAvatar";

export interface UnlockedWeaponSummary {
  id: string;
  name: string;
  rarity: string;
  iconName: string;
  statBonus: string;
}

export interface LevelUpEvent {
  previousLevel?: number;
  newLevel: number;
  levelsGained: number[];
  newlyUnlockedWeapons: UnlockedWeaponSummary[];
}

export function LevelUpModal({
  event,
  onClose,
}: {
  event: LevelUpEvent | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!event) return;

    const colors = ["#8B5CF6", "#06B6D4", "#F43F5E", "#F59E0B"];
    confetti({
      particleCount: 95,
      spread: 85,
      origin: { y: 0.55 },
      colors,
    });

    const timer = setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 60,
        origin: { x: 0.15, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 60,
        origin: { x: 0.85, y: 0.65 },
        colors,
      });
    }, 260);

    return () => clearTimeout(timer);
  }, [event]);

  const rank = event ? getHunterRank(event.newLevel) : "E-Rank";
  const prevLevel =
    event?.previousLevel ??
    (event ? Math.max(1, event.newLevel - Math.max(1, event.levelsGained.length)) : 1);
  const prevRank = getHunterRank(prevLevel);

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.78, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.88, y: 16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg border border-cyan-400/60 bg-[#0D0E17]/95 p-7 shadow-[0_0_60px_rgba(6,182,212,0.35),0_0_90px_rgba(139,92,246,0.28)] hud-panel"
          >
            {/* Corner Accents */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

            <button
              onClick={onClose}
              aria-label="Close notification"
              className="absolute right-4 top-4 rounded border border-zinc-700/80 p-1.5 text-zinc-400 transition hover:border-cyan-400/60 hover:text-cyan-300"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-sm border border-cyan-400/50 bg-cyan-500/10 px-3 py-1 font-display text-[11px] tracking-[0.18em] text-cyan-300 glitch-text">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                [ SYSTEM NOTIFICATION: YOU HAVE LEVELED UP! ]
              </div>

              <motion.h2
                initial={{ letterSpacing: "0.35em" }}
                animate={{ letterSpacing: "0.14em" }}
                className="font-display text-3xl font-extrabold uppercase text-white hud-text-glow-cyan sm:text-4xl glitch-text"
              >
                LEVEL UP!
              </motion.h2>

              <p className="mt-2 font-hud text-sm tracking-wider text-zinc-400">
                YOUR HUNTER VESSEL HAS SURPASSED ITS PREVIOUS LIMIT
              </p>

              {/* Unlocked Rank / Stats Comparison */}
              <div className="my-5 w-full border border-purple-500/35 bg-black/45 p-4 hud-clip-sm">
                <div className="grid grid-cols-3 items-center gap-2 text-center">
                  <div>
                    <span className="font-hud text-[11px] uppercase tracking-widest text-zinc-500">
                      Previous
                    </span>
                    <div className="mt-1 font-display text-xl font-bold text-zinc-400">
                      LV. {prevLevel}
                    </div>
                    <div className="font-hud text-xs text-zinc-500">{prevRank}</div>
                  </div>

                  <div className="flex flex-col items-center">
                    <span className="font-display text-lg font-black text-cyan-400">
                      →
                    </span>
                    <span className="mt-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 font-hud text-[10px] font-bold uppercase text-cyan-300">
                      +{event.levelsGained.length || 1} LVL
                    </span>
                  </div>

                  <div>
                    <span className="font-hud text-[11px] uppercase tracking-widest text-cyan-300">
                      Awakened
                    </span>
                    <div className="mt-1 font-display text-2xl font-black text-purple-300 hud-text-glow-purple">
                      LV. {event.newLevel}
                    </div>
                    <div
                      className={`mt-1 inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-display text-[11px] font-bold ${getRankBadgeStyle(
                        rank
                      )}`}
                    >
                      <Crown className="h-3 w-3" />
                      {rank}
                    </div>
                  </div>
                </div>
              </div>

              {event.newlyUnlockedWeapons.length > 0 && (
                <div className="mb-5 w-full border border-amber-500/40 bg-amber-500/10 p-4 text-left hud-clip-sm">
                  <div className="mb-2 flex items-center gap-2 font-display text-xs uppercase tracking-widest text-amber-300">
                    <Swords className="h-4 w-4" />
                    Armory Gear Automatically Unlocked
                  </div>
                  <div className="space-y-2">
                    {event.newlyUnlockedWeapons.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between rounded border border-amber-500/20 bg-black/40 px-3 py-2"
                      >
                        <div className="flex items-center gap-3">
                          <WeaponIcon iconName={w.iconName} size={28} />
                          <div>
                            <p className="font-hud text-sm font-bold text-white">
                              {w.name}
                            </p>
                            <p className="text-xs text-amber-300/80">{w.statBonus}</p>
                          </div>
                        </div>
                        <span className="rounded border border-amber-500/40 px-2 py-0.5 font-hud text-[11px] uppercase text-amber-300">
                          {w.rarity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={onClose}
                className="w-full border border-cyan-400/70 bg-gradient-to-r from-purple-600/80 via-cyan-600/80 to-purple-600/80 py-3 font-display text-sm font-bold tracking-[0.2em] text-white shadow-neon-cyan transition hover:brightness-110 hud-clip-sm"
              >
                ACCEPT SYSTEM POWER
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

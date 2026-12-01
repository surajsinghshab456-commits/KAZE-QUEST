"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, Zap } from "lucide-react";

export interface XpPopupItem {
  id: string;
  xp: number;
  gold: number;
  label?: string;
}

export function FloatingXpOverlay({ popups }: { popups: XpPopupItem[] }) {
  return (
    <div className="pointer-events-none fixed right-6 top-20 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {popups.map((popup) => (
          <motion.div
            key={popup.id}
            initial={{ opacity: 0, y: 18, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -32, scale: 0.92 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex items-center gap-3 border border-cyan-400/60 bg-[#0D101B]/95 px-4 py-2.5 shadow-neon-cyan backdrop-blur-md hud-clip-sm"
          >
            {popup.label && (
              <span className="font-hud text-xs uppercase tracking-wider text-zinc-400">
                {popup.label}
              </span>
            )}
            <span className="flex items-center gap-1 font-display text-sm font-bold text-cyan-300 hud-text-glow-cyan">
              <Zap className="h-4 w-4 text-cyan-400" />+{popup.xp} XP
            </span>
            {popup.gold > 0 && (
              <span className="flex items-center gap-1 font-display text-sm font-bold text-amber-300">
                <Coins className="h-3.5 w-3.5 text-amber-400" />+{popup.gold} G
              </span>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

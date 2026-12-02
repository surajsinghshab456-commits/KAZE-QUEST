"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Coins, Sparkles, Wand2, X, Zap } from "lucide-react";
import { QUEST_RANK_CONFIG, QuestRank } from "@/lib/rpg";
import { apiFetch } from "@/lib/apiClient";
import { GeneratedQuestDraft, generateQuestsFromSyllabus } from "@/lib/questGenerator";

const PRESET_SYLLABI = [
  "Financial Accounting: Journal Entries, Ledger, Bank Reconciliation",
  "Data Structures: Binary Trees, Graph BFS/DFS, Dynamic Programming",
  "Operating Systems: Process Scheduling, Deadlocks, Virtual Memory",
];

export function AiQuestGeneratorModal({
  open,
  onClose,
  onAddQuests,
  onPlaySound,
}: {
  open: boolean;
  onClose: () => void;
  onAddQuests: (
    quests: { title: string; subject: string; rank: QuestRank; isDaily: boolean }[]
  ) => Promise<void>;
  onPlaySound?: () => void;
}) {
  const [syllabus, setSyllabus] = useState("");
  const [drafts, setDrafts] = useState<GeneratedQuestDraft[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [generating, setGenerating] = useState(false);
  const [importing, setImporting] = useState(false);

  const handleSynthesize = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!syllabus.trim() || generating) return;
    setGenerating(true);
    onPlaySound?.();

    try {
      let generated: GeneratedQuestDraft[] | null = null;
      try {
        const res = await apiFetch("/api/quests/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ syllabus }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.quests) && data.quests.length > 0) {
            generated = data.quests;
          }
        }
      } catch {
        // Fallback to local generator below
      }

      if (!generated) {
        generated = generateQuestsFromSyllabus(syllabus);
      }

      setDrafts(generated);
      setSelectedIds(new Set(generated.map((g) => g.id)));
    } finally {
      setGenerating(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleImportAll = async () => {
    const chosen = drafts.filter((d) => selectedIds.has(d.id));
    if (chosen.length === 0 || importing) return;
    setImporting(true);
    try {
      await onAddQuests(
        chosen.map((c) => ({
          title: c.title,
          subject: c.subject,
          rank: c.rank,
          isDaily: c.isDaily,
        }))
      );
      setSyllabus("");
      setDrafts([]);
      setSelectedIds(new Set());
      onClose();
    } finally {
      setImporting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-purple-400/60 bg-[#0C0D16]/95 p-6 shadow-[0_0_55px_rgba(139,92,246,0.35)] hud-panel"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-cyan-400 to-rose-500" />

            <button
              onClick={onClose}
              aria-label="Close AI Quest Generator"
              className="absolute right-4 top-4 rounded border border-zinc-700/80 p-1.5 text-zinc-400 transition hover:border-cyan-400/60 hover:text-cyan-300"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center border border-purple-400/60 bg-purple-500/20 shadow-neon-purple hud-clip-sm">
                <Wand2 className="h-4 w-4 text-purple-300" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold uppercase tracking-[0.18em] text-white">
                  AI SYLLABUS-TO-QUEST GENERATOR
                </h3>
                <p className="font-hud text-xs uppercase tracking-wider text-zinc-400">
                  PASTE ANY STUDY TOPIC OR SYLLABUS TO SYNTHESIZE E–A RANK QUESTS
                </p>
              </div>
            </div>

            <form onSubmit={handleSynthesize} className="space-y-3">
              <textarea
                rows={3}
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value)}
                placeholder="e.g. Financial Accounting: Journal Entries, Ledger, Bank Reconciliation"
                className="w-full border border-zinc-700 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-hud text-[11px] uppercase tracking-wider text-zinc-500">
                  Quick Presets:
                </span>
                {PRESET_SYLLABI.map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    onClick={() => setSyllabus(preset)}
                    className="border border-zinc-800 bg-zinc-900/70 px-2.5 py-1 text-left font-hud text-[11px] text-zinc-300 transition hover:border-purple-400/50 hover:text-purple-200"
                  >
                    {preset.split(":")[0]}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!syllabus.trim() || generating}
                className="flex w-full items-center justify-center gap-2 border border-cyan-400/70 bg-gradient-to-r from-purple-600/70 via-cyan-600/70 to-purple-600/70 py-2.5 font-display text-xs font-bold uppercase tracking-[0.2em] text-white shadow-neon-cyan transition hover:brightness-110 disabled:opacity-50 hud-clip-sm"
              >
                <Zap className="h-4 w-4 text-cyan-300" />
                {generating ? "ANALYZING SYLLABUS..." : "SYNTHESIZE QUESTS"}
              </button>
            </form>

            {drafts.length > 0 && (
              <div className="mt-5 border-t border-zinc-800 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-widest text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Generated Quest Blueprint ({drafts.length})
                  </span>
                  <span className="font-hud text-xs text-zinc-400">
                    {selectedIds.size} selected
                  </span>
                </div>

                <div className="space-y-2">
                  {drafts.map((draft) => {
                    const cfg = QUEST_RANK_CONFIG[draft.rank];
                    const selected = selectedIds.has(draft.id);
                    return (
                      <button
                        type="button"
                        key={draft.id}
                        onClick={() => toggleSelect(draft.id)}
                        className={`flex w-full items-center justify-between gap-3 border p-3 text-left transition hud-clip-sm ${
                          selected
                            ? `${cfg.border} ${cfg.bg}`
                            : "border-zinc-800 bg-zinc-950/60 opacity-60"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                              selected
                                ? "border-cyan-400 bg-cyan-500/25 text-cyan-200"
                                : "border-zinc-700 text-transparent"
                            }`}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-sm border px-1.5 py-0.5 font-display text-[10px] font-bold ${cfg.border} ${cfg.color}`}
                              >
                                {cfg.label}
                              </span>
                              <span className="font-hud text-[11px] uppercase text-zinc-400">
                                {draft.durationLabel}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-sm font-medium text-white">
                              {draft.title}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 font-hud text-xs font-bold">
                          <span className="flex items-center gap-0.5 text-cyan-300">
                            <Zap className="h-3 w-3" />+{draft.xpReward}
                          </span>
                          <span className="flex items-center gap-0.5 text-amber-300">
                            <Coins className="h-3 w-3" />+{draft.goldReward}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleImportAll}
                  disabled={selectedIds.size === 0 || importing}
                  className="mt-4 w-full border border-purple-400/70 bg-purple-600/35 py-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-white shadow-neon-purple transition hover:bg-purple-600/55 disabled:opacity-50 hud-clip-sm"
                >
                  {importing
                    ? "DEPLOYING TO QUEST LOG..."
                    : `ADD ${selectedIds.size} QUEST${selectedIds.size === 1 ? "" : "S"} IN ONE CLICK`}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

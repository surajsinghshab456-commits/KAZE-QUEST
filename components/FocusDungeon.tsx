"use client";

import React, { useEffect, useRef, useState } from "react";
import { Coffee, Flame, Pause, Play, RotateCcw, Skull, Volume2, VolumeX } from "lucide-react";
import { HoloCard } from "./HoloCard";

type RaidMode = "FOCUS_25" | "FOCUS_50" | "REST_5";

const MODE_CONFIG: Record<
  RaidMode,
  { label: string; minutes: number; xpLabel: string; color: string; stroke: string }
> = {
  FOCUS_25: {
    label: "25M DUNGEON RAID",
    minutes: 25,
    xpLabel: "+40 XP · +15 G",
    color: "text-cyan-300",
    stroke: "#06B6D4",
  },
  FOCUS_50: {
    label: "50M DOUBLE GATE",
    minutes: 50,
    xpLabel: "+80 XP · +30 G",
    color: "text-purple-300",
    stroke: "#8B5CF6",
  },
  REST_5: {
    label: "5M SANCTUARY REST",
    minutes: 5,
    xpLabel: "RECOVERY PHASE",
    color: "text-emerald-300",
    stroke: "#10B981",
  },
};

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.11);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.11 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.11);
      osc.stop(ctx.currentTime + idx * 0.11 + 0.36);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export function FocusDungeon({
  onRaidComplete,
  reducedMotion = false,
}: {
  onRaidComplete: (minutes: number) => Promise<void>;
  reducedMotion?: boolean;
}) {
  const [mode, setMode] = useState<RaidMode>("FOCUS_25");
  const [secondsLeft, setSecondsLeft] = useState(MODE_CONFIG.FOCUS_25.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [raidStatus, setRaidStatus] = useState<string>(
    "ENTER THE GATE WITHOUT ABANDONING TO CLAIM BONUS XP"
  );
  const completingRef = useRef(false);

  const cfg = MODE_CONFIG[mode];
  const totalSeconds = cfg.minutes * 60;
  const progress = Math.max(0, Math.min(1, (totalSeconds - secondsLeft) / totalSeconds));

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (secondsLeft === 0 && isRunning && !completingRef.current) {
      completingRef.current = true;
      setIsRunning(false);
      if (soundEnabled) playCompletionChime();

      if (mode === "REST_5") {
        setRaidStatus("SANCTUARY REST COMPLETE. READY FOR NEXT GATE.");
        completingRef.current = false;
      } else {
        setRaidStatus("DUNGEON BOSS DEFEATED! CLAIMING SYSTEM XP...");
        onRaidComplete(cfg.minutes)
          .then(() => {
            setRaidStatus(`RAID CLEARED (+${cfg.minutes}M LOGGED). READY FOR NEXT GATE.`);
          })
          .finally(() => {
            completingRef.current = false;
          });
      }
    }
  }, [secondsLeft, isRunning, mode, cfg.minutes, onRaidComplete, soundEnabled]);

  const switchMode = (nextMode: RaidMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODE_CONFIG[nextMode].minutes * 60);
    setRaidStatus(
      nextMode === "REST_5"
        ? "RECOVER MANA BEFORE YOUR NEXT DUNGEON RUN"
        : "ENTER THE GATE WITHOUT ABANDONING TO CLAIM BONUS XP"
    );
  };

  const resetTimer = () => {
    completingRef.current = false;
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
    setRaidStatus("GATE RESET — NO XP AWARDED FOR ABORTED RAIDS");
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <HoloCard
      spotlightColor="rgba(244, 63, 94, 0.16)"
      reducedMotion={reducedMotion}
    >
      <div className="relative border border-purple-500/40 p-5 shadow-neon-purple hud-panel">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-500 via-purple-500 to-cyan-400" />

      <div className="mb-4 flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Skull className="h-4 w-4 text-rose-400" />
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white">
            FOCUS DUNGEON · RAID MODE
          </h2>
        </div>

        <button
          onClick={() => setSoundEnabled((s) => !s)}
          title={soundEnabled ? "Mute chime" : "Enable chime"}
          className="rounded border border-zinc-800 p-1.5 text-zinc-400 transition hover:border-cyan-400/60 hover:text-cyan-300"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mb-5 grid grid-cols-3 gap-2">
        {(["FOCUS_25", "FOCUS_50", "REST_5"] as RaidMode[]).map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`border px-2 py-2 text-center transition hud-clip-sm ${
                active
                  ? "border-cyan-400/70 bg-cyan-500/15 text-cyan-200 shadow-neon-cyan"
                  : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <div className="font-display text-[11px] font-bold">
                {MODE_CONFIG[m].minutes}M
              </div>
              <div className="font-hud text-[10px] uppercase tracking-wider opacity-80">
                {m === "REST_5" ? "Rest" : m === "FOCUS_25" ? "Raid" : "Gate"}
              </div>
            </button>
          );
        })}
      </div>

      {/* Circular Neon Countdown */}
      <div className="flex flex-col items-center">
        <div className="relative flex h-52 w-52 items-center justify-center">
          <svg className="h-52 w-52 -rotate-90 transform" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="rgba(39, 39, 42, 0.85)"
              strokeWidth="10"
              fill="rgba(9, 9, 11, 0.7)"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke={cfg.stroke}
              strokeWidth="10"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                filter: `drop-shadow(0 0 10px ${cfg.stroke})`,
                transition: "stroke-dashoffset 0.6s ease",
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="flex items-center gap-1 font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
              {mode === "REST_5" ? (
                <Coffee className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Flame className="h-3.5 w-3.5 text-rose-400" />
              )}
              {mode === "REST_5" ? "SANCTUARY" : "DUNGEON"}
            </span>
            <span className="mt-1 font-display text-4xl font-black tracking-wider text-white">
              {mins}:{secs}
            </span>
            <span className={`mt-1 font-hud text-xs font-bold ${cfg.color}`}>
              {cfg.xpLabel}
            </span>
          </div>
        </div>

        <p className="mt-2 min-h-[18px] text-center font-hud text-[11px] tracking-wider text-zinc-400">
          {raidStatus}
        </p>

        {/* Controls */}
        <div className="mt-4 flex w-full gap-2.5">
          <button
            onClick={() => {
              if (secondsLeft === 0) {
                setSecondsLeft(totalSeconds);
              }
              setIsRunning((r) => !r);
              setRaidStatus(
                !isRunning
                  ? mode === "REST_5"
                    ? "MANA RECOVERY IN PROGRESS..."
                    : "RAID ACTIVE · STAY LOCKED IN!"
                  : "RAID PAUSED"
              );
            }}
            className="flex flex-1 items-center justify-center gap-2 border border-cyan-400/70 bg-gradient-to-r from-purple-600/40 to-cyan-600/40 py-2.5 font-display text-xs font-bold uppercase tracking-widest text-white shadow-neon-cyan transition hover:brightness-125 hud-clip-sm"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" /> Pause Raid
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> {secondsLeft === totalSeconds ? "Enter Dungeon" : "Resume Raid"}
              </>
            )}
          </button>

          <button
            onClick={resetTimer}
            aria-label="Reset timer"
            className="flex items-center justify-center border border-zinc-700 bg-zinc-900/80 px-3.5 py-2.5 text-zinc-300 transition hover:border-rose-500/60 hover:text-rose-300 hud-clip-sm"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
    </HoloCard>
  );
}

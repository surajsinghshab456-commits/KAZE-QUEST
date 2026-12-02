"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Flame, ShieldAlert, Sparkles, Swords, Terminal } from "lucide-react";
import { HUNTER_CLASSES, HunterClass } from "@/lib/rpg";
import { apiFetch, setStoredAuthToken } from "@/lib/apiClient";
import {
  getActiveAccount,
  loginDemoAccount,
  loginWithCredentials,
  registerAccount,
} from "@/lib/demoStore";
import { HunterAvatar } from "./HunterAvatar";

export function AuthPortal() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hunterClass, setHunterClass] = useState<HunterClass>("Shadow Assassin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch("/api/auth/me");
        if (res.ok && !cancelled) {
          router.replace("/dashboard");
          return;
        }
      } catch {
        // Ignore network errors
      }
      if (!cancelled && getActiveAccount()) {
        router.replace("/dashboard");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { username, email, password, hunterClass };

      const res = await apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (typeof data.token === "string") {
          setStoredAuthToken(data.token);
        }
        router.push("/dashboard");
        router.refresh();
        return;
      }

      // If backend returned an auth/validation error, check localStorage demo store for local-only accounts
      const localResult =
        mode === "login"
          ? loginWithCredentials(email, password)
          : null;

      if (localResult?.account) {
        router.push("/dashboard");
        return;
      }

      if (res.status >= 500) {
        const fallback =
          mode === "login"
            ? loginWithCredentials(email, password)
            : registerAccount({ username, email, password, hunterClass });
        if (fallback.account) {
          router.push("/dashboard");
          return;
        }
      }

      setError(data.error || "Authentication failed.");
    } catch {
      const localFallback =
        mode === "login"
          ? loginWithCredentials(email, password)
          : registerAccount({ username, email, password, hunterClass });
      if (localFallback.account) {
        router.push("/dashboard");
        return;
      }
      setError(localFallback.error || "Failed to connect to System Core.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "hunter@kazequest.gg",
          password: "ShadowMonarch123!",
        }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (typeof data.token === "string") {
          setStoredAuthToken(data.token);
        }
        loginDemoAccount();
        router.push("/dashboard");
        router.refresh();
        return;
      }
      loginDemoAccount();
      router.push("/dashboard");
    } catch {
      loginDemoAccount();
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      {/* Top System Banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 max-w-3xl text-center"
      >
        <div className="mb-3 inline-flex items-center gap-2 border border-cyan-400/50 bg-cyan-500/10 px-4 py-1 font-display text-xs font-bold uppercase tracking-[0.26em] text-cyan-300 shadow-neon-cyan hud-clip-sm">
          <Terminal className="h-3.5 w-3.5" />
          SYSTEM NOTIFICATION · PLAYER AWAKENING
        </div>

        <h1 className="font-display text-4xl font-black tracking-[0.14em] text-white hud-text-glow-purple sm:text-6xl">
          KAZE <span className="text-cyan-400 hud-text-glow-cyan">QUEST</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-400 sm:text-base">
          Turn every study session and daily habit into an S-Rank Dungeon Raid. Earn XP,
          forging streaks, unlock mythic anime weapons, and ascend the Hunter Guild.
        </p>

        {/* Feature Pills */}
        <div className="mt-5 flex flex-wrap justify-center gap-3 font-hud text-xs uppercase tracking-wider text-zinc-300">
          <span className="flex items-center gap-1.5 border border-purple-500/40 bg-purple-500/10 px-3 py-1 hud-clip-sm">
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            E–S Rank Quests
          </span>
          <span className="flex items-center gap-1.5 border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 hud-clip-sm">
            <Swords className="h-3.5 w-3.5 text-cyan-400" />
            Armory &amp; Weapon Shop
          </span>
          <span className="flex items-center gap-1.5 border border-rose-500/40 bg-rose-500/10 px-3 py-1 hud-clip-sm">
            <Flame className="h-3.5 w-3.5 text-rose-400" />
            Dungeon Pomodoro Raids
          </span>
        </div>
      </motion.div>

      {/* Main Auth Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="relative w-full max-w-3xl border border-purple-500/45 p-6 shadow-neon-purple hud-panel sm:p-8"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-cyan-400 to-rose-500" />

        {/* Mode Tabs */}
        <div className="mb-6 flex border-b border-zinc-800">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 pb-3 font-display text-sm font-bold uppercase tracking-[0.18em] transition ${
              mode === "login"
                ? "border-b-2 border-cyan-400 text-cyan-300"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Hunter Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 pb-3 font-display text-sm font-bold uppercase tracking-[0.18em] transition ${
              mode === "register"
                ? "border-b-2 border-purple-400 text-purple-300"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Awaken New Hunter
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 border border-rose-500/60 bg-rose-500/15 px-4 py-2.5 text-sm text-rose-200 hud-clip-sm">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1.5 block font-hud text-xs font-bold uppercase tracking-wider text-zinc-400">
                Hunter Codename
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={24}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. ShadowMonarch"
                className="w-full border border-zinc-700 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className={mode === "login" ? "sm:col-span-2" : ""}>
              <label className="mb-1.5 block font-hud text-xs font-bold uppercase tracking-wider text-zinc-400">
                {mode === "login" ? "Email or Hunter Codename" : "Email Address"}
              </label>
              <input
                type={mode === "login" ? "text" : "email"}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  mode === "login" ? "hunter@kazequest.gg" : "you@academy.edu"
                }
                className="w-full border border-zinc-700 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className={mode === "login" ? "sm:col-span-2" : ""}>
              <label className="mb-1.5 block font-hud text-xs font-bold uppercase tracking-wider text-zinc-400">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-zinc-700 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Hunter Class Selection Cards on Signup */}
          {mode === "register" && (
            <div className="pt-2">
              <label className="mb-2 block font-hud text-xs font-bold uppercase tracking-wider text-cyan-300">
                Choose Your Anime Hunter Class
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(HUNTER_CLASSES) as HunterClass[]).map((cls) => {
                  const cfg = HUNTER_CLASSES[cls];
                  const selected = hunterClass === cls;
                  return (
                    <button
                      type="button"
                      key={cls}
                      onClick={() => setHunterClass(cls)}
                      className={`flex flex-col items-center border p-3.5 text-center transition hud-clip-sm ${
                        selected
                          ? `${cfg.borderColor} bg-white/[0.06] ${cfg.glowClass}`
                          : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                      }`}
                    >
                      <HunterAvatar hunterClass={cls} size={64} />
                      <h3 className="mt-2 font-display text-xs font-bold uppercase text-white">
                        {cfg.title}
                      </h3>
                      <p className="mt-0.5 font-hud text-[11px] font-semibold text-cyan-300">
                        {cfg.perk}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
                        {cfg.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 border border-cyan-400/70 bg-gradient-to-r from-purple-600/80 via-cyan-600/80 to-purple-600/80 py-3 font-display text-sm font-bold uppercase tracking-[0.18em] text-white shadow-neon-cyan transition hover:brightness-110 disabled:opacity-50 hud-clip-sm"
            >
              {loading
                ? "SYNCHRONIZING..."
                : mode === "login"
                ? "ENTER SYSTEM HUD"
                : "CONFIRM AWAKENING"}
              <ArrowRight className="h-4 w-4" />
            </button>

            {mode === "login" && (
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="border border-purple-400/60 bg-purple-500/15 px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-purple-200 transition hover:bg-purple-500/30 disabled:opacity-50 hud-clip-sm"
              >
                Demo Hunter Login
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}

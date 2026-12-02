"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  LogOut,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Sword,
  Swords,
  Terminal,
  Volume2,
  VolumeX,
} from "lucide-react";
import { QuestRank } from "@/lib/rpg";
import { apiFetch, setStoredAuthToken } from "@/lib/apiClient";
import {
  buildAnalytics,
  buildArmoryWeapons,
  buildHunterProfile,
  buildLeaderboard,
  buyWeaponInStore,
  completeFocusInStore,
  completeQuestInStore,
  createQuestInStore,
  deleteQuestInStore,
  equipWeaponInStore,
  getActiveAccount,
  logoutCurrentAccount,
  StoredAccount,
  updateQuestInStore,
} from "@/lib/demoStore";
import { useSystemSound } from "@/hooks/useSystemSound";
import { CyberParticlesCanvas } from "./CyberParticlesCanvas";
import { HunterProfile, HunterStatusWindow } from "./HunterStatusWindow";
import { DailyQuestsBoard, QuestItem } from "./DailyQuestsBoard";
import { FocusDungeon } from "./FocusDungeon";
import { ArmoryPanel, ArmoryWeapon } from "./ArmoryPanel";
import {
  AnalyticsAndLeaderboard,
  AnalyticsSummary,
  LeaderboardHunter,
  WeeklyStatPoint,
} from "./AnalyticsAndLeaderboard";
import { FloatingXpOverlay, XpPopupItem } from "./FloatingXpToast";
import { LevelUpEvent, LevelUpModal } from "./LevelUpModal";
import { AiQuestGeneratorModal } from "./AiQuestGeneratorModal";

type HudTab = "dashboard" | "armory" | "shop" | "analytics";
const REDUCED_MOTION_KEY = "kaze_quest_reduced_motion_v1";

export function DashboardClient() {
  const router = useRouter();
  const [dataSource, setDataSource] = useState<"prisma" | "local">("prisma");
  const [localAccountId, setLocalAccountId] = useState<string | null>(null);
  const [user, setUser] = useState<HunterProfile | null>(null);
  const [activeTab, setActiveTab] = useState<HudTab>("dashboard");
  const [quests, setQuests] = useState<QuestItem[]>([]);
  const [weapons, setWeapons] = useState<ArmoryWeapon[]>([]);
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStatPoint[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalWeeklyXp: 0,
    totalWeeklyMinutes: 0,
    totalWeeklyHours: 0,
    activeDays: 0,
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardHunter[]>([]);
  const [popups, setPopups] = useState<XpPopupItem[]>([]);
  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [systemBanner, setSystemBanner] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [loading, setLoading] = useState(true);
  const prevLevelRef = useRef<number>(1);

  const {
    muted,
    toggleMute,
    playTabClick,
    playQuestSlash,
    playLevelUp,
    playSystemPulse,
  } = useSystemSound();

  useEffect(() => {
    try {
      const savedMotion = window.localStorage.getItem(REDUCED_MOTION_KEY);
      if (savedMotion === "true") {
        setReducedMotion(true);
      } else if (
        savedMotion === null &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        setReducedMotion(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleReducedMotion = () => {
    playTabClick();
    setReducedMotion((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(REDUCED_MOTION_KEY, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const spawnXpPopup = useCallback((xp: number, gold: number, label?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setPopups((prev) => [...prev, { id, xp, gold, label }]);
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 2400);
  }, []);

  const showBanner = useCallback((msg: string) => {
    setSystemBanner(msg);
    setTimeout(() => {
      setSystemBanner((curr) => (curr === msg ? null : curr));
    }, 4000);
  }, []);

  const hydrateFromLocalAccount = useCallback((account: StoredAccount) => {
    setDataSource("local");
    setLocalAccountId(account.id);
    const profile = buildHunterProfile(account);
    prevLevelRef.current = profile.level;
    setUser(profile);
    setQuests([...account.quests]);
    setWeapons(buildArmoryWeapons(account));
    const analytics = buildAnalytics(account);
    setWeeklyStats(analytics.weeklyStats);
    setSummary(analytics.summary);
    setLeaderboard(buildLeaderboard(account));
    setLoading(false);
  }, []);

  const fetchBackendHudData = useCallback(async (): Promise<boolean> => {
    try {
      const meRes = await apiFetch("/api/auth/me");
      if (!meRes.ok) return false;

      const [meData, qRes, armoryRes, analyticsRes, lbRes] = await Promise.all([
        meRes.json(),
        apiFetch("/api/quests"),
        apiFetch("/api/armory"),
        apiFetch("/api/analytics"),
        apiFetch("/api/leaderboard"),
      ]);

      const [qData, armoryData, analyticsData, lbData] = await Promise.all([
        qRes.json(),
        armoryRes.json(),
        analyticsRes.json(),
        lbRes.json(),
      ]);

      if (meData.user) {
        setDataSource("prisma");
        prevLevelRef.current = meData.user.level;
        setUser(meData.user);
      }
      if (qData.quests) setQuests(qData.quests);
      if (armoryData.weapons) setWeapons(armoryData.weapons);
      if (analyticsData.weeklyStats) setWeeklyStats(analyticsData.weeklyStats);
      if (analyticsData.summary) setSummary(analyticsData.summary);
      if (lbData.leaderboard) setLeaderboard(lbData.leaderboard);
      setLoading(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const syncState = useCallback(async () => {
    const ok = await fetchBackendHudData();
    if (ok) return;

    const localAcc = getActiveAccount();
    if (localAcc) {
      hydrateFromLocalAccount(localAcc);
      return;
    }

    router.replace("/");
  }, [fetchBackendHudData, hydrateFromLocalAccount, router]);

  useEffect(() => {
    void syncState();
  }, [syncState]);

  const handleTabChange = (tab: HudTab) => {
    playTabClick();
    setActiveTab(tab);
  };

  const handleCreateQuest = async (payload: {
    title: string;
    subject: string;
    rank: QuestRank;
    isDaily: boolean;
  }) => {
    playTabClick();
    if (dataSource === "prisma") {
      const res = await apiFetch("/api/quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showBanner(data.error || "Could not create quest.");
        return;
      }
      setQuests((prev) => [data.quest, ...prev]);
      return;
    }

    if (!localAccountId) return;
    const created = createQuestInStore(localAccountId, payload);
    if (!created) {
      showBanner("Could not create quest.");
      return;
    }
    const acc = getActiveAccount();
    if (acc) hydrateFromLocalAccount(acc);
  };

  const handleAddGeneratedQuests = async (
    drafts: { title: string; subject: string; rank: QuestRank; isDaily: boolean }[]
  ) => {
    playSystemPulse();
    if (dataSource === "prisma") {
      const createdList: QuestItem[] = [];
      for (const draft of drafts) {
        const res = await apiFetch("/api/quests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.quest) createdList.push(data.quest);
        }
      }
      if (createdList.length > 0) {
        setQuests((prev) => [...createdList.reverse(), ...prev]);
        showBanner(`AI GENERATOR: Added ${createdList.length} structured quests.`);
      }
      return;
    }

    if (!localAccountId) return;
    for (const draft of drafts) {
      createQuestInStore(localAccountId, draft);
    }
    const acc = getActiveAccount();
    if (acc) hydrateFromLocalAccount(acc);
    showBanner(`AI GENERATOR: Added ${drafts.length} structured quests.`);
  };

  const handleUpdateQuest = async (
    id: string,
    payload: { title: string; subject: string; rank: QuestRank; isDaily: boolean }
  ) => {
    playTabClick();
    if (dataSource === "prisma") {
      const res = await apiFetch(`/api/quests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showBanner(data.error || "Could not update quest.");
        return;
      }
      setQuests((prev) => prev.map((q) => (q.id === id ? data.quest : q)));
      return;
    }

    if (!localAccountId) return;
    const updated = updateQuestInStore(localAccountId, id, payload);
    if (!updated) {
      showBanner("Could not update quest.");
      return;
    }
    const acc = getActiveAccount();
    if (acc) hydrateFromLocalAccount(acc);
  };

  const handleCompleteQuest = async (quest: QuestItem) => {
    const previousLevel = user?.level ?? prevLevelRef.current;

    if (dataSource === "prisma") {
      const res = await apiFetch(`/api/quests/${quest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showBanner(data.error || "Could not complete quest.");
        return;
      }

      playQuestSlash();
      setQuests((prev) => prev.map((q) => (q.id === quest.id ? data.quest : q)));
      if (data.user) setUser(data.user);

      spawnXpPopup(
        data.reward.xpGained,
        data.reward.goldGained,
        `${quest.rank}-RANK CLEARED`
      );

      if (data.leveledUp) {
        playLevelUp();
        setLevelUpEvent({
          previousLevel,
          newLevel: data.newLevel,
          levelsGained: data.levelsGained,
          newlyUnlockedWeapons: data.newlyUnlockedWeapons ?? [],
        });
      }

      void fetchBackendHudData();
      return;
    }

    if (!localAccountId) return;
    const result = completeQuestInStore(localAccountId, quest.id);
    if ("error" in result) {
      showBanner(result.error || "Could not complete quest.");
      return;
    }

    playQuestSlash();
    hydrateFromLocalAccount(result.account);
    spawnXpPopup(
      result.reward.xpGained,
      result.reward.goldGained,
      `${quest.rank}-RANK CLEARED`
    );

    if (result.leveledUp) {
      playLevelUp();
      setLevelUpEvent({
        previousLevel,
        newLevel: result.newLevel,
        levelsGained: result.levelsGained,
        newlyUnlockedWeapons: result.newlyUnlockedWeapons ?? [],
      });
    }
  };

  const handleDeleteQuest = async (id: string) => {
    playTabClick();
    if (dataSource === "prisma") {
      const res = await apiFetch(`/api/quests/${id}`, { method: "DELETE" });
      if (res.ok) {
        setQuests((prev) => prev.filter((q) => q.id !== id));
      }
      return;
    }

    if (!localAccountId) return;
    deleteQuestInStore(localAccountId, id);
    const acc = getActiveAccount();
    if (acc) hydrateFromLocalAccount(acc);
  };

  const handleRaidComplete = useCallback(
    async (minutes: number) => {
      const previousLevel = user?.level ?? prevLevelRef.current;

      if (dataSource === "prisma") {
        const res = await apiFetch("/api/focus/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ minutes }),
        });
        const data = await res.json();
        if (!res.ok) {
          showBanner(data.error || "Failed to log Dungeon Raid.");
          return;
        }

        playQuestSlash();
        if (data.user) setUser(data.user);
        spawnXpPopup(data.reward.xpGained, data.reward.goldGained, "DUNGEON CLEARED");

        if (data.leveledUp) {
          playLevelUp();
          setLevelUpEvent({
            previousLevel,
            newLevel: data.newLevel,
            levelsGained: data.levelsGained,
            newlyUnlockedWeapons: data.newlyUnlockedWeapons ?? [],
          });
        }

        void fetchBackendHudData();
        return;
      }

      if (!localAccountId) return;
      const result = completeFocusInStore(localAccountId, minutes);
      if ("error" in result) {
        showBanner(result.error || "Failed to log Dungeon Raid.");
        return;
      }

      playQuestSlash();
      hydrateFromLocalAccount(result.account);
      spawnXpPopup(result.reward.xpGained, result.reward.goldGained, "DUNGEON CLEARED");

      if (result.leveledUp) {
        playLevelUp();
        setLevelUpEvent({
          previousLevel,
          newLevel: result.newLevel,
          levelsGained: result.levelsGained,
          newlyUnlockedWeapons: result.newlyUnlockedWeapons ?? [],
        });
      }
    },
    [
      dataSource,
      fetchBackendHudData,
      hydrateFromLocalAccount,
      localAccountId,
      playLevelUp,
      playQuestSlash,
      showBanner,
      spawnXpPopup,
      user?.level,
    ]
  );

  const handleBuyWeapon = async (weaponId: string) => {
    playTabClick();
    if (dataSource === "prisma") {
      const res = await apiFetch("/api/armory/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weaponId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showBanner(data.error || "Purchase failed.");
        return;
      }
      playSystemPulse();
      if (data.user) setUser(data.user);
      showBanner(`SYSTEM SHOP: Acquired ${data.unlockedWeapon.name}!`);
      void fetchBackendHudData();
      return;
    }

    if (!localAccountId) return;
    const result = buyWeaponInStore(localAccountId, weaponId);
    if ("error" in result) {
      showBanner(result.error || "Purchase failed.");
      return;
    }
    playSystemPulse();
    hydrateFromLocalAccount(result.account);
    showBanner(`SYSTEM SHOP: Acquired ${result.unlockedWeapon.name}!`);
  };

  const handleEquipWeapon = async (weaponId: string) => {
    playTabClick();
    if (dataSource === "prisma") {
      const res = await apiFetch("/api/armory/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weaponId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showBanner(data.error || "Failed to equip gear.");
        return;
      }
      playSystemPulse();
      if (data.user) setUser(data.user);
      showBanner(`EQUIPPED: ${data.equippedWeapon.name} (${data.equippedWeapon.statBonus})`);
      void fetchBackendHudData();
      return;
    }

    if (!localAccountId) return;
    const result = equipWeaponInStore(localAccountId, weaponId);
    if ("error" in result) {
      showBanner(result.error || "Failed to equip gear.");
      return;
    }
    playSystemPulse();
    hydrateFromLocalAccount(result.account);
    showBanner(`EQUIPPED: ${result.equippedWeapon.name} (${result.equippedWeapon.statBonus})`);
  };

  const handleLogout = async () => {
    playTabClick();
    setStoredAuthToken(null);
    logoutCurrentAccount();
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore offline logout
    }
    router.push("/");
    router.refresh();
  };

  if (loading || !user) {
    return (
      <div className="relative flex min-h-screen items-center justify-center px-4">
        <CyberParticlesCanvas reducedMotion={reducedMotion} />
        <div className="relative z-10 border border-purple-500/35 px-8 py-6 text-center hud-panel">
          <p className="font-display text-sm uppercase tracking-[0.25em] text-cyan-300 animate-pulse">
            INITIALIZING HUNTER HUD...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-14">
      <CyberParticlesCanvas reducedMotion={reducedMotion} />
      <FloatingXpOverlay popups={popups} />
      <LevelUpModal event={levelUpEvent} onClose={() => setLevelUpEvent(null)} />
      <AiQuestGeneratorModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onAddQuests={handleAddGeneratedQuests}
        onPlaySound={playSystemPulse}
      />

      {/* Top System HUD Navigation */}
      <header className="sticky top-0 z-30 border-b border-purple-500/30 bg-[#09090B]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border border-cyan-400/70 bg-cyan-500/15 shadow-neon-cyan hud-clip-sm">
              <Terminal className="h-4 w-4 text-cyan-300" />
            </div>
            <div>
              <span className="font-display text-lg font-black tracking-[0.16em] text-white">
                KAZE <span className="text-cyan-400">QUEST</span>
              </span>
              <p className="font-hud text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                PLAYER SYSTEM INTERFACE v2.6
              </p>
            </div>
          </div>

          {/* Navigation Tabs + SFX / Motion Controls */}
          <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => handleTabChange("dashboard")}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider transition hud-clip-sm sm:px-3.5 sm:py-2 sm:text-xs ${
                activeTab === "dashboard"
                  ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-200 shadow-neon-cyan"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white"
              }`}
            >
              <Sword className="h-3.5 w-3.5" />
              Dashboard
            </button>

            <button
              onClick={() => handleTabChange("armory")}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider transition hud-clip-sm sm:px-3.5 sm:py-2 sm:text-xs ${
                activeTab === "armory"
                  ? "border-purple-400/70 bg-purple-500/20 text-purple-200 shadow-neon-purple"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white"
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Armory
            </button>

            <button
              onClick={() => handleTabChange("shop")}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider transition hud-clip-sm sm:px-3.5 sm:py-2 sm:text-xs ${
                activeTab === "shop"
                  ? "border-amber-400/70 bg-amber-500/20 text-amber-200 shadow-neon-gold"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Shop
            </button>

            <button
              onClick={() => handleTabChange("analytics")}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider transition hud-clip-sm sm:px-3.5 sm:py-2 sm:text-xs ${
                activeTab === "analytics"
                  ? "border-rose-400/70 bg-rose-500/20 text-rose-200 shadow-neon-crimson"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Analytics
            </button>

            {/* Reduced Motion Toggle */}
            <button
              onClick={toggleReducedMotion}
              title={reducedMotion ? "Enable full HUD animations" : "Enable reduced motion"}
              aria-label="Toggle reduced motion"
              className={`inline-flex items-center gap-1 border px-2.5 py-1.5 font-hud text-[11px] font-bold uppercase tracking-wider transition hud-clip-sm sm:py-2 ${
                reducedMotion
                  ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                  : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-purple-400/60 hover:text-purple-200"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {reducedMotion ? "Calm" : "FX"}
              </span>
            </button>

            {/* Mute/Unmute System SFX Toggle */}
            <button
              onClick={toggleMute}
              title={muted ? "Unmute System SFX" : "Mute System SFX"}
              aria-label={muted ? "Unmute System SFX" : "Mute System SFX"}
              className={`inline-flex items-center gap-1 border px-2.5 py-1.5 font-hud text-[11px] font-bold uppercase tracking-wider transition hud-clip-sm sm:py-2 ${
                muted
                  ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                  : "border-cyan-500/50 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20"
              }`}
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden md:inline">{muted ? "Muted" : "SFX"}</span>
            </button>

            <button
              onClick={handleLogout}
              title="Disconnect from System"
              className="inline-flex items-center gap-1.5 border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5 font-hud text-[11px] font-bold uppercase tracking-wider text-zinc-400 transition hover:border-rose-500/60 hover:text-rose-300 hud-clip-sm sm:px-3 sm:py-2 sm:text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Alert Banner */}
      {systemBanner && (
        <div className="relative z-10 mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="flex items-center gap-2 border border-cyan-400/60 bg-cyan-500/15 px-4 py-2.5 font-hud text-xs font-bold uppercase tracking-wider text-cyan-200 shadow-neon-cyan hud-clip-sm">
            <ShieldAlert className="h-4 w-4 text-cyan-300" />
            {systemBanner}
          </div>
        </div>
      )}

      {/* Main Responsive HUD Workspace */}
      <main className="relative z-10 mx-auto mt-6 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Hunter Status Window + Focus Dungeon */}
          <div className="space-y-6 lg:col-span-4">
            <HunterStatusWindow
              user={user}
              weeklyStats={weeklyStats}
              onOpenArmory={() => handleTabChange("armory")}
              reducedMotion={reducedMotion}
            />
            <FocusDungeon
              onRaidComplete={handleRaidComplete}
              reducedMotion={reducedMotion}
            />
          </div>

          {/* Right Workspace Area */}
          <div className="space-y-6 lg:col-span-8">
            {activeTab === "dashboard" && (
              <>
                <DailyQuestsBoard
                  quests={quests}
                  weeklyDamage={summary.totalWeeklyXp}
                  onOpenAiGenerator={() => {
                    playSystemPulse();
                    setAiModalOpen(true);
                  }}
                  reducedMotion={reducedMotion}
                  onCreateQuest={handleCreateQuest}
                  onUpdateQuest={handleUpdateQuest}
                  onCompleteQuest={handleCompleteQuest}
                  onDeleteQuest={handleDeleteQuest}
                />
                <AnalyticsAndLeaderboard
                  weeklyStats={weeklyStats}
                  summary={summary}
                  leaderboard={leaderboard}
                />
              </>
            )}

            {activeTab === "armory" && (
              <ArmoryPanel
                mode="armory"
                weapons={weapons}
                userLevel={user.level}
                userGold={user.gold}
                onBuyWeapon={handleBuyWeapon}
                onEquipWeapon={handleEquipWeapon}
                onNavigateShop={() => handleTabChange("shop")}
              />
            )}

            {activeTab === "shop" && (
              <ArmoryPanel
                mode="shop"
                weapons={weapons}
                userLevel={user.level}
                userGold={user.gold}
                onBuyWeapon={handleBuyWeapon}
                onEquipWeapon={handleEquipWeapon}
              />
            )}

            {activeTab === "analytics" && (
              <AnalyticsAndLeaderboard
                weeklyStats={weeklyStats}
                summary={summary}
                leaderboard={leaderboard}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

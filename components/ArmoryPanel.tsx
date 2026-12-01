"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Coins, Lock, ShoppingBag, Sparkles, Swords } from "lucide-react";
import { getRarityStyle } from "@/lib/rpg";
import { WeaponIcon } from "./HunterAvatar";

export interface ArmoryWeapon {
  id: string;
  name: string;
  description: string;
  rarity: string;
  unlockLevel: number;
  goldCost: number;
  iconName: string;
  statBonus: string;
  xpBonusPct: number;
  isUnlocked: boolean;
  isEquipped: boolean;
}

export function ArmoryPanel({
  weapons,
  userLevel,
  userGold,
  onBuyWeapon,
  onEquipWeapon,
  mode = "armory",
  onNavigateShop,
}: {
  weapons: ArmoryWeapon[];
  userLevel: number;
  userGold: number;
  onBuyWeapon: (weaponId: string) => Promise<void>;
  onEquipWeapon: (weaponId: string) => Promise<void>;
  mode?: "armory" | "shop";
  onNavigateShop?: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleBuy = async (weaponId: string) => {
    if (busyId) return;
    setBusyId(weaponId);
    try {
      await onBuyWeapon(weaponId);
    } finally {
      setBusyId(null);
    }
  };

  const handleEquip = async (weaponId: string) => {
    if (busyId) return;
    setBusyId(weaponId);
    try {
      await onEquipWeapon(weaponId);
    } finally {
      setBusyId(null);
    }
  };

  const unlockedCount = weapons.filter((w) => w.isUnlocked).length;

  return (
    <div className="relative border border-purple-500/40 p-5 shadow-neon-purple hud-panel">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 via-purple-500 to-cyan-400" />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            {mode === "shop" ? (
              <ShoppingBag className="h-5 w-5 text-amber-400" />
            ) : (
              <Swords className="h-5 w-5 text-amber-400" />
            )}
            <h2 className="font-display text-lg font-bold uppercase tracking-[0.18em] text-white">
              {mode === "shop" ? "SYSTEM WEAPON SHOP" : "SYSTEM ARMORY · INVENTORY"}
            </h2>
          </div>
          <p className="mt-1 font-hud text-xs uppercase tracking-wider text-zinc-400">
            {mode === "shop"
              ? `UNLOCKED: ${unlockedCount}/${weapons.length} · SPEND GOLD TO UNLOCK WEAPONS EARLY`
              : `UNLOCKED: ${unlockedCount}/${weapons.length} · EQUIP OWNED GEAR OR UNLOCK VIA LEVEL / SHOP`}
          </p>
        </div>

        <div className="flex items-center gap-2 border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 hud-clip-sm">
          <Coins className="h-4 w-4 text-amber-400" />
          <span className="font-display text-sm font-bold text-amber-300">
            {userGold.toLocaleString()} GOLD
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {weapons.map((weapon) => {
          const rarity = getRarityStyle(weapon.rarity);
          const canAfford = userGold >= weapon.goldCost;
          const isBusy = busyId === weapon.id;

          return (
            <motion.div
              key={weapon.id}
              whileHover={{ y: -3 }}
              className={`relative flex flex-col justify-between border p-4 transition hud-clip-sm ${
                weapon.isEquipped
                  ? "border-cyan-400/80 bg-cyan-950/25 shadow-neon-cyan"
                  : weapon.isUnlocked
                  ? `${rarity.border} bg-[#10121C]/90 ${rarity.glow}`
                  : "border-zinc-800/90 bg-[#0B0C12]/80"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider ${rarity.border} ${rarity.bg} ${rarity.text}`}
                  >
                    {weapon.rarity}
                  </span>
                  <span className="font-hud text-xs font-bold uppercase text-zinc-400">
                    Lv. {weapon.unlockLevel}
                  </span>
                </div>

                <div className="my-4 flex items-center gap-3.5">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center border bg-black/50 hud-clip-sm ${
                      weapon.isUnlocked ? rarity.border : "border-zinc-800 opacity-60"
                    }`}
                  >
                    <WeaponIcon iconName={weapon.iconName} size={36} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-bold text-white">
                      {weapon.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 font-hud text-xs font-bold text-cyan-300">
                      <Sparkles className="h-3 w-3" />
                      {weapon.statBonus}
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-zinc-400">
                  {weapon.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-800/70">
                {weapon.isEquipped ? (
                  <div className="flex w-full items-center justify-center gap-2 border border-cyan-400/60 bg-cyan-500/20 py-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-200 hud-clip-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    Equipped Gear
                  </div>
                ) : weapon.isUnlocked ? (
                  <button
                    onClick={() => handleEquip(weapon.id)}
                    disabled={isBusy}
                    className="w-full border border-purple-400/60 bg-purple-500/20 py-2 font-display text-xs font-bold uppercase tracking-wider text-purple-100 transition hover:bg-purple-500/35 disabled:opacity-50 hud-clip-sm"
                  >
                    {isBusy ? "Equipping..." : "Equip Weapon"}
                  </button>
                ) : mode === "armory" ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border border-zinc-800 bg-zinc-950/70 px-3 py-1.5 font-hud text-xs uppercase text-zinc-400">
                      <span className="flex items-center gap-1.5 text-rose-400/90">
                        <Lock className="h-3.5 w-3.5" />
                        Locked
                      </span>
                      <span>
                        Lv.{userLevel}/{weapon.unlockLevel} · {weapon.goldCost} G
                      </span>
                    </div>
                    {onNavigateShop ? (
                      <button
                        onClick={onNavigateShop}
                        className="flex w-full items-center justify-center gap-1.5 border border-amber-400/50 bg-amber-500/10 py-2 font-display text-xs font-bold uppercase tracking-wider text-amber-200 transition hover:bg-amber-500/25 hud-clip-sm"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Unlock in Shop ({weapon.goldCost} G)
                      </button>
                    ) : (
                      <button
                        onClick={() => handleBuy(weapon.id)}
                        disabled={!canAfford || isBusy}
                        className={`flex w-full items-center justify-center gap-1.5 border py-2 font-display text-xs font-bold uppercase tracking-wider transition hud-clip-sm ${
                          canAfford
                            ? "border-amber-400/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35"
                            : "cursor-not-allowed border-zinc-800 bg-zinc-900/60 text-zinc-500"
                        }`}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        {canAfford ? `Buy · ${weapon.goldCost} Gold` : `Need ${weapon.goldCost} Gold`}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => handleBuy(weapon.id)}
                      disabled={!canAfford || isBusy}
                      className={`flex w-full items-center justify-center gap-1.5 border py-2 font-display text-xs font-bold uppercase tracking-wider transition hud-clip-sm ${
                        canAfford
                          ? "border-amber-400/70 bg-amber-500/20 text-amber-200 hover:bg-amber-500/35"
                          : "cursor-not-allowed border-zinc-800 bg-zinc-900/60 text-zinc-500"
                      }`}
                    >
                      {canAfford ? (
                        <>
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {isBusy ? "Purchasing..." : `Buy · ${weapon.goldCost} Gold`}
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Need {weapon.goldCost} Gold (Lv.{userLevel}/{weapon.unlockLevel})
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

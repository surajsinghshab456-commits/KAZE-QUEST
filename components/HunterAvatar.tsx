"use client";

import React from "react";
import { HunterClass } from "@/lib/rpg";

export function HunterAvatar({
  hunterClass,
  size = 76,
  className = "",
}: {
  hunterClass: string;
  size?: number;
  className?: string;
}) {
  const normalized = hunterClass as HunterClass;

  if (normalized === "Arcane Scholar") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <radialGradient id="arcaneGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="url(#arcaneGlow)" />
        <polygon
          points="60,8 106,34 106,86 60,112 14,86 14,34"
          stroke="#06B6D4"
          strokeWidth="2.2"
          fill="#101522"
        />
        {/* Arcane Halo Ring */}
        <circle
          cx="60"
          cy="52"
          r="32"
          stroke="#8B5CF6"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        {/* Anime Scholar Silhouette & Hood */}
        <path
          d="M34 94C36 74 46 66 60 66C74 66 84 74 86 94"
          fill="#172033"
          stroke="#06B6D4"
          strokeWidth="2"
        />
        {/* Spiky Anime Hair */}
        <path
          d="M37 48L32 34L44 38L52 24L60 35L70 23L76 38L88 33L83 48C83 60 73 68 60 68C47 68 37 60 37 48Z"
          fill="#1E293B"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />
        {/* Glowing Cyber Visor Eyes */}
        <path d="M46 49L56 51L48 54Z" fill="#06B6D4" />
        <path d="M74 49L64 51L72 54Z" fill="#06B6D4" />
        {/* Floating Rune */}
        <polygon
          points="60,72 67,82 60,92 53,82"
          fill="#06B6D4"
          fillOpacity="0.3"
          stroke="#22D3EE"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (normalized === "Cyber Samurai") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <radialGradient id="samuraiGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="url(#samuraiGlow)" />
        <polygon
          points="60,8 106,34 106,86 60,112 14,86 14,34"
          stroke="#F43F5E"
          strokeWidth="2.2"
          fill="#191018"
        />
        {/* Katana Diagonal Behind */}
        <line x1="25" y1="92" x2="95" y2="24" stroke="#F43F5E" strokeWidth="2.5" />
        {/* Oni Kabuto Crest */}
        <path d="M40 36L28 22L48 31L60 20L72 31L92 22L80 36Z" fill="#F43F5E" fillOpacity="0.8" />
        {/* Samurai Armor Shoulders */}
        <path
          d="M28 95L38 72L60 66L82 72L92 95"
          fill="#241320"
          stroke="#FB7185"
          strokeWidth="2"
        />
        {/* Helmet & Visor */}
        <path
          d="M39 44C39 34 48 29 60 29C72 29 81 34 81 44V58C81 66 71 72 60 72C49 72 39 66 39 58V44Z"
          fill="#18181B"
          stroke="#F43F5E"
          strokeWidth="2"
        />
        {/* Glowing Crimson Slit Visor */}
        <path d="M43 48H77L73 54H47L43 48Z" fill="#F43F5E" />
        {/* Faceplate Mask */}
        <path d="M47 59L60 65L73 59" stroke="#FDA4AF" strokeWidth="1.6" />
      </svg>
    );
  }

  // Default: Shadow Assassin
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient id="shadowGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#shadowGlow)" />
      <polygon
        points="60,8 106,34 106,86 60,112 14,86 14,34"
        stroke="#8B5CF6"
        strokeWidth="2.2"
        fill="#131020"
      />
      {/* Shadow Wisps */}
      <path
        d="M32 82C26 68 30 50 40 38M88 82C94 68 90 50 80 38"
        stroke="#A78BFA"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      {/* High Collar Shadow Cloak */}
      <path
        d="M30 96L38 66L50 74L60 68L70 74L82 66L90 96"
        fill="#1B1530"
        stroke="#8B5CF6"
        strokeWidth="2"
      />
      {/* Shadow Hood / Hair */}
      <path
        d="M38 50L34 33L46 37L60 22L74 37L86 33L82 50C82 61 72 68 60 68C48 68 38 61 38 50Z"
        fill="#0F0D1A"
        stroke="#A78BFA"
        strokeWidth="1.8"
      />
      {/* Solo-Leveling Glowing Violet Eyes */}
      <path d="M44 48L56 52L46 54Z" fill="#C084FC" />
      <path d="M76 48L64 52L74 54Z" fill="#C084FC" />
      <circle cx="49" cy="51" r="1.5" fill="#E9D5FF" />
      <circle cx="71" cy="51" r="1.5" fill="#E9D5FF" />
    </svg>
  );
}

export function WeaponIcon({
  iconName,
  size = 36,
  className = "",
}: {
  iconName: string;
  size?: number;
  className?: string;
}) {
  switch (iconName) {
    case "katana":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <path d="M10 38L38 10L41 7L35 15L14 36L10 38Z" stroke="#22D3EE" strokeWidth="2.2" fill="#06B6D4" fillOpacity="0.25" />
          <path d="M14 30L18 34" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M22 14L27 18L24 23L30 26" stroke="#A5F3FC" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "daggers":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <path d="M10 34L22 10L24 22L10 34Z" stroke="#A78BFA" strokeWidth="2" fill="#8B5CF6" fillOpacity="0.3" />
          <path d="M38 34L26 10L24 22L38 34Z" stroke="#C084FC" strokeWidth="2" fill="#8B5CF6" fillOpacity="0.3" />
          <line x1="12" y1="36" x2="18" y2="30" stroke="#E9D5FF" strokeWidth="2.5" />
          <line x1="36" y1="36" x2="30" y2="30" stroke="#E9D5FF" strokeWidth="2.5" />
        </svg>
      );
    case "greatsword":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <path d="M24 5L30 13V32H18V13L24 5Z" stroke="#F59E0B" strokeWidth="2.2" fill="#F59E0B" fillOpacity="0.25" />
          <line x1="24" y1="10" x2="24" y2="30" stroke="#FDE68A" strokeWidth="1.5" />
          <path d="M12 32H36" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />
          <line x1="24" y1="32" x2="24" y2="43" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "crown":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <path
            d="M8 34L11 16L19 24L24 11L29 24L37 16L40 34H8Z"
            stroke="#F43F5E"
            strokeWidth="2.2"
            fill="#8B5CF6"
            fillOpacity="0.35"
          />
          <circle cx="24" cy="24" r="2.5" fill="#22D3EE" />
          <rect x="9" y="34" width="30" height="4" rx="1" fill="#F43F5E" fillOpacity="0.7" />
        </svg>
      );
    case "grimoire":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <rect x="11" y="9" width="26" height="30" rx="2" stroke="#38BDF8" strokeWidth="2" fill="#0EA5E9" fillOpacity="0.2" />
          <line x1="17" y1="9" x2="17" y2="39" stroke="#38BDF8" strokeWidth="1.8" />
          <polygon points="27,17 32,24 27,31 22,24" stroke="#A78BFA" strokeWidth="1.8" fill="#8B5CF6" fillOpacity="0.3" />
        </svg>
      );
    case "odachi":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <path d="M8 40C18 32 30 20 40 7L42 9C32 23 20 35 11 41L8 40Z" stroke="#FB7185" strokeWidth="2.2" fill="#F43F5E" fillOpacity="0.3" />
          <line x1="12" y1="33" x2="17" y2="38" stroke="#F59E0B" strokeWidth="2.8" />
        </svg>
      );
    case "twinblades":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <path d="M9 14C16 10 22 16 24 24C16 22 10 20 9 14Z" stroke="#C084FC" strokeWidth="2" fill="#8B5CF6" fillOpacity="0.35" />
          <path d="M39 34C32 38 26 32 24 24C32 26 38 28 39 34Z" stroke="#22D3EE" strokeWidth="2" fill="#06B6D4" fillOpacity="0.35" />
          <line x1="12" y1="36" x2="36" y2="12" stroke="#E4E4E7" strokeWidth="2" />
        </svg>
      );
    case "staff":
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <line x1="14" y1="38" x2="32" y2="14" stroke="#22D3EE" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="34" cy="12" r="6" stroke="#F43F5E" strokeWidth="2" fill="#8B5CF6" fillOpacity="0.4" />
          <circle cx="34" cy="12" r="2.2" fill="#22D3EE" />
        </svg>
      );
    default: // bokken
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
          <path d="M11 37L36 12L39 14L14 39L11 37Z" stroke="#A1A1AA" strokeWidth="2" fill="#71717A" fillOpacity="0.3" />
          <line x1="14" y1="31" x2="18" y2="35" stroke="#D4D4D8" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
}

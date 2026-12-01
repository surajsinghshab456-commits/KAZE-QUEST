"use client";

import React, { useRef, useState } from "react";

export function HoloCard({
  children,
  className = "",
  spotlightColor = "rgba(6, 182, 212, 0.16)",
  reducedMotion = false,
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  reducedMotion?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState(
    "perspective(1100px) rotateX(0deg) rotateY(0deg)"
  );
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const pctX = (relX / rect.width) * 100;
    const pctY = (relY / rect.height) * 100;

    // Gentle 3D holographic tilt (+/- 2.2 degrees max so UI stays ultra-crisp)
    const rotateY = ((relX / rect.width) - 0.5) * 4.4;
    const rotateX = ((0.5 - relY / rect.height)) * 4.4;

    setTransform(
      `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
    );
    setSpotlight({ x: pctX, y: pctY, active: true });
  };

  const handleMouseLeave = () => {
    setTransform("perspective(1100px) rotateX(0deg) rotateY(0deg)");
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion ? undefined : transform,
        transition: spotlight.active
          ? "transform 120ms ease-out"
          : "transform 360ms ease-out",
        willChange: reducedMotion ? undefined : "transform",
      }}
      className={`relative ${className}`}
    >
      {/* Dynamic Mouse-Following Radial Spotlight Overlay */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${spotlight.x}% ${spotlight.y}%, ${spotlightColor}, transparent 65%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

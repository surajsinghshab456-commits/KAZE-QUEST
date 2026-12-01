"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  pulseSpeed: number;
  phase: number;
}

export function CyberParticlesCanvas({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const colors = ["139, 92, 246", "6, 182, 212", "244, 63, 94"];
    const count = Math.min(48, Math.max(22, Math.floor(width / 34)));

    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.15 - Math.random() * 0.35,
      radius: 1.2 + Math.random() * 2.1,
      color: colors[i % colors.length],
      alpha: 0.25 + Math.random() * 0.45,
      pulseSpeed: 0.015 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const dynamicAlpha =
          p.alpha * (0.65 + 0.35 * Math.sin(tick * p.pulseSpeed + p.phase));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${dynamicAlpha.toFixed(3)})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${p.color}, 0.7)`;
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [reducedMotion]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="h-full w-full opacity-80"
        />
      )}
      {/* Subtle Cyber Scanlines Overlay */}
      <div
        aria-hidden="true"
        className="cyber-scanlines absolute inset-0 opacity-[0.14]"
      />
    </div>
  );
}

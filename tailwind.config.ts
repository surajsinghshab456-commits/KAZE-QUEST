import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#09090B",
        panel: "#111118",
        "panel-elevated": "#161622",
        "neon-purple": "#8B5CF6",
        "neon-cyan": "#06B6D4",
        "neon-crimson": "#F43F5E",
        "neon-gold": "#F59E0B",
        "neon-emerald": "#10B981",
      },
      fontFamily: {
        display: ["var(--font-orbitron)", "var(--font-rajdhani)", "sans-serif"],
        hud: ["var(--font-rajdhani)", "sans-serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "neon-purple": "0 0 20px rgba(139, 92, 246, 0.35), inset 0 0 12px rgba(139, 92, 246, 0.12)",
        "neon-cyan": "0 0 20px rgba(6, 182, 212, 0.35), inset 0 0 12px rgba(6, 182, 212, 0.12)",
        "neon-crimson": "0 0 20px rgba(244, 63, 94, 0.35), inset 0 0 12px rgba(244, 63, 94, 0.12)",
        "neon-gold": "0 0 20px rgba(245, 158, 11, 0.35), inset 0 0 12px rgba(245, 158, 11, 0.12)",
      },
      animation: {
        "pulse-glow": "pulseGlow 2.4s ease-in-out infinite",
        "scanline": "scanline 6s linear infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "0.75", filter: "drop-shadow(0 0 8px rgba(139,92,246,0.5))" },
          "50%": { opacity: "1", filter: "drop-shadow(0 0 16px rgba(6,182,212,0.85))" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

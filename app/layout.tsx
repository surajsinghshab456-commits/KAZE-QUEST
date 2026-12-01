import type { Metadata } from "next";
import { Orbitron, Plus_Jakarta_Sans, Rajdhani } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["500", "600", "700", "800", "900"],
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  variable: "--font-rajdhani",
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "KAZE QUEST | System Awakening · Anime RPG Habit & Study Tracker",
  description:
    "Level up your real-life study habits inside a Solo Leveling & Persona 5 inspired Cyberpunk-Anime HUD.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${rajdhani.variable} ${jakarta.variable} dark`}
    >
      <body className="min-h-screen cyber-grid-bg text-zinc-100 antialiased selection:bg-purple-500/40 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}

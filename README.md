# KAZE QUEST — Anime-Themed RPG Habit & Study Tracker

A full-stack **Cyberpunk-Anime HUD** habit and study tracker inspired by *Solo Leveling*'s System UI and *Persona 5*, built with **Next.js (App Router)**, **React**, **Tailwind CSS**, **Framer Motion**, **Prisma ORM**, and **SQLite**.

---

## Key Features

- **System Awakening Auth & Hunter Classes:** Register or log in via JWT cookie authentication (`jose` + `bcryptjs`) and select an anime hunter class (*Shadow Assassin*, *Arcane Scholar*, or *Cyber Samurai*) with custom SVG avatars.
- **Hunter Status Window:** Live Rank (`E-Rank` → `S-Rank`), Level, animated XP progress bar (`currentXP / nextLevelXP`), Gold Coins, glowing Daily Streak Flame Counter, 7-Day Streak Matrix, and dynamic Equipped Gear badge.
- **Daily Quests (Habit & Study Task Manager):** Create, edit, filter, and delete quests across 4 difficulty ranks:
  - **E-Rank (Easy · 15 mins):** `+25 XP`, `+10 Gold`
  - **C-Rank (Medium · 45 mins):** `+60 XP`, `+25 Gold`
  - **A-Rank (Hard · 2 hrs):** `+150 XP`, `+60 Gold`
  - **S-Rank (Boss Battle · Exam Prep):** `+300 XP`, `+150 Gold`
  - Completing a quest triggers a slash animation, floating XP/Gold toast, and a **LEVEL UP! SYSTEM NOTIFICATION** modal with `canvas-confetti` particle effects when crossing level thresholds.
- **Focus Dungeon (Dungeon Raid Pomodoro Timer):** Circular neon countdown timer (`25m Raid`, `50m Double Gate`, `5m Sanctuary Rest`) that grants bonus XP (`+40 XP` for 25m) and logs study minutes into weekly analytics upon full completion.
- **Armory & Weapon System Shop:** 9 anime weapons (from *Wooden Bokken* to *Monarch's Crown* and *Celestial Railgun Staff*) that auto-unlock on level milestones or can be bought early with Gold and equipped to boost XP gains.
- **Guild Leaderboard & Study Analytics:** 7-day Recharts bar chart tracking XP gained and hours studied alongside a Guild Hunter Leaderboard ranked by Level and Streak.

---

## Project Structure

```text
├── app/
│   ├── api/
│   │   ├── analytics/route.ts
│   │   ├── armory/
│   │   │   ├── buy/route.ts
│   │   │   ├── equip/route.ts
│   │   │   └── route.ts
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   ├── me/route.ts
│   │   │   └── register/route.ts
│   │   ├── focus/complete/route.ts
│   │   ├── leaderboard/route.ts
│   │   └── quests/
│   │       ├── [id]/route.ts
│   │       └── route.ts
│   ├── dashboard/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AnalyticsAndLeaderboard.tsx
│   ├── ArmoryPanel.tsx
│   ├── AuthPortal.tsx
│   ├── DailyQuestsBoard.tsx
│   ├── DashboardClient.tsx
│   ├── FloatingXpToast.tsx
│   ├── FocusDungeon.tsx
│   ├── HunterAvatar.tsx
│   ├── HunterStatusWindow.tsx
│   └── LevelUpModal.tsx
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── progression.ts
│   ├── rpg.ts
│   └── utils.ts
└── prisma/
    ├── schema.prisma
    └── seed.ts
```

---

## Local Setup & Execution

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (already pre-configured for local SQLite):
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="replace-with-a-strong-random-secret"
   ```

3. **Generate Prisma client, run migrations, and seed the database:**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`. You can click **Demo Hunter Login** (`hunter@kazequest.gg` / `ShadowMonarch123!`) or register a brand-new Hunter account.

---

## Deploying to Vercel / Render

### Option A: Render (Web Service with Persistent Disk or PostgreSQL)
1. Push this repository to GitHub.
2. Create a new **Web Service** on Render pointing to the repo.
3. Build Command:
   ```bash
   npm install && npx prisma generate && npx prisma migrate deploy && npm run build
   ```
4. Start Command:
   ```bash
   npm start
   ```
5. Add environment variables `DATABASE_URL` and `JWT_SECRET`.

### Option B: Vercel (with Managed PostgreSQL — Neon / Supabase / Vercel Postgres)
> Note: Vercel serverless functions use an ephemeral filesystem, so switch Prisma's datasource from SQLite to PostgreSQL before deploying to Vercel.

1. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Provision a PostgreSQL database (e.g., Neon or Supabase) and set `DATABASE_URL` and `JWT_SECRET` in Vercel Project Settings.
3. Push schema and seed against your Postgres database:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. Deploy with Vercel CLI or Git integration:
   ```bash
   npx vercel --prod
   ```
   Vercel automatically runs `npm run build` (`prisma generate && next build`).

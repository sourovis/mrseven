# Absolute System — Next.js + Supabase

A real-project foundation for the single-player **Absolute System** cross-anime progression RPG.

## Stack

- Next.js App Router + React + TypeScript
- Supabase Auth for player accounts
- Supabase Postgres for cloud saves
- Row Level Security (RLS) so each player can access only their own save
- Local browser backup plus JSON export backup

Supabase is used instead of MongoDB because the game has relational concepts such as players, systems, skills, equipment, currencies, dungeons and quests. The first version stores a versioned save document as JSONB; as the game grows, high-volume or query-heavy entities can be normalized into separate tables without changing the account system.

## Requirements

- Node.js 20.9 or newer
- npm
- A free Supabase account/project

## 1. Install dependencies

```bash
npm install
```

## 2. Create a Supabase project

1. Create a project at https://database.new.
2. Open **Project Settings → API** (or the project Connect dialog).
3. Copy the **Project URL** and the **Publishable key**. Use the publishable key, not a secret/service-role key.
4. Copy `.env.example` to `.env.local` and fill in the values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_` variable or browser code.

## 3. Create the save table

In the Supabase Dashboard, open **SQL Editor**, paste the contents of:

`supabase/migrations/0001_player_saves.sql`

Run the SQL. It creates `public.player_saves` and enables Row Level Security policies that restrict every record to its authenticated owner.

## 4. Configure Auth

In Supabase Dashboard → **Authentication → URL Configuration**:

- Site URL: `http://localhost:3000`
- Add Redirect URL: `http://localhost:3000/auth/callback`

For deployment, add your production domain and `https://YOUR_DOMAIN/auth/callback` as well.

For the quickest local test, you can turn off email confirmation in Auth settings. Otherwise, players must confirm their email before signing in.

## 5. Run locally

```bash
npm run dev
```

Open http://localhost:3000, create an account, and enter the game. The app will create the player's first save automatically after sign-in.

Other useful commands:

```bash
npm run typecheck
npm run lint
npm run build
```

## Project structure

```text
src/
  app/
    api/save/route.ts        # Authenticated GET/PUT cloud-save API
    auth/callback/route.ts   # Supabase email confirmation callback
    game/                    # Protected game page and React client
    login/                   # Sign in / sign up
  lib/
    game/                    # Player state, systems, skill and dungeon catalogues
    supabase/                # Browser and server Supabase clients
supabase/
  migrations/                # Version-controlled SQL schema and RLS
src/proxy.ts                 # Next.js 16 Supabase session refresh
```

## What works in this foundation

- Email/password sign-up and sign-in.
- Auth-protected game route.
- One cloud save per account.
- Browser autosave to Supabase and manual save.
- Twelve independent awakening systems; only the protagonist can awaken all twelve.
- Independent energy reserves per awakened system.
- Skill catalogue, source-system checks, skill coin purchase and equip slots.
- Character levels, EXP, attribute points and rank progression.
- Dungeon levels with rank/level requirements and reward scaling. Dungeon EXP and Gold rise with dungeon level; Dungeon Coins are also awarded.
- Starter NPC shop and inventory/resource screens.
- Save row protected by database RLS.
- Legacy v3 HTML save import for core profile, currencies, awakenings, skills and dungeon progress; equipment/territory payload is retained for later migration.

## Important implementation boundary

This is the first full-stack project foundation, not the finished game. The first build keeps progression decisions in the React game client and saves the resulting state through an authenticated API. That is appropriate for a private single-player prototype, but it is not cheat-resistant. Before public competitive play or valuable player-to-player economies are introduced, move purchases, drops, combat results, evolution and currency changes into server-side game actions / Postgres RPC functions and validate every transaction on the server.

The current UI uses a small sample skill and dungeon catalogue. The larger cross-anime catalogue, equipment sets, all six shops, crafting recipes, world map, territory, mounts, combat animations and boss AI should be migrated in separate feature modules after this foundation is running.

## Free-plan notes

Supabase currently lists a Free plan with 500 MB database size, 50,000 monthly active users, 1 GB file storage and 5 GB egress. Free projects can pause after one week of inactivity, and the plan currently allows two active projects. Check the live pricing page before launch because plan limits can change: https://supabase.com/pricing.

## Existing HTML prototype

The earlier standalone HTML prototype can remain as a reference during migration. Do not delete its local save until you have exported a JSON backup. This new app uses a versioned `PlayerSave` model; the Inventory screen includes an importer for the older v3 HTML export. It preserves the core progression and stores equipment/territory data in a legacy field pending the React equipment/territory modules.

## Copyright note

This is a fan-made crossover game prototype using names from existing anime/light-novel franchises. Keep it non-commercial unless you have the necessary rights or replace franchise-owned names and artwork with original content.

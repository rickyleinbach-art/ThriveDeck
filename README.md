# ThriveDeck

A personal health deck: weight and body measurements, nutrition logging, exercise,
peptide tracking, habits and health metrics, analytics, community, challenges, and
an AI coach. Built as a single-user app — the owner is the only account.

## Stack

- **Next.js 15** (App Router) + React 19 + TypeScript
- **Tailwind** + shadcn/ui + Framer Motion
- **Supabase** — Postgres, Auth, Storage
- **Prisma** for the schema and generated client, **Zod** for validation,
  **TanStack Query** for client data
- **Recharts** for charts, **Stripe** for billing
- Deployed on **Netlify** (`netlify.toml`, `@netlify/plugin-nextjs`). PWA-capable.

## Getting it running

You need your own Supabase project. Nothing in this repo points at a live
database, and no data comes with it.

### 1. Install

```bash
npm install
```

### 2. Create a Supabase project

At [supabase.com](https://supabase.com). Once it exists, open
**Project Settings → API** and **Project Settings → Database** to collect the
values for the next step.

### 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in the four variables under `REQUIRED`. Everything else in that file is
optional and gates a specific feature — read the comments there before setting
any of it. `.env.local` is gitignored; keep it that way.

### 4. Create the schema

**This is the step that is easy to get wrong.** `prisma/migrations/` holds 15
plain `.sql` files, not Prisma-managed migrations — there is no
`migration_lock.toml` and no per-migration directories. Run them **in numeric
order** in the Supabase SQL editor:

```
0001_foundation_profiles.sql    →  0009_community.sql
0002_weight_loss.sql            →  0010_challenges.sql
0003_nutrition.sql              →  0011_notification_prefs.sql
0004_exercise.sql               →  0012_nutrition_label_scan.sql
0005_guided_programs.sql        →  0013_onboarding.sql
0006_food_catalog.sql           →  0014_onboarding_multiselect.sql
0007_peptides.sql               →  0015_subscriptions.sql
0008_habits_health_metrics.sql
```

Each file creates its tables **and** its row-level security policies. Prisma
does not manage Postgres RLS, so skipping these files — or running
`prisma migrate dev` instead of them — leaves tables without policies and the
app unusable. Do not run `prisma migrate dev` against a database set up this
way; it will try to author a new migration from scratch.

Then generate the Prisma client:

```bash
npx prisma generate
```

### 5. Point Supabase Auth at your app

Auth is email + password, with a callback at `/auth/callback`. In
**Authentication → URL Configuration**, set the Site URL and add a redirect URL
for wherever you are running:

```
http://localhost:3000/auth/callback
```

Then turn **email confirmation off** under **Authentication → Sign In / Providers
→ Email**. The signup page assumes `signUp` returns an active session and sends
you straight to `/dashboard`. Leave Supabase's default confirmation on and
signup returns no session, so you land back at login with no error shown — it
looks broken but isn't.

### 6. Run

```bash
npm run dev
```

The app is at `http://localhost:3000`. Sign up, and onboarding will walk you
through profile setup.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | `prisma generate` then `next build` |
| `npm start` | Serve a production build |
| `npm run lint` | ESLint |
| `npm run db:generate` | Regenerate the Prisma client after a schema edit |
| `npm run db:studio` | Prisma Studio against your database |

## Layout

```
src/
  app/
    (auth)/          login, signup, password reset
    (dashboard)/     one route per module — weight, nutrition, exercise,
                     peptides, habits, health, analytics, progress, recipes,
                     ai-coach, community, challenges, profile, settings
    api/             route handlers (Stripe webhook, nutrition label scan, …)
    auth/callback/   Supabase auth callback
    onboarding/      first-run profile setup
  components/        shared UI, shadcn primitives
  hooks/
  lib/
    supabase/        every Supabase client lives here — never inline one
    validations/     Zod schemas
    <module>/        domain logic per module
  types/
prisma/
  schema.prisma      models — Prisma owns table structure
  migrations/        raw SQL: tables + RLS policies (see step 4)
docs/
  PRD.md             full product spec
```

## Conventions

These are enforced by convention rather than tooling, so they matter:

- **App Router only.** Server Components by default; `"use client"` only where
  a component genuinely needs it.
- **All Supabase access goes through `src/lib/supabase`.** Never construct a
  client inline.
- **Every table has RLS, and every policy scopes to `auth.uid() = user_id`.**
  A new table without a policy is a data leak.
- **Validate every input with Zod**, from `src/lib/validations`.
- **Use the existing design tokens and shadcn components.** Don't add new UI
  primitives.
- **Mobile-first**, with dark and light mode through the theme provider.
- **Never log health metric values, lab results, or medication data** — not to
  the console, not to any sink. Treat all health data as sensitive.

## A note on the peptide module

The peptide reference library states doses, mixing protocols, and medical
information directly, and the AI Coach answers dosing questions rather than
deferring them. That is deliberate for a single-user deck, and it comes with one
rule that is not optional:

**Every dose figure carries a provenance tier — `approved`, `trial`, or
`research`.** An approved-label dose and an animal-study dose are different
kinds of number, and keeping them distinct is the most useful thing on the page.
Figures come from a regulatory label, a trial protocol, or published literature,
recorded in `src/lib/peptides/reference.ts`. If a compound has no sourced
figure, the app says so rather than estimating one. The coach answers only from
`src/lib/coach/peptide-answers.ts`, so every number it can emit is one already
written down and attributed.

Don't add a dose figure without its source and tier.

## Deploying

`netlify.toml` is set up for Netlify: build command `npm run build`, publish
directory `.next`, Node 20, and `@netlify/plugin-nextjs` declared explicitly so
CI produces a real server handler rather than static files. Set the same
environment variables in the Netlify UI that you have in `.env.local`.

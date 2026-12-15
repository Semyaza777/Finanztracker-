# LifeOS

A personal operating system: finance, planning, goals, habits, health and an assistant in one app.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Recharts · Lucide · Supabase (optional)

## Getting started

```bash
cd lifeos
npm install
npm run dev        # http://localhost:3000
```

On first launch the app seeds realistic demo data relative to today's date.
Settings → *Restore demo data* / *Clear all data* resets it.

## Architecture

```
src/
  app/                    Routes (one thin page.tsx per module)
  components/
    ui/                   Design-system primitives (Card, Button, Modal, Field, Badge, Progress, Toast, …)
    layout/               AppShell, sidebar, mobile drawer, DataGate (loading / error states)
    charts/               Recharts wrappers with shared tooltip & legend
    forms/                Create/edit dialogs for every entity + useEntityForm + EntityDialogs
    dashboard/            Dashboard widgets
    finance|planner|goals|habits|health|assistant|settings/   Module views
    tasks/                Shared task list item
  lib/
    types.ts              Domain types (single source of truth)
    selectors.ts          Pure calculations (totals, streaks, weekly stats) shared by all views
    data/                 Persistence boundary
      repository.ts       LifeOSRepository interface
      local-repository.ts localStorage implementation (default)
      supabase-repository.ts Supabase implementation
    demo-data.ts          Date-relative demo data
    assistant.ts          Local rule-based assistant (seam for a future LLM)
  store/lifeos-store.tsx  React context store: optimistic CRUD with rollback + error toast
supabase/schema.sql       Tables + row-level security
```

**Data flow:** UI → `useLifeOS()` store → `LifeOSRepository`. The store applies each change
optimistically and rolls back if persisting fails, so swapping storage backends needs no UI changes.

## Supabase

1. Create a project and run `supabase/schema.sql` in the SQL editor.
2. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

Note: the tables are protected by row-level security, so a sign-in flow (Supabase Auth) is
required before data can be read or written. That is the next milestone; until then the app uses localStorage.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (also type-checks) |
| `npm run lint` | ESLint |

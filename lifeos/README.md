# LifeOS

Persönliches Betriebssystem fürs iPhone: Finanzen, Planer, Ziele, Gewohnheiten, Fitness und Assistent.
Dunkles Navy-Design, deutsche Oberfläche, als PWA installierbar.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Recharts · Lucide · Supabase (vorbereitet)

## Starten

```bash
cd lifeos
npm install
npm run dev                 # http://localhost:3000
```

Beim ersten Start werden **Demo-Daten** erzeugt (z. B. 1.450 € Einnahmen, 820 € Ausgaben, Sparziel 1.250 / 5.000 €).
Profil → *Daten* setzt sie zurück oder löscht alles.

## Auf dem iPhone testen

1. Rechner und iPhone im selben WLAN.
2. `npm run build && npx next start -H 0.0.0.0` (oder `npm run dev -- -H 0.0.0.0`).
3. IP des Rechners herausfinden (macOS: `ipconfig getifaddr en0`) und auf dem iPhone in Safari `http://<IP>:3000` öffnen.
4. Teilen → „Zum Home-Bildschirm“ → LifeOS startet im Vollbild ohne Safari-Leisten.

Hinweis: Über eine lokale `http://`-Adresse speichert jedes Gerät seine eigenen Daten (localStorage).
Für dauerhaften Zugriff von unterwegs die App z. B. auf Vercel deployen (HTTPS).

**Offline:** Es gibt noch keinen Service Worker. Die App braucht beim Start eine Verbindung zum Server.

## Navigation

Tab-Leiste: **Home · Finanzen · Planer · Ziele · Profil**.
Gewohnheiten, Gesundheit & Fitness und Assistent sind Unterseiten im Profil (`/habits`, `/health`, `/assistant`).
`/settings` leitet auf `/profile` um.

## Architektur

```
src/
  app/                    Routen (je eine schlanke page.tsx), manifest.ts, icon.png, apple-icon.png
  components/
    ui/                   Bausteine (Card, Button, Bottom-Sheet, Field, Badge, Progress, Toast, Segmented)
    layout/               AppShell, BottomNav, MobileHeader, DataGate (Lade-/Fehlerzustand)
    dashboard/            Startseiten-Widgets
    forms/                Erstellen/Bearbeiten/Löschen für alle Einträge
    charts/               Recharts-Wrapper (Farben für dunklen Hintergrund geprüft)
    notifications/        Mitteilungs-Sheet
    finance|planner|goals|habits|health|assistant|profile/   Modulseiten
  hooks/use-now.ts        Aktuelle Uhrzeit (nur im Browser)
  lib/
    types.ts              Domänentypen
    selectors.ts          Reine Berechnungen (Summen, Serien, Fristen)
    notifications.ts      Hinweise aus den Daten
    data/                 Repository-Schnittstelle: localStorage (Standard) und Supabase
    demo-data.ts          Datumsrelative deutsche Demo-Daten
    assistant.ts          Lokaler, regelbasierter Assistent (Platz für ein KI-Modell)
  store/lifeos-store.tsx  Optimistische Änderungen mit Rollback
supabase/schema.sql       Tabellen + Row-Level-Security
```

## Supabase (Phase 2)

1. `supabase/schema.sql` im SQL-Editor ausführen.
2. `.env.example` nach `.env.local` kopieren und URL + Anon-Key eintragen.

Die Tabellen sind per Row-Level-Security geschützt; ohne Login (Supabase Auth) sind keine Lese-/Schreibzugriffe möglich.

## Skripte

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Entwicklungsserver |
| `npm run build` | Produktions-Build inkl. Typprüfung |
| `npm run lint` | ESLint |

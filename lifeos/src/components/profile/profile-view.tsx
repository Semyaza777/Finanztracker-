"use client";

import { Bot, ChevronRight, Database, HeartPulse, Repeat, RotateCcw, Share, SquarePlus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Button } from "@/components/ui/button";
import { Card, SectionTitle } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { isSupabaseConfigured } from "@/lib/data";
import type { Currency } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: "EUR", label: "Euro (€)" },
  { value: "CHF", label: "Schweizer Franken (CHF)" },
  { value: "USD", label: "US-Dollar ($)" },
  { value: "GBP", label: "Britisches Pfund (£)" },
];

const AREAS = [
  { href: "/habits", label: "Gewohnheiten", icon: Repeat },
  { href: "/health", label: "Gesundheit & Fitness", icon: HeartPulse },
  { href: "/assistant", label: "Assistent", icon: Bot },
];

export function ProfileView() {
  const { data, saveSettings, loadDemoData, clearAllData } = useLifeOSData();
  const toast = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<"demo" | "clear" | null>(null);
  const s = data.settings;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const budget = Number(String(f.get("monthlyBudget")).replace(",", "."));
    const target = Number(f.get("weeklyWorkoutTarget"));
    const next: Record<string, string> = {};
    if (!Number.isFinite(budget) || budget <= 0) next.monthlyBudget = "Budget muss größer als 0 sein";
    if (!Number.isInteger(target) || target < 1 || target > 14) next.weeklyWorkoutTarget = "Bitte eine Zahl von 1 bis 14";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await saveSettings({ ...s, name: String(f.get("name") ?? "").trim(), currency: f.get("currency") as Currency, monthlyBudget: budget, weeklyWorkoutTarget: target });
      toast.show({ message: "Einstellungen gespeichert" });
    } catch {
      /* toast shown by store */
    } finally {
      setSaving(false);
    }
  }

  async function runConfirmed() {
    const action = confirm;
    setConfirm(null);
    try {
      if (action === "demo") {
        await loadDemoData();
        toast.show({ message: "Demo-Daten wiederhergestellt" });
      } else {
        await clearAllData();
        toast.show({ message: "Alle Daten gelöscht" });
      }
    } catch {
      /* toast shown by store */
    }
  }

  return (
    <>
      <MobileHeader title="Profil" />

      <Card className="flex items-center gap-4 p-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-white">{(s.name || "?").charAt(0).toUpperCase()}</span>
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold text-fg">{s.name || "Ohne Namen"}</p>
          <p className="text-[13px] text-muted">{s.demoMode ? "Demo-Modus aktiv" : "Persönlicher Bereich"}</p>
        </div>
      </Card>

      <SectionTitle>Bereiche</SectionTitle>
      <Card className="overflow-hidden">
        <ul className="divide-y divide-line">
          {AREAS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-13 items-center gap-3 px-4 active:bg-white/5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/20 text-accent"><Icon className="size-[18px]" aria-hidden /></span>
                <span className="flex-1 text-[15px] text-fg">{label}</span>
                <ChevronRight className="size-5 text-subtle" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <SectionTitle>Einstellungen</SectionTitle>
      <Card className="p-4">
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label="Name" htmlFor="set-name">
            <Input id="set-name" name="name" defaultValue={s.name} placeholder="Dein Name" autoComplete="given-name" />
          </Field>
          <Field label="Währung" htmlFor="set-currency">
            <Select id="set-currency" name="currency" defaultValue={s.currency}>
              {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Monatsbudget" htmlFor="set-budget" error={errors.monthlyBudget}>
              <Input id="set-budget" name="monthlyBudget" type="text" inputMode="decimal" defaultValue={String(s.monthlyBudget).replace(".", ",")} aria-invalid={!!errors.monthlyBudget} />
            </Field>
            <Field label="Trainings / Woche" htmlFor="set-workouts" error={errors.weeklyWorkoutTarget}>
              <Input id="set-workouts" name="weeklyWorkoutTarget" type="number" inputMode="numeric" min="1" max="14" defaultValue={s.weeklyWorkoutTarget} aria-invalid={!!errors.weeklyWorkoutTarget} />
            </Field>
          </div>
          <Button type="submit" disabled={saving} className="w-full">{saving ? "Wird gespeichert …" : "Einstellungen speichern"}</Button>
        </form>
      </Card>

      <section id="daten" className="scroll-mt-4">
        <SectionTitle>Daten</SectionTitle>
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <p className="text-[13px] text-muted">
              <span className="block text-[15px] font-medium text-fg">Speicherort: {isSupabaseConfigured ? "Supabase" : "Dieses Gerät"}</span>
              {isSupabaseConfigured ? "Deine Daten werden mit Supabase synchronisiert." : "Daten bleiben lokal in diesem Browser. Eine Synchronisierung folgt mit Supabase."}
              {s.demoMode && " Aktuell siehst du Demo-Daten mit Beispielwerten."}
            </p>
          </div>
          <div className="mt-4 space-y-2">
            <Button variant="secondary" className="w-full" onClick={() => setConfirm("demo")}><RotateCcw className="size-4" /> Demo-Daten wiederherstellen</Button>
            <Button variant="ghost" className="w-full text-red-300 hover:bg-red-500/10 hover:text-red-200" onClick={() => setConfirm("clear")}><Trash2 className="size-4" /> Alle Daten löschen</Button>
          </div>
        </Card>
      </section>

      <SectionTitle>Auf dem iPhone installieren</SectionTitle>
      <Card className="p-4">
        <ol className="space-y-3 text-[15px] text-fg">
          <li className="flex items-center gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[13px] font-semibold">1</span>In Safari öffnen</li>
          <li className="flex items-center gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[13px] font-semibold">2</span><span>Auf <Share className="inline size-4 align-[-2px] text-accent" aria-label="Teilen" /> „Teilen“ tippen</span></li>
          <li className="flex items-center gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[13px] font-semibold">3</span><span><SquarePlus className="inline size-4 align-[-2px] text-accent" aria-hidden /> „Zum Home-Bildschirm“ wählen</span></li>
        </ol>
      </Card>
      <p className="mt-6 mb-2 text-center text-[12px] text-subtle">LifeOS · Phase 1</p>

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === "demo" ? "Demo-Daten wiederherstellen?" : "Alle Daten löschen?"}
        description={confirm === "demo" ? "Alle aktuellen Einträge werden durch frische Beispieldaten ersetzt." : "Aufgaben, Termine, Buchungen, Ziele, Gewohnheiten und Trainings werden endgültig gelöscht."}
      >
        <div className="flex flex-col gap-2">
          <Button variant={confirm === "clear" ? "danger" : "primary"} className="w-full" onClick={() => void runConfirmed()}>{confirm === "demo" ? "Wiederherstellen" : "Endgültig löschen"}</Button>
          <Button variant="secondary" className="w-full" onClick={() => setConfirm(null)}>Abbrechen</Button>
        </div>
      </Modal>
    </>
  );
}

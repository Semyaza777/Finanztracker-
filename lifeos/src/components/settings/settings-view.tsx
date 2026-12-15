"use client";

import { Database, RotateCcw, Trash2, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { isSupabaseConfigured } from "@/lib/data";
import type { Currency } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";

const CURRENCIES: Currency[] = ["EUR", "USD", "GBP", "CHF"];

export function SettingsView() {
  const { data, saveSettings, loadDemoData, clearAllData } = useLifeOSData();
  const toast = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<"demo" | "clear" | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const budget = Number(f.get("monthlyBudget"));
    const target = Number(f.get("weeklyWorkoutTarget"));
    const next: Record<string, string> = {};
    if (!Number.isFinite(budget) || budget <= 0) next.monthlyBudget = "Budget must be greater than 0";
    if (!Number.isInteger(target) || target < 1 || target > 14) next.weeklyWorkoutTarget = "Enter a number from 1 to 14";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await saveSettings({ name: String(f.get("name") ?? "").trim(), currency: f.get("currency") as Currency, monthlyBudget: budget, weeklyWorkoutTarget: target });
      toast.show({ message: "Settings saved" });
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
        toast.show({ message: "Demo data restored" });
      } else {
        await clearAllData();
        toast.show({ message: "All data cleared" });
      }
    } catch {
      /* toast shown by store */
    }
  }

  const s = data.settings;
  return (
    <>
      <PageHeader title="Settings" description="Personalize LifeOS and manage your data." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Profile & preferences" icon={<UserRound className="size-4" />} />
          <CardBody>
            <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field label="Display name" htmlFor="set-name">
                <Input id="set-name" name="name" defaultValue={s.name} placeholder="Your name" />
              </Field>
              <Field label="Currency" htmlFor="set-currency">
                <Select id="set-currency" name="currency" defaultValue={s.currency}>
                  {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Monthly budget" htmlFor="set-budget" error={errors.monthlyBudget}>
                <Input id="set-budget" name="monthlyBudget" type="number" min="1" step="any" defaultValue={s.monthlyBudget} aria-invalid={!!errors.monthlyBudget} />
              </Field>
              <Field label="Weekly workout target" htmlFor="set-workouts" error={errors.weeklyWorkoutTarget}>
                <Input id="set-workouts" name="weeklyWorkoutTarget" type="number" min="1" max="14" defaultValue={s.weeklyWorkoutTarget} aria-invalid={!!errors.weeklyWorkoutTarget} />
              </Field>
              <div className="sm:col-span-2 flex justify-end">
                <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save settings"}</Button>
              </div>
            </form>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Data" icon={<Database className="size-4" />} />
          <CardBody className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-medium text-navy-900">Storage: {isSupabaseConfigured ? "Supabase" : "This browser"}</p>
              <p className="mt-1">
                {isSupabaseConfigured ? "Your data syncs to your Supabase project." : "Data is saved locally in this browser. Connect Supabase to sync across devices."}
              </p>
            </div>
            <Button variant="secondary" className="w-full" onClick={() => setConfirm("demo")}><RotateCcw className="size-4" /> Restore demo data</Button>
            <Button variant="secondary" className="w-full text-red-600 hover:bg-red-50" onClick={() => setConfirm("clear")}><Trash2 className="size-4" /> Clear all data</Button>
          </CardBody>
        </Card>
      </div>

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === "demo" ? "Restore demo data?" : "Clear all data?"}
        description={confirm === "demo" ? "This replaces everything with fresh sample data." : "This permanently deletes all tasks, events, transactions, goals, habits and workouts."}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirm(null)}>Cancel</Button>
          <Button variant={confirm === "clear" ? "danger" : "primary"} onClick={() => void runConfirmed()}>{confirm === "demo" ? "Restore" : "Delete everything"}</Button>
        </div>
      </Modal>
    </>
  );
}

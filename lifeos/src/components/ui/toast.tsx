"use client";

import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "success" | "error";
interface Toast {
  id: number;
  tone: Tone;
  message: string;
}

interface ToastApi {
  show: (t: { tone?: Tone; message: string }) => void;
}

const ToastContext = createContext<ToastApi | null>(null);
let counter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);
  const show = useCallback<ToastApi["show"]>(
    ({ tone = "success", message }) => {
      const id = ++counter;
      setToasts((ts) => [...ts.slice(-2), { id, tone, message }]);
      window.setTimeout(() => dismiss(id), 3500);
    },
    [dismiss],
  );
  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex w-full max-w-sm animate-scale-in items-center gap-3 rounded-xl border border-line-strong bg-raised px-4 py-3 text-sm text-fg shadow-elevated"
          >
            {t.tone === "success" ? (
              <CheckCircle2 className="size-4 shrink-0 text-emerald-400" aria-hidden />
            ) : (
              <AlertCircle className="size-4 shrink-0 text-red-400" aria-hidden />
            )}
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className={cn("-m-2 flex size-11 items-center justify-center rounded-full text-muted hover:text-fg")} aria-label="Hinweis schließen">
              <X className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

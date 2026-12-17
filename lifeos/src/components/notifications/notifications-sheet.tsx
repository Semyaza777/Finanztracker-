"use client";

import { AlertCircle, BellOff, CheckCircle2, ChevronRight, Info } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import type { AppNotification } from "@/lib/notifications";

const ICONS = {
  warning: { icon: AlertCircle, className: "bg-amber-400/15 text-amber-300" },
  info: { icon: Info, className: "bg-accent/15 text-accent" },
  success: { icon: CheckCircle2, className: "bg-emerald-400/15 text-emerald-300" },
};

export function NotificationsSheet({ open, onClose, items }: { open: boolean; onClose: () => void; items: AppNotification[] }) {
  return (
    <Modal open={open} onClose={onClose} title="Mitteilungen" description="Hinweise aus deinen Daten">
      {items.length === 0 ? (
        <EmptyState icon={<BellOff className="size-5" />} title="Keine Mitteilungen" description="Alles im grünen Bereich." />
      ) : (
        <ul className="-mx-2 space-y-1">
          {items.map((n) => {
            const { icon: Icon, className } = ICONS[n.tone];
            return (
              <li key={n.id}>
                <Link href={n.href} onClick={onClose} className="flex min-h-14 items-center gap-3 rounded-xl px-2 py-2.5 active:bg-white/5">
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", className)}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-fg">{n.title}</span>
                    <span className="block truncate text-[13px] text-muted">{n.body}</span>
                  </span>
                  <ChevronRight className="size-4 text-subtle" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}

"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { NotificationsSheet } from "@/components/notifications/notifications-sheet";
import { IconButton } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { formatDate, greeting } from "@/lib/format";
import type { AppNotification } from "@/lib/notifications";
import type { ISODate } from "@/lib/types";

export function HomeHeader({ name, today, notifications }: { name: string; today: ISODate; notifications: AppNotification[] }) {
  const { hour } = useNow();
  const [open, setOpen] = useState(false);
  const count = notifications.length;

  return (
    <header className="pt-safe">
      <div className="flex min-h-13 items-center justify-between pt-2">
        <p className="text-[15px] font-medium text-muted">{formatDate(today, { weekday: "long", day: "numeric", month: "long" })}</p>
        <div className="-mr-1 flex items-center gap-1">
          <IconButton label={count ? `Mitteilungen, ${count} neu` : "Mitteilungen"} onClick={() => setOpen(true)} className="text-fg">
            <Bell className="size-[22px]" />
            {count > 0 && (
              <span className="absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] leading-4 font-bold text-white tabular-nums" aria-hidden>
                {count}
              </span>
            )}
          </IconButton>
          <Link href="/profile" aria-label="Profil öffnen" className="flex size-11 items-center justify-center rounded-full active:opacity-60">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-[15px] font-semibold text-white">
              {(name || "?").charAt(0).toUpperCase()}
            </span>
          </Link>
        </div>
      </div>
      <h1 className="mt-1 mb-5 text-[32px] leading-tight font-bold tracking-tight text-fg">
        {greeting(hour)}
        {name ? `, ${name}` : ""}
      </h1>
      <NotificationsSheet open={open} onClose={() => setOpen(false)} items={notifications} />
    </header>
  );
}

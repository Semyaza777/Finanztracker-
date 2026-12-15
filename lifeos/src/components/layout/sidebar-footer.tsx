"use client";

import Link from "next/link";
import { useLifeOS } from "@/store/lifeos-store";

export function SidebarFooter({ onNavigate }: { onNavigate?: () => void }) {
  const { data } = useLifeOS();
  const name = data?.settings.name || "Your profile";
  return (
    <Link
      href="/settings"
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-xl border border-white/10 p-3 transition-colors hover:bg-white/5"
    >
      <div className="flex size-9 items-center justify-center rounded-full bg-royal-600 text-sm font-semibold text-white">
        {name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-white">{name}</p>
        <p className="text-xs text-slate-400">Personal workspace</p>
      </div>
    </Link>
  );
}

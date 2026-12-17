"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { TABS, isTabActive } from "@/lib/navigation";

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Hauptnavigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-safe backdrop-blur-md">
      <ul className="mx-auto flex max-w-2xl">
        {TABS.map((tab) => {
          const active = isTabActive(pathname, tab);
          const Icon = tab.icon;
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-[52px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors active:opacity-60",
                  active ? "text-accent" : "text-subtle",
                )}
              >
                <Icon className="size-6" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

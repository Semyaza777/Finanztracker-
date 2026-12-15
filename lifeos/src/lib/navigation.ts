import { CalendarCheck, Home, Target, UserRound, Wallet, type LucideIcon } from "lucide-react";

export interface TabItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Extra route prefixes that belong to this tab (sub-pages). */
  also?: string[];
}

export const TABS: TabItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/finance", label: "Finanzen", icon: Wallet },
  { href: "/planner", label: "Planer", icon: CalendarCheck },
  { href: "/goals", label: "Ziele", icon: Target },
  { href: "/profile", label: "Profil", icon: UserRound, also: ["/habits", "/health", "/assistant", "/settings"] },
];

export function isTabActive(pathname: string, tab: TabItem) {
  if (tab.href === "/") return pathname === "/";
  return [tab.href, ...(tab.also ?? [])].some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

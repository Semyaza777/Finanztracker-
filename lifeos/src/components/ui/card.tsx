import type { HTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("min-w-0 rounded-2xl border border-line bg-card shadow-card", className)} {...props} />;
}

interface CardHeaderProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function CardHeader({ title, description, icon, action }: CardHeaderProps) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 px-4 pt-4 pb-2">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-accent">{icon}</div>}
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold text-fg">{title}</h2>
          {description && <p className="truncate text-xs text-muted">{description}</p>}
        </div>
      </div>
      {action && <div className="-mr-2 shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-4 pb-4", className)} {...props} />;
}

/** Text link with 44px touch target, used in card headers ("Alle →"). */
export function CardLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="flex min-h-11 items-center gap-0.5 rounded-lg px-2 text-[13px] font-medium text-accent active:opacity-60">
      {children}
      <ChevronRight className="size-4" aria-hidden />
    </Link>
  );
}

/** Section title above a group of cards (iOS grouped list style). */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 flex min-h-11 items-end justify-between px-1">
      <h2 className="pb-1 text-[13px] font-semibold tracking-wide text-muted uppercase">{children}</h2>
      {action}
    </div>
  );
}

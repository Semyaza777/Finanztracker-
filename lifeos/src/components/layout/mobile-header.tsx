import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  /** Shows a back link (for sub-pages such as Gewohnheiten under Profil). */
  back?: { href: string; label: string };
  actions?: ReactNode;
}

/** iOS-style large-title header. Respects the Dynamic Island via safe-area padding. */
export function MobileHeader({ title, subtitle, back, actions }: MobileHeaderProps) {
  return (
    <header className="pt-safe">
      <div className="flex min-h-11 items-center justify-between pt-2">
        {back ? (
          <Link href={back.href} className="-ml-2 flex min-h-11 items-center gap-0.5 rounded-lg pr-3 pl-1 text-[15px] text-accent active:opacity-60">
            <ChevronLeft className="size-6" aria-hidden />
            {back.label}
          </Link>
        ) : (
          <span />
        )}
        {actions && <div className="flex items-center gap-1">{actions}</div>}
      </div>
      <div className="mt-1 mb-5">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight text-fg">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[15px] text-muted">{subtitle}</p>}
      </div>
    </header>
  );
}

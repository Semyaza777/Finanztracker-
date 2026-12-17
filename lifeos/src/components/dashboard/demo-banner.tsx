import { FlaskConical } from "lucide-react";
import Link from "next/link";

/** Makes clear that the numbers shown are sample data. */
export function DemoBanner() {
  return (
    <Link href="/profile#daten" className="mb-4 flex min-h-11 items-center gap-2.5 rounded-xl border border-accent/25 bg-accent/10 px-3.5 py-2.5 text-[13px] text-muted active:opacity-70">
      <FlaskConical className="size-4 shrink-0 text-accent" aria-hidden />
      <span className="flex-1">
        <span className="font-semibold text-fg">Demo-Daten</span> – alle Werte sind Beispiele.
      </span>
      <span className="font-medium text-accent">Verwalten</span>
    </Link>
  );
}

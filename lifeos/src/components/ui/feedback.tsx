import { AlertTriangle, Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export function EmptyState({ icon, title, description, action, compact }: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", compact ? "py-5" : "py-10")}>
      <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-white/5 text-subtle">{icon ?? <Inbox className="size-5" />}</div>
      <p className="text-[15px] font-medium text-fg">{title}</p>
      {description && <p className="mt-1 max-w-xs text-[13px] text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="mx-auto mt-10 flex max-w-sm flex-col items-center rounded-2xl border border-line bg-card px-6 py-10 text-center">
      <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
        <AlertTriangle className="size-6" />
      </div>
      <h2 className="text-lg font-semibold text-fg">Etwas ist schiefgelaufen</h2>
      <p className="mt-1 text-sm text-muted">{message}</p>
      <Button className="mt-6 w-full" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-white/[0.06]", className)} />;
}

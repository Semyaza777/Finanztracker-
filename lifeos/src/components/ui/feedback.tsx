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
    <div className={cn("flex flex-col items-center justify-center text-center", compact ? "py-6" : "py-12")}>
      <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        {icon ?? <Inbox className="size-5" />}
      </div>
      <p className="text-sm font-medium text-navy-900">{title}</p>
      {description && <p className="mt-1 max-w-xs text-xs text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-red-100 bg-white px-6 py-12 text-center shadow-card">
      <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <AlertTriangle className="size-5" />
      </div>
      <h2 className="text-base font-semibold text-navy-900">Something went wrong</h2>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
      <Button className="mt-5" onClick={onRetry}>Try again</Button>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-slate-200/70", className)} />;
}

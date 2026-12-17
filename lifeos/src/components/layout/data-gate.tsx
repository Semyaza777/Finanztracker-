"use client";

import type { ReactNode } from "react";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useLifeOS } from "@/store/lifeos-store";

/** Shows a skeleton while data loads, an error with retry, then the page. */
export function DataGate({ children }: { children: ReactNode }) {
  const { status, error, retry } = useLifeOS();
  if (status === "error") return <div className="pt-safe">{<ErrorState message={error ?? "Deine Daten konnten nicht geladen werden."} onRetry={retry} />}</div>;
  if (status === "loading") return <PageSkeleton />;
  return <div className="animate-fade-up">{children}</div>;
}

function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Wird geladen" className="pt-safe">
      <div className="flex h-13 items-center justify-end gap-2 pt-2">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <Skeleton className="mt-2 h-4 w-40" />
      <Skeleton className="mt-2 h-8 w-56" />
      <Skeleton className="mt-6 h-36 rounded-2xl" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
      <Skeleton className="mt-4 h-48 rounded-2xl" />
    </div>
  );
}

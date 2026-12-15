"use client";

import type { ReactNode } from "react";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { useLifeOS } from "@/store/lifeos-store";

/** Shows a skeleton while data loads, an error with retry, then the page. */
export function DataGate({ children }: { children: ReactNode }) {
  const { status, error, retry } = useLifeOS();
  if (status === "error") return <ErrorState message={error ?? "Could not load your data."} onRetry={retry} />;
  if (status === "loading") return <PageSkeleton />;
  return <div className="animate-fade-up">{children}</div>;
}

function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="mt-2 h-4 w-40" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { DataGate } from "./data-gate";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <main className="mx-auto w-full max-w-2xl px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:px-6">
        <DataGate>{children}</DataGate>
      </main>
      <BottomNav />
    </div>
  );
}

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export function CheckButton({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600",
        checked ? "border-royal-600 bg-royal-600 text-white" : "border-slate-300 bg-white hover:border-royal-500",
      )}
    >
      {checked && <Check className="size-3.5 animate-scale-in" strokeWidth={3} />}
    </button>
  );
}

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** Round check control. The visible circle is 24px, the touch target 44px. */
export function CheckButton({ checked, onToggle, label, className }: { checked: boolean; onToggle: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cn("group -m-2.5 flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-accent", className)}
    >
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full border-2 transition-all duration-150 group-active:scale-90",
          checked ? "border-accent bg-accent text-white" : "border-line-strong",
        )}
      >
        {checked && <Check className="size-3.5 animate-scale-in" strokeWidth={3.5} />}
      </span>
    </button>
  );
}

import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, hint, id, className, ...props }, ref) => {
    const inputId = id ?? `checkbox-${label.toLowerCase().replace(/\s+/g, "-")}`;
    return (
      <div className="flex items-start gap-2">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          className={cn(
            "mt-0.5 h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500/40",
            className
          )}
          {...props}
        />
        <label htmlFor={inputId} className="text-sm text-zinc-700">
          {label}
          {hint && <span className="block text-xs text-zinc-500">{hint}</span>}
        </label>
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";

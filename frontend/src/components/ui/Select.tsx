import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Field } from "@/components/ui/Field";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, required, id, className, options, placeholder, ...props }, ref) => {
    const inputId = id ?? `select-${label.toLowerCase().replace(/\s+/g, "-")}`;
    return (
      <Field label={label} htmlFor={inputId} error={error} required={required} hint={hint}>
        <select
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={!!error}
          className={cn(
            "rounded-lg border bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm transition-colors",
            "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none",
            "disabled:bg-zinc-100 disabled:text-zinc-500",
            error ? "border-rose-400" : "border-zinc-300",
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>
    );
  }
);
Select.displayName = "Select";

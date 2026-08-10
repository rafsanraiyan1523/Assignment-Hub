import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Field } from "@/components/ui/Field";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, required, id, className, ...props }, ref) => {
    const inputId = id ?? `input-${label.toLowerCase().replace(/\s+/g, "-")}`;
    return (
      <Field label={label} htmlFor={inputId} error={error} required={required} hint={hint}>
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={!!error}
          className={cn(
            "rounded-md border px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400",
            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
            "disabled:bg-slate-100 disabled:text-slate-500",
            error ? "border-red-400" : "border-slate-300",
            className
          )}
          {...props}
        />
      </Field>
    );
  }
);
Input.displayName = "Input";

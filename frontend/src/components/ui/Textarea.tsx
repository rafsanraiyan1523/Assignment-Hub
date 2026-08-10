import { forwardRef } from "react";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Field } from "@/components/ui/Field";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, required, id, className, rows = 4, ...props }, ref) => {
    const inputId = id ?? `textarea-${label.toLowerCase().replace(/\s+/g, "-")}`;
    return (
      <Field label={label} htmlFor={inputId} error={error} required={required} hint={hint}>
        <textarea
          ref={ref}
          id={inputId}
          required={required}
          rows={rows}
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
Textarea.displayName = "Textarea";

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
            "rounded-lg border px-3 py-2 text-sm text-zinc-900 shadow-sm transition-colors placeholder:text-zinc-400",
            "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none",
            "disabled:bg-zinc-100 disabled:text-zinc-500",
            error ? "border-rose-400" : "border-zinc-300",
            className
          )}
          {...props}
        />
      </Field>
    );
  }
);
Textarea.displayName = "Textarea";

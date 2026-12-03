import { cn } from "@/lib/utils";
import * as React from "react";

export function Input(props: React.ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={cn(
        "h-11 w-full rounded-2xl border border-[var(--line)] bg-white px-3 text-sm outline-none placeholder:text-[var(--muted)]",
        props.className,
      )}
    />
  );
}

export function Textarea(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-32 w-full rounded-2xl border border-[var(--line)] bg-white px-3 py-3 text-sm outline-none placeholder:text-[var(--muted)]",
        props.className,
      )}
    />
  );
}

export function Label(props: React.ComponentProps<"label">) {
  return <label {...props} className={cn("mb-1.5 block text-sm font-medium", props.className)} />;
}

export function Select(props: React.ComponentProps<"select">) {
  return (
    <select
      {...props}
      className={cn("h-11 w-full rounded-2xl border border-[var(--line)] bg-white px-3 text-sm", props.className)}
    />
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-[var(--muted)]">{hint}</span> : null}
    </label>
  );
}

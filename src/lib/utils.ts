import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isDemoMode() {
  return process.env.DEMO_MODE !== "false";
}

export function allowIndex() {
  return process.env.NEXT_PUBLIC_ALLOW_INDEX === "true";
}

export function safeNext(value: FormDataEntryValue | string | null | undefined, fallback = "/account") {
  const next = String(value ?? "");
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\") || next.includes("://")) {
    return fallback;
  }
  return next;
}

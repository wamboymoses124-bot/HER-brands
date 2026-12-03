import { formatZar } from "@/lib/format";

export function Price({ cents }: { cents: number | null }) {
  if (cents == null || cents <= 0) {
    return (
      <span>
        <span className="sr-only">Demonstration price </span>
        R000
        <span className="ml-2 text-[0.65rem] uppercase tracking-[0.16em] text-[var(--rose)]">(demo)</span>
      </span>
    );
  }
  return (
    <span>
      <span className="sr-only">Demonstration price </span>
      {formatZar(cents)}
      <span className="ml-2 text-[0.65rem] uppercase tracking-[0.16em] text-[var(--rose)]">Demo</span>
    </span>
  );
}

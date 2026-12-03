import { FAQS } from "@/content/faqs";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQs" };

export default function FaqsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">FAQs</h1>
      <div className="mt-6 grid gap-3">
        {FAQS.map((item) => (
          <details key={item.q} className="panel p-4">
            <summary className="cursor-pointer font-serif text-2xl">{item.q}</summary>
            <p className="mt-2 text-sm text-[var(--muted)]">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

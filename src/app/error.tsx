"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-20">
      <h1 className="font-serif text-5xl">Something went wrong</h1>
      <p className="mt-3 text-sm">We could not finish that. Nothing was marked as paid.</p>
      <button className="mt-4 h-11 rounded-full bg-[var(--rose-deep)] px-5 text-sm text-white" type="button" onClick={reset}>Try again</button>
    </main>
  );
}

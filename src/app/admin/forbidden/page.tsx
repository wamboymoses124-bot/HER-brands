import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-5xl">This area is closed</h1>
      <p className="mt-3 text-sm">Your role does not include that tool.</p>
      <p className="mt-4"><Link className="underline" href="/">Back to the shop</Link></p>
    </main>
  );
}

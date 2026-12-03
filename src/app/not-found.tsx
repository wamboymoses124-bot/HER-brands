import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-20">
      <p className="eyebrow">HER BRANDS</p>
      <h1 className="font-serif text-5xl">That page is not here</h1>
      <p className="mt-3 text-sm">The house you asked for may be hidden, or the link may be old.</p>
      <p className="mt-4"><Link className="underline" href="/">Back home</Link></p>
    </main>
  );
}

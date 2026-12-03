import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Ambassador programme" };

export default function AmbassadorsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">With us</p>
      <h1 className="text-5xl">Ambassador programme</h1>
      <p className="mt-4 text-[var(--muted)]">Apply with your name, a short note and where people can find you. Staff approve the application. Only then do you receive a code, a tracking link, and a view of calculated commission.</p>
      <p className="mt-3 text-sm">Commission is calculated on the product total and stored as pending. It is not paid, because no payment provider is connected.</p>
      <p className="mt-6"><Link className="inline-flex h-11 items-center rounded-full bg-[var(--rose-deep)] px-5 text-sm text-white" href="/ambassador">Open the portal</Link></p>
    </div>
  );
}

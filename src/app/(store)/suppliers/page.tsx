import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Supplier registration" };

export default function SuppliersPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Make with us</p>
      <h1 className="text-5xl">Supplier registration</h1>
      <p className="mt-4 text-[var(--muted)]">Tell us the business, a contact, what you make and how you price it. You can upload a PDF or a photo after approval. Staff have to approve you before those tools open.</p>
      <p className="mt-3 text-sm">Do not upload card numbers. Documents stay off the public site.</p>
      <p className="mt-6"><Link className="inline-flex h-11 items-center rounded-full bg-[var(--rose-deep)] px-5 text-sm text-white" href="/supplier">Open the portal</Link></p>
    </div>
  );
}

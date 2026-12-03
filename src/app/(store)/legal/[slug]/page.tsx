import { LegalCopy } from "@/components/legal-copy";
import { legalBySlug } from "@/content/legal";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = legalBySlug(slug);
  return { title: doc?.title ?? "Legal" };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = legalBySlug(slug);
  if (!doc) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">HER BRANDS (PTY) LTD</p>
      <h1 className="text-5xl">{doc.title}</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">Placeholders in square brackets are still to be filled in.</p>
      <LegalCopy markdown={doc.markdown} />
      <p className="mt-10 text-sm">
        <Link className="underline" href="/legal/company">Company information</Link>
        {" · "}
        <Link className="underline" href="/legal/terms">Terms</Link>
        {" · "}
        <Link className="underline" href="/legal/privacy">Privacy</Link>
      </p>
    </article>
  );
}

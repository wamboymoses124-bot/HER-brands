import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatZar } from "@/lib/format";
import { applyAmbassadorAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Ambassador portal", robots: { index: false, follow: false } };

export default async function AmbassadorPortal({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/ambassador");
  const params = await searchParams;
  const profile = user.ambassador ?? await prisma.ambassador.findUnique({ where: { userId: user.id } });
  if (!profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <h1 className="text-5xl">Apply</h1>
        {params.error ? <p className="mt-3 text-sm text-[#7a2430]">Add your name and at least a short note.</p> : null}
        <form action={applyAmbassadorAction} className="mt-6 grid gap-3">
          <label className="text-sm">Name to show<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="displayName" required /></label>
          <label className="text-sm">Phone<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="phone" /></label>
          <label className="text-sm">Where people find you<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="socials" /></label>
          <label className="text-sm">Why you want to join<textarea className="mt-1 min-h-28 w-full rounded-2xl border border-[var(--line)] px-3 py-2" name="motivation" required /></label>
          <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white" type="submit">Submit application</button>
        </form>
      </div>
    );
  }
  if (profile.status !== "approved") {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <h1 className="text-5xl">Application {profile.status}</h1>
        <p className="mt-3 text-sm">The code and sales tools stay closed until staff approve you.</p>
      </div>
    );
  }
  const [entries, rule, notes] = await Promise.all([
    prisma.commissionEntry.findMany({ where: { ambassadorId: profile.id }, include: { order: true }, orderBy: { createdAt: "desc" } }),
    prisma.commissionRule.findUnique({ where: { id: "default" } }),
    prisma.announcement.findMany({ where: { published: true, audience: { in: ["ambassador", "all"] } }, orderBy: { createdAt: "desc" } }),
  ]);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "";
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Approved</p>
      <h1 className="text-5xl">{profile.displayName}</h1>
      <p className="mt-3">Code {profile.code}. Tracking link: <Link className="underline" href={`/r/${profile.code}`}>{origin}/r/{profile.code}</Link></p>
      <p className="mt-2 text-sm">Rate {(rule?.rateBps ?? 0) / 100}%. Every amount below is pending because payment is not connected. Nothing has been paid out.</p>
      <ul className="mt-6 grid gap-3">
        {entries.length === 0 ? <li>No attributed orders yet.</li> : entries.map((entry) => (
          <li key={entry.id} className="panel p-4 text-sm">
            <p>{entry.order.number} · {entry.status}</p>
            <p>Product total {formatZar(entry.baseCents)} · Commission {formatZar(entry.commissionCents)}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 text-3xl">Notes from the house</h2>
      <ul className="mt-3 grid gap-3">
        {notes.map((note) => <li key={note.id} className="panel p-4"><p className="font-medium">{note.title}</p><p className="text-sm">{note.body}</p></li>)}
      </ul>
    </div>
  );
}

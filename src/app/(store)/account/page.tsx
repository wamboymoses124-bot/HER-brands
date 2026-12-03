import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateProfileAction, logoutAction, requestDeletionAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const params = await searchParams;
  const requests = await prisma.dataRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">Hello, {user.firstName}</h1>
      {params.saved ? <p className="mt-3 text-sm">Saved on this server.</p> : null}
      {params.request === "deletion" ? <p className="mt-3 text-sm">Your deletion request is recorded. Orders may be kept where the law requires a record. Email to the information officer is not connected.</p> : null}
      <ul className="mt-6 flex flex-wrap gap-3 text-sm">
        <li><Link className="underline" href="/account/orders">Orders</Link></li>
        <li><Link className="underline" href="/account/wishlist">Wishlist</Link></li>
        <li><Link className="underline" href="/account/rewards">Rewards</Link></li>
        <li><Link className="underline" href="/account/addresses">Addresses</Link></li>
        <li><Link className="underline" href="/api/account/export">Download my information</Link></li>
      </ul>
      <form action={updateProfileAction} className="mt-8 grid gap-3 md:grid-cols-2">
        <label className="text-sm">First name<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="firstName" defaultValue={user.firstName} /></label>
        <label className="text-sm">Last name<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="lastName" defaultValue={user.lastName} /></label>
        <label className="text-sm">Phone<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="phone" defaultValue={user.phone} /></label>
        <label className="text-sm">Birth month<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="birthMonth" type="number" min={1} max={12} defaultValue={user.birthMonth ?? ""} /></label>
        <label className="text-sm">Birth day<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="birthDay" type="number" min={1} max={31} defaultValue={user.birthDay ?? ""} /></label>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="marketingOptIn" defaultChecked={user.marketingOptIn} /> Marketing email. Off unless ticked.</label>
        <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white md:w-fit" type="submit">Save details</button>
      </form>
      <div className="mt-8 flex gap-4">
        <form action={logoutAction}><button className="text-sm underline" type="submit">Sign out</button></form>
        <form action={requestDeletionAction}><button className="text-sm underline" type="submit">Request deletion</button></form>
      </div>
      {requests.length ? <p className="mt-4 text-xs text-[var(--muted)]">{requests.length} privacy request(s) recorded.</p> : null}
    </div>
  );
}

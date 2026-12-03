import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PROVINCES } from "@/lib/provinces";
import { addAddressAction } from "@/server/actions";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Addresses", robots: { index: false, follow: false } };

export default async function AddressesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const params = await searchParams;
  const addresses = await prisma.address.findMany({ where: { userId: user.id } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">Addresses</h1>
      {params.error === "address" ? <p className="mt-3 text-sm text-[#7a2430]">Check the address. Use a 4-digit postal code and a 10-digit phone number.</p> : null}
      <ul className="mt-6 grid gap-3">
        {addresses.map((address) => (
          <li key={address.id} className="panel p-4 text-sm">{address.recipient}, {address.line1}, {address.suburb}, {address.city}, {address.province}, {address.postalCode}</li>
        ))}
      </ul>
      <form action={addAddressAction} className="mt-6 grid gap-3 md:grid-cols-2">
        <label className="text-sm md:col-span-2">Recipient<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="recipient" required /></label>
        <label className="text-sm">Phone<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="phone" required /></label>
        <label className="text-sm">Street<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="line1" required /></label>
        <label className="text-sm">Line 2<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="line2" /></label>
        <label className="text-sm">Suburb<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="suburb" required /></label>
        <label className="text-sm">City<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="city" required /></label>
        <label className="text-sm">Province<select className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] bg-white px-3" name="province" defaultValue="Gauteng">{PROVINCES.map((province) => <option key={province}>{province}</option>)}</select></label>
        <label className="text-sm">Postal code<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="postalCode" required /></label>
        <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white md:w-fit" type="submit">Save address</button>
      </form>
    </div>
  );
}

import { getCurrentUser } from "@/lib/auth";
import { PROVINCES } from "@/lib/provinces";
import { prisma } from "@/lib/db";
import { applySupplierAction, updateSupplierNotesAction, uploadSupplierDocumentAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Supplier portal", robots: { index: false, follow: false } };

export default async function SupplierPortal({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/supplier");
  const params = await searchParams;
  const profile = user.supplier ?? await prisma.supplier.findUnique({ where: { userId: user.id }, include: { documents: true } });
  if (!profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <h1 className="text-5xl">Register as a supplier</h1>
        {params.error ? <p className="mt-3 text-sm text-[#7a2430]">Add the business name, contact, a valid email and a 10-digit phone number.</p> : null}
        <form action={applySupplierAction} className="mt-6 grid gap-3">
          <label className="text-sm">Business name<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="businessName" required /></label>
          <label className="text-sm">Registration number<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="registrationNo" /></label>
          <label className="text-sm">VAT number<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="vatNumber" /></label>
          <label className="text-sm">Contact name<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="contactName" required /></label>
          <label className="text-sm">Email<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" type="email" name="email" required /></label>
          <label className="text-sm">Phone<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="phone" required /></label>
          <label className="text-sm">Street<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="line1" /></label>
          <label className="text-sm">Suburb<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="suburb" /></label>
          <label className="text-sm">City<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="city" /></label>
          <label className="text-sm">Province<select className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] bg-white px-3" name="province" defaultValue="Gauteng">{PROVINCES.map((province) => <option key={province}>{province}</option>)}</select></label>
          <label className="text-sm">Postal code<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="postalCode" /></label>
          <label className="text-sm">Catalogue<textarea className="mt-1 min-h-24 w-full rounded-2xl border border-[var(--line)] px-3 py-2" name="catalogueNotes" /></label>
          <label className="text-sm">Pricing<textarea className="mt-1 min-h-24 w-full rounded-2xl border border-[var(--line)] px-3 py-2" name="pricingNotes" /></label>
          <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white" type="submit">Submit for approval</button>
        </form>
      </div>
    );
  }
  if (profile.status !== "approved") {
    return <div className="mx-auto max-w-xl px-4 py-10"><h1 className="text-5xl">Application {profile.status}</h1><p className="mt-3 text-sm">Catalogue tools open after approval.</p></div>;
  }
  const documents = await prisma.supplierDocument.findMany({ where: { supplierId: profile.id } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">{profile.businessName}</h1>
      {params.saved ? <p className="mt-3 text-sm">Notes saved.</p> : null}
      {params.uploaded ? <p className="mt-3 text-sm">Document stored privately.</p> : null}
      {params.error === "file" ? <p className="mt-3 text-sm text-[#7a2430]">Use a PDF, PNG or JPEG under 5 MB.</p> : null}
      <form action={updateSupplierNotesAction} className="mt-6 grid gap-3">
        <label className="text-sm">Catalogue<textarea className="mt-1 min-h-24 w-full rounded-2xl border border-[var(--line)] px-3 py-2" name="catalogueNotes" defaultValue={profile.catalogueNotes} /></label>
        <label className="text-sm">Pricing<textarea className="mt-1 min-h-24 w-full rounded-2xl border border-[var(--line)] px-3 py-2" name="pricingNotes" defaultValue={profile.pricingNotes} /></label>
        <button className="h-11 w-fit rounded-full bg-[var(--rose-deep)] px-5 text-white" type="submit">Save notes</button>
      </form>
      <form action={uploadSupplierDocumentAction} className="mt-6 grid gap-3">
        <label className="text-sm">Document kind<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="kind" defaultValue="company" /></label>
        <label className="text-sm">File<input className="mt-1 block w-full text-sm" type="file" name="file" accept="application/pdf,image/png,image/jpeg" required /></label>
        <button className="h-11 w-fit rounded-full border border-[var(--line)] px-5" type="submit">Upload</button>
      </form>
      <ul className="mt-4 text-sm">
        {documents.map((doc) => <li key={doc.id}><Link className="underline" href={`/api/supplier-documents/${doc.id}`}>{doc.filename}</Link></li>)}
      </ul>
    </div>
  );
}

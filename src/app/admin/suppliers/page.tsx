import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { reviewSupplierAction } from "@/server/actions";
import Link from "next/link";

export default async function AdminSuppliers() {
  const user = await requirePermission("suppliers.review");
  const rows = await prisma.supplier.findMany({ include: { user: true, documents: true }, orderBy: { createdAt: "desc" } });
  return (
    <AdminShell user={user} title="Suppliers">
      <ul className="mt-4 grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl bg-white p-3 text-sm">
            <p>{row.businessName} · {row.status} · {row.email} · {row.phone}</p>
            <p>Catalogue: {row.catalogueNotes}</p>
            <p>Pricing: {row.pricingNotes}</p>
            <ul>{row.documents.map((doc) => <li key={doc.id}><Link className="underline" href={`/api/supplier-documents/${doc.id}`}>{doc.filename}</Link></li>)}</ul>
            <form action={reviewSupplierAction} className="mt-2 flex gap-2">
              <input type="hidden" name="id" value={row.id} />
              <button name="status" value="approved" className="underline" type="submit">Approve</button>
              <button name="status" value="declined" className="underline" type="submit">Decline</button>
            </form>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

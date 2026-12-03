import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";

export default async function AdminCustomers() {
  const user = await requirePermission("customers.read");
  const customers = await prisma.user.findMany({ where: { role: "customer" }, orderBy: { createdAt: "desc" } });
  return (
    <AdminShell user={user} title="Customers">
      <p className="text-sm">Passwords are not shown. Marketing opt-in is stored only when the person ticked it.</p>
      <ul className="mt-4 grid gap-2 text-sm">
        {customers.map((customer) => (
          <li key={customer.id} className="rounded-2xl bg-white p-3">{customer.firstName} {customer.lastName} · {customer.email} · marketing {customer.marketingOptIn ? "on" : "off"} · {formatDate(customer.createdAt)}</li>
        ))}
      </ul>
    </AdminShell>
  );
}

import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatZar } from "@/lib/format";
import Link from "next/link";

export default async function AdminOrders() {
  const user = await requirePermission("orders.read");
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <AdminShell user={user} title="Orders">
      <p className="text-sm">Every order here is unpaid unless a future payment provider says otherwise. This screen cannot mark one paid.</p>
      <ul className="mt-4 grid gap-2">
        {orders.length === 0 ? <li>No demonstration orders yet.</li> : orders.map((order) => (
          <li key={order.id} className="rounded-2xl bg-white p-3 text-sm">
            <Link className="font-medium underline" href={`/admin/orders/${order.id}`}>{order.number}</Link>
            <span> · {formatDate(order.createdAt)} · {order.status} · {order.paymentStatus} · {formatZar(order.totalCents)}</span>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

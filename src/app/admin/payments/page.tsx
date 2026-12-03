import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { commerceHealth } from "@/lib/commerce/shopify";
import { prisma } from "@/lib/db";
import { formatZar } from "@/lib/format";
import Link from "next/link";

export default async function AdminPayments() {
  const user = await requirePermission("payments.read");
  const refunds = await prisma.refundRecord.findMany({ include: { order: true }, orderBy: { createdAt: "desc" } });
  const health = commerceHealth();
  return (
    <AdminShell user={user} title="Payments and refunds">
      <p className="rounded-2xl bg-white p-4 text-sm">{health.message} Card numbers are not stored. Yoco, PayFast and Ozow are not connected. A refund record does not send money.</p>
      <ul className="mt-4 grid gap-2 text-sm">
        {refunds.length === 0 ? <li>No refund intentions recorded.</li> : refunds.map((refund) => (
          <li key={refund.id} className="rounded-2xl bg-white p-3"><Link className="underline" href={`/admin/orders/${refund.orderId}`}>{refund.order.number}</Link> · {formatZar(refund.amountCents)} · {refund.status}</li>
        ))}
      </ul>
    </AdminShell>
  );
}

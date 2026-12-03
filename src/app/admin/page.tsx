import { AdminShell } from "@/components/admin/shell";
import { commerceHealth } from "@/lib/commerce/shopify";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatZar } from "@/lib/format";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminHome() {
  const user = await requireUser();
  const [orders, customers, pendingAmbassadors, pendingSuppliers] = await Promise.all([
    prisma.order.findMany(),
    prisma.user.count({ where: { role: "customer" } }),
    prisma.ambassador.count({ where: { status: "pending" } }),
    prisma.supplier.count({ where: { status: "pending" } }),
  ]);
  const unpaid = orders.filter((order) => order.paymentStatus === "not_connected" && order.status !== "cancelled");
  const health = commerceHealth();
  const total = unpaid.reduce((sum, order) => sum + order.totalCents, 0);
  return (
    <AdminShell user={user} title="Overview">
      <p className="text-sm">{health.message}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-3xl bg-white p-4"><p className="text-xs uppercase tracking-wider">Unpaid demo orders</p><p className="text-4xl font-medium tabular-nums">{unpaid.length}</p></article>
        <article className="rounded-3xl bg-white p-4"><p className="text-xs uppercase tracking-wider">Unpaid total</p><p className="text-4xl font-medium tabular-nums">{formatZar(total)}</p><p className="text-xs">Not revenue. Not paid.</p></article>
        <article className="rounded-3xl bg-white p-4"><p className="text-xs uppercase tracking-wider">Customers</p><p className="text-4xl font-medium tabular-nums">{customers}</p></article>
        <article className="rounded-3xl bg-white p-4"><p className="text-xs uppercase tracking-wider">Waiting</p><p className="text-4xl font-medium tabular-nums">{pendingAmbassadors + pendingSuppliers}</p><p className="text-xs">Ambassador and supplier applications</p></article>
      </div>
    </AdminShell>
  );
}

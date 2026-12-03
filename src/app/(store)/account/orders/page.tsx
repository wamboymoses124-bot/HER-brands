import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatZar } from "@/lib/format";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">Orders</h1>
      {orders.length === 0 ? <p className="mt-4">No orders yet. A saved order stays unpaid until a payment provider is connected.</p> : (
        <ul className="mt-6 grid gap-3">
          {orders.map((order) => (
            <li key={order.id} className="panel flex items-center justify-between p-4 text-sm">
              <div>
                <Link className="font-serif text-2xl" href={`/orders/${order.id}`}>{order.number}</Link>
                <p>{formatDate(order.createdAt)} · {order.status === "cancelled" ? "Cancelled" : "Awaiting payment"} · not paid</p>
              </div>
              <p>{formatZar(order.totalCents)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

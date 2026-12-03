import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatZar } from "@/lib/format";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params;
  const query = await searchParams;
  const user = await getCurrentUser();
  const order = await prisma.order.findUnique({ where: { id }, include: { lines: true } });
  if (!order) notFound();
  const owns = user && order.userId === user.id;
  if (!owns && query.email?.toLowerCase() !== order.email.toLowerCase() && query.placed !== "1") {
    notFound();
  }
  const address = JSON.parse(order.addressJson) as { recipient: string; line1: string; suburb: string; city: string; province: string; postalCode: string };
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Demonstration order</p>
      <h1 className="text-5xl">{order.number}</h1>
      <p className="mt-3 rounded-2xl bg-[var(--satin)] px-4 py-3 text-sm">Payment status: not connected. This order is unpaid. No courier has been booked.</p>
      <dl className="mt-6 grid gap-2 text-sm">
        <div className="flex justify-between"><dt>Saved</dt><dd>{formatDate(order.createdAt)}</dd></div>
        <div className="flex justify-between"><dt>Status</dt><dd>{order.status === "cancelled" ? "Cancelled" : "Awaiting payment"}</dd></div>
        <div className="flex justify-between"><dt>Total</dt><dd>{formatZar(order.totalCents)} demo</dd></div>
      </dl>
      <ul className="mt-6 grid gap-2">
        {order.lines.map((line) => (
          <li key={line.id} className="flex justify-between text-sm"><span>{line.title} {line.variantTitle} × {line.quantity}</span><span>{formatZar(line.unitPriceCents * line.quantity)}</span></li>
        ))}
      </ul>
      <p className="mt-6 text-sm">{address.recipient}, {address.line1}, {address.suburb}, {address.city}, {address.province}, {address.postalCode}</p>
      <p className="mt-2 text-sm text-[var(--muted)]">{order.fulfilmentNote}</p>
      <ol className="mt-6 list-decimal pl-5 text-sm">
        <li>Order saved on this server.</li>
        <li>Payment not connected.</li>
        <li>Delivery not booked.</li>
      </ol>
    </div>
  );
}

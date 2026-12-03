import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatZar } from "@/lib/format";
import { can } from "@/lib/rbac";
import { cancelOrderAction, recordRefundAction, saveOrderNoteAction } from "@/server/actions";
import { notFound } from "next/navigation";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("orders.read");
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { lines: true, refunds: true } });
  if (!order) notFound();
  return (
    <AdminShell user={user} title={order.number}>
      <p className="rounded-2xl bg-[#f7d5dc] px-4 py-3 text-sm">Payment status stays {order.paymentStatus}. Recording a refund does not move money.</p>
      <ul className="mt-4 text-sm">{order.lines.map((line) => <li key={line.id}>{line.title} × {line.quantity} · {formatZar(line.unitPriceCents * line.quantity)}</li>)}</ul>
      <p className="mt-3 text-sm">Total {formatZar(order.totalCents)} · {order.email}</p>
      {can(user, "orders.update") && order.status !== "cancelled" ? (
        <form action={cancelOrderAction} className="mt-4"><input type="hidden" name="id" value={order.id} /><button className="text-sm underline" type="submit">Cancel unpaid order and restore demonstration stock</button></form>
      ) : null}
      {can(user, "orders.update") ? (
        <form action={saveOrderNoteAction} className="mt-4 grid gap-2">
          <input type="hidden" name="id" value={order.id} />
          <label className="text-sm">Internal note<textarea className="mt-1 w-full rounded-2xl border px-3 py-2" name="fulfilmentNote" defaultValue={order.fulfilmentNote} /></label>
          <button className="h-10 w-fit rounded-full bg-[var(--ink)] px-4 text-sm text-white" type="submit">Save note</button>
        </form>
      ) : null}
      {can(user, "payments.refund") ? (
        <form action={recordRefundAction} className="mt-4 grid gap-2">
          <input type="hidden" name="id" value={order.id} />
          <label className="text-sm">Record a refund intention, in cents<input className="mt-1 h-11 w-full rounded-2xl border px-3" name="amountCents" type="number" /></label>
          <label className="text-sm">Reason<input className="mt-1 h-11 w-full rounded-2xl border px-3" name="reason" /></label>
          <button className="h-10 w-fit rounded-full border px-4 text-sm" type="submit">Record, do not pay</button>
        </form>
      ) : null}
      <ul className="mt-4 text-sm">{order.refunds.map((refund) => <li key={refund.id}>{formatZar(refund.amountCents)} · {refund.status} · {refund.reason}</li>)}</ul>
    </AdminShell>
  );
}

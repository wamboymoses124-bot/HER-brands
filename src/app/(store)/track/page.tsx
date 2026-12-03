import { prisma } from "@/lib/db";
import { formatZar } from "@/lib/format";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Track an order" };

export default async function TrackPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const number = params.number?.trim().toUpperCase();
  const email = params.email?.trim().toLowerCase();
  const order = number && email ? await prisma.order.findFirst({ where: { number, email } }) : null;
  const looked = Boolean(number || email);
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-5xl">Track an order</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">Use the order number and the email from checkout. Live courier tracking is not connected.</p>
      <form className="mt-6 grid gap-3" action="/track">
        <label className="text-sm">Order number<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="number" defaultValue={number} required /></label>
        <label className="text-sm">Email<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" type="email" name="email" defaultValue={email} required /></label>
        <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white" type="submit">Look up</button>
      </form>
      {looked && !order ? <p className="mt-4 text-sm" role="status">We could not find an order with those details.</p> : null}
      {order ? (
        <div className="panel mt-6 p-4 text-sm">
          <p className="font-serif text-2xl">{order.number}</p>
          <p>Status: {order.status === "cancelled" ? "Cancelled" : "Awaiting payment"}</p>
          <p>Payment: not connected</p>
          <p>Total: {formatZar(order.totalCents)} demo</p>
          <Link className="mt-2 inline-block underline" href={`/orders/${order.id}?email=${encodeURIComponent(order.email)}`}>Open the order</Link>
        </div>
      ) : null}
    </div>
  );
}

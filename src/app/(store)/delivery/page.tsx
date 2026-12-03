import { getShopConfig } from "@/lib/storefront";
import { formatZar } from "@/lib/format";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Delivery and returns" };

export default async function DeliveryPage() {
  const config = await getShopConfig();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">Delivery and returns</h1>
      <p className="mt-4">Delivery is planned nationwide in South Africa. The demonstration fee is {formatZar(config.deliveryFeeCents)}, and it is waived on demonstration goods from {formatZar(config.freeDeliveryOverCents)}.</p>
      <p className="mt-3 text-sm text-[var(--muted)]">{config.deliveryNote}</p>
      <p className="mt-3 text-sm">Courier name on file: {config.courierName || "None connected."}</p>
      <p className="mt-6 text-sm">Returns for unpaid demonstration orders do not move money. The formal wording is in the <Link className="underline" href="/legal/shipping">delivery policy</Link> and the <Link className="underline" href="/legal/returns">returns policy</Link>.</p>
    </div>
  );
}

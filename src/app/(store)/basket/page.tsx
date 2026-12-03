import { Price } from "@/components/commerce";
import { readCart } from "@/lib/cart";
import { priceCart } from "@/lib/price-cart";
import { formatZar } from "@/lib/format";
import { removeLineAction, updateQuantityAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Basket", robots: { index: false, follow: false } };

export default async function BasketPage() {
  const cart = await readCart();
  const priced = cart ? await priceCart(cart) : null;
  const products = priced?.lines.filter((line) => line.kind === "product") ?? [];
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">Basket</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">One basket for every house. Prices are demonstration prices.</p>
      {products.length === 0 ? (
        <p className="mt-8">Your basket is empty. <Link className="underline" href="/brands/glossed-by-her">Look at Glossed by Her</Link>.</p>
      ) : (
        <div className="mt-6 grid gap-4">
          {products.map((line) => (
            <div key={line.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-serif text-2xl">{line.title}</p>
                <p className="text-sm text-[var(--muted)]">{line.variantTitle} {line.boxGroup ? "· In a box" : ""}</p>
                {line.problem ? <p className="text-sm text-[#7a2430]">{line.problem}</p> : null}
              </div>
              <div className="flex items-center gap-3">
                <form action={updateQuantityAction} className="flex items-center gap-2">
                  <input type="hidden" name="lineId" value={line.id} />
                  <input className="h-10 w-16 rounded-xl border border-[var(--line)] text-center" name="quantity" type="number" min={0} max={10} defaultValue={line.quantity} aria-label={`Quantity for ${line.title}`} />
                  <button className="text-sm underline" type="submit">Update</button>
                </form>
                <p><Price cents={line.lineTotalCents} /></p>
                <form action={removeLineAction}>
                  <input type="hidden" name="lineId" value={line.id} />
                  <button className="text-sm underline" type="submit">Remove</button>
                </form>
              </div>
            </div>
          ))}
          {priced ? (
          <dl className="grid gap-1 text-sm">
            <div className="flex justify-between"><dt>Products</dt><dd>{formatZar(priced.productSubtotal)}</dd></div>
            <div className="flex justify-between"><dt>Packaging</dt><dd>{formatZar(priced.packagingCents)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{formatZar(priced.deliveryCents)}</dd></div>
            {priced.discountCents ? <div className="flex justify-between"><dt>Discount</dt><dd>-{formatZar(priced.discountCents)}</dd></div> : null}
            <div className="flex justify-between text-lg"><dt>Total</dt><dd>{formatZar(priced.totalCents)} <span className="text-xs uppercase text-[var(--rose)]">Demo</span></dd></div>
          </dl>
          ) : null}
          <Link href="/checkout" className="inline-flex h-12 items-center justify-center rounded-full bg-[var(--rose-deep)] text-white">Continue to checkout</Link>
        </div>
      )}
    </div>
  );
}

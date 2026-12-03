"use client";

import { Price } from "@/components/price";
import { Button } from "@/components/ui/button";
import { quoteBox, type PackagingRule } from "@/lib/giftbox";
import type { StoreProduct } from "@/lib/storefront";
import { addGiftBoxAction } from "@/server/actions";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export function GiftBuilder({
  scope,
  products,
  rules,
  deliveryFeeCents,
  freeDeliveryOverCents,
  lockedBrands,
}: {
  scope: "single" | "signature";
  products: StoreProduct[];
  rules: PackagingRule[];
  deliveryFeeCents: number;
  freeDeliveryOverCents: number;
  lockedBrands: string[];
}) {
  const router = useRouter();
  const brands = [...new Map(products.map((product) => [product.brandSlug, product.brandName])).entries()];
  const [brandSlug, setBrandSlug] = useState(brands[0]?.[0] ?? "");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [packagingId, setPackagingId] = useState<string>("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const visible = scope === "single" ? products.filter((product) => product.brandSlug === brandSlug) : products;
  const items = useMemo(() => {
    const chosen: { unitPriceCents: number; quantity: number; variantId: string }[] = [];
    for (const product of visible) {
      for (const variant of product.variants) {
        const quantity = qty[variant.id] ?? 0;
        if (quantity > 0) chosen.push({ unitPriceCents: variant.priceCents, quantity, variantId: variant.id });
      }
    }
    return chosen;
  }, [qty, visible]);
  const quote = quoteBox({
    items,
    rules,
    scope,
    packagingId: packagingId || null,
    deliveryFeeCents,
    freeDeliveryOverCents,
  });

  async function addBox() {
    setPending(true);
    setError("");
    const result = await addGiftBoxAction({
      scope,
      brandSlug: scope === "single" ? brandSlug : undefined,
      packagingId: quote.selected?.id ?? packagingId,
      items: items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
    });
    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }
    router.push("/basket");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
      <div className="grid gap-6">
        {scope === "single" && brands.length > 1 ? (
          <label className="text-sm">
            House
            <select className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] bg-white px-3" value={brandSlug} onChange={(event) => { setBrandSlug(event.target.value); setQty({}); }}>
              {brands.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
            </select>
          </label>
        ) : null}
        {visible.length === 0 ? <p>No open house has demonstration items yet.</p> : null}
        {visible.map((product) => (
          <fieldset key={product.id} className="panel p-4">
            <legend className="px-1 font-serif text-2xl">{product.title}</legend>
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--rose)]">{product.brandName}</p>
            <div className="mt-3 grid gap-3">
              {product.variants.filter((variant) => variant.purchasable).map((variant) => (
                <label key={variant.id} className="flex items-center justify-between gap-3 text-sm">
                  <span>{variant.title} · <Price cents={variant.priceCents} /></span>
                  <input
                    aria-label={`Quantity for ${product.title} ${variant.title}`}
                    className="h-10 w-16 rounded-xl border border-[var(--line)] text-center"
                    type="number"
                    min={0}
                    max={Math.min(10, variant.stock)}
                    value={qty[variant.id] ?? 0}
                    onChange={(event) => setQty({ ...qty, [variant.id]: Number(event.target.value) })}
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        {lockedBrands.length ? (
          <p className="text-sm text-[var(--muted)]">Still coming soon, so they cannot go in a box yet: {lockedBrands.join(", ")}.</p>
        ) : null}
      </div>
      <aside className="panel h-fit p-5 lg:sticky lg:top-28">
        <p className="eyebrow">The box</p>
        <h2 className="text-3xl">{quote.itemCount} {quote.itemCount === 1 ? "item" : "items"}</h2>
        <dl className="mt-4 grid gap-2 text-sm">
          <div className="flex justify-between"><dt>Products</dt><dd><Price cents={quote.productTotalCents} /></dd></div>
          <div className="flex justify-between"><dt>Packaging</dt><dd>{quote.selected ? <Price cents={quote.packagingCents} /> : "Choose items"}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd><Price cents={quote.deliveryCents} /></dd></div>
          <div className="flex justify-between border-t border-[var(--line)] pt-2 font-medium"><dt>Total</dt><dd><Price cents={quote.totalCents} /></dd></div>
        </dl>
        <fieldset className="mt-4 grid gap-2">
          <legend className="text-sm font-medium">Box size</legend>
          {rules.filter((rule) => rule.active && (rule.scope === scope || rule.scope === "both")).map((rule) => (
            <label key={rule.id} className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--line)] px-3 py-2 text-sm">
              <span>
                <input
                  type="radio"
                  name="packaging"
                  className="mr-2"
                  checked={(packagingId || quote.recommended?.id) === rule.id}
                  onChange={() => setPackagingId(rule.id)}
                />
                {rule.name}
                {quote.recommended?.id === rule.id ? <span className="ml-2 text-[var(--rose)]">Recommended</span> : null}
              </span>
              <Price cents={rule.priceCents} />
            </label>
          ))}
        </fieldset>
        {!quote.fits ? <p className="mt-3 text-sm text-[#7a2430]">That size is too small for this many items.</p> : null}
        {error ? <p className="mt-3 text-sm text-[#7a2430]" role="alert">{error}</p> : null}
        <Button className="mt-4 w-full" type="button" disabled={pending || quote.itemCount < 1 || !quote.fits} onClick={addBox}>
          {pending ? "Adding" : "Add box to basket"}
        </Button>
        <p className="mt-3 text-xs text-[var(--muted)]">The server calculates this again. Delivery is a demonstration fee, not a booked courier.</p>
      </aside>
    </div>
  );
}

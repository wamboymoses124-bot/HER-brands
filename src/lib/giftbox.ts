export type PackagingRule = {
  id: string;
  name: string;
  scope: string;
  minItems: number;
  maxItems: number;
  priceCents: number;
  active: boolean;
};

export type QuoteItem = { unitPriceCents: number; quantity: number };

export function eligibleRules(rules: PackagingRule[], scope: "single" | "signature") {
  return rules.filter((rule) => rule.active && (rule.scope === "both" || rule.scope === scope));
}

export function recommendPackaging(rules: PackagingRule[], itemCount: number, scope: "single" | "signature") {
  const pool = eligibleRules(rules, scope).sort((a, b) => a.maxItems - b.maxItems || a.priceCents - b.priceCents);
  if (itemCount < 1 || pool.length === 0) return null;
  return pool.find((rule) => itemCount >= rule.minItems && itemCount <= rule.maxItems) ?? pool[pool.length - 1] ?? null;
}

export function quoteBox(input: {
  items: QuoteItem[];
  rules: PackagingRule[];
  scope: "single" | "signature";
  packagingId?: string | null;
  deliveryFeeCents: number;
  freeDeliveryOverCents: number;
  discountCents?: number;
}) {
  const itemCount = input.items.reduce((sum, item) => sum + item.quantity, 0);
  const productTotalCents = input.items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
  const recommended = recommendPackaging(input.rules, itemCount, input.scope);
  const selected =
    (input.packagingId && eligibleRules(input.rules, input.scope).find((rule) => rule.id === input.packagingId)) ||
    recommended;
  const packagingCents = itemCount > 0 && selected ? selected.priceCents : 0;
  const discountCents = Math.min(Math.max(input.discountCents ?? 0, 0), productTotalCents);
  const goodsCents = productTotalCents - discountCents + packagingCents;
  const deliveryCents =
    itemCount === 0 || goodsCents >= input.freeDeliveryOverCents || goodsCents === 0 ? 0 : input.deliveryFeeCents;
  const fits = !selected || itemCount === 0 || itemCount <= selected.maxItems;
  return {
    itemCount,
    productTotalCents,
    packagingCents,
    deliveryCents,
    discountCents,
    totalCents: goodsCents + deliveryCents,
    recommended,
    selected,
    fits,
  };
}

import type { Cart, CartLine } from "@prisma/client";
import { prisma } from "@/lib/db";
import { discountAmount } from "@/lib/pricing";
import { getShopConfig, resolveVariant } from "@/lib/storefront";
import { quoteBox, type PackagingRule } from "@/lib/giftbox";

export type PricedLine = CartLine & { lineTotalCents: number; problem?: string };

export async function priceCart(cart: Cart & { lines: CartLine[] }) {
  const config = await getShopConfig();
  const rules = (await prisma.packagingOption.findMany({ where: { active: true } })) as PackagingRule[];
  const lines: PricedLine[] = [];
  let productSubtotal = 0;
  let packagingCents = 0;
  const problems: string[] = [];

  for (const line of cart.lines.filter((item) => item.kind === "product")) {
    const resolved = await resolveVariant(line.variantId);
    if (!resolved || !resolved.purchasable) {
      problems.push(`${line.title} is not available to order.`);
      lines.push({ ...line, unitPriceCents: resolved?.variant.priceCents ?? line.unitPriceCents, lineTotalCents: 0, problem: "Unavailable" });
      continue;
    }
    if (line.quantity > resolved.stock) {
      problems.push(`${line.title} only has ${resolved.stock} demonstration units left.`);
    }
    const unit = resolved.variant.priceCents;
    const lineTotal = unit * line.quantity;
    productSubtotal += lineTotal;
    lines.push({ ...line, unitPriceCents: unit, title: resolved.product.title, variantTitle: resolved.variant.title, brandSlug: resolved.brand.slug, lineTotalCents: lineTotal });
  }

  const groups = new Map<string, PricedLine[]>();
  for (const line of lines.filter((line) => line.boxGroup && !line.problem)) {
    groups.set(line.boxGroup, [...(groups.get(line.boxGroup) ?? []), line]);
  }
  for (const [group, groupLines] of groups) {
    const packagingLine = cart.lines.find((line) => line.kind === "packaging" && line.boxGroup === group);
    const scope = packagingLine?.boxType === "signature" ? "signature" : "single";
    const quote = quoteBox({
      items: groupLines.map((line) => ({ unitPriceCents: line.unitPriceCents, quantity: line.quantity })),
      rules,
      scope,
      packagingId: packagingLine?.variantId,
      deliveryFeeCents: 0,
      freeDeliveryOverCents: Number.MAX_SAFE_INTEGER,
    });
    if (!quote.fits || !quote.selected) {
      problems.push("A gift box is too full for the selected packaging.");
    }
    packagingCents += quote.packagingCents;
    if (packagingLine && quote.selected) {
      lines.push({ ...packagingLine, unitPriceCents: quote.packagingCents, quantity: 1, lineTotalCents: quote.packagingCents, title: quote.selected.name });
    }
  }

  let discountCents = 0;
  let discountLabel = "";
  if (cart.discountCode) {
    const code = await prisma.discountCode.findUnique({ where: { code: cart.discountCode.toUpperCase() } });
    const valid =
      code &&
      code.active &&
      (!code.expiresAt || code.expiresAt > new Date()) &&
      (code.usageLimit == null || code.usedCount < code.usageLimit);
    if (!valid || !code) {
      problems.push("The discount code is not valid.");
    } else if (productSubtotal < code.minSubtotalCents) {
      problems.push("The basket is below the minimum for that discount.");
    } else {
      discountCents = discountAmount({
        type: code.type === "fixed" ? "fixed" : "percent",
        value: code.value,
        productSubtotalCents: productSubtotal,
        minSubtotalCents: code.minSubtotalCents,
      });
      discountLabel = code.code;
    }
  }

  const goods = Math.max(0, productSubtotal - discountCents) + packagingCents;
  const deliveryCents = goods === 0 || goods >= config.freeDeliveryOverCents ? 0 : config.deliveryFeeCents;
  return {
    lines,
    productSubtotal,
    packagingCents,
    discountCents,
    discountLabel,
    deliveryCents,
    totalCents: goods + deliveryCents,
    problems,
    config,
    currency: "ZAR" as const,
  };
}

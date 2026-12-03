import { GiftBuilder } from "@/components/gift-builder";
import { prisma } from "@/lib/db";
import { getBrands, getProducts, getShopConfig } from "@/lib/storefront";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Signature box" };

export default async function SignaturePage() {
  const [products, brands, rules, config] = await Promise.all([
    getProducts(),
    getBrands(),
    prisma.packagingOption.findMany({ orderBy: { sortOrder: "asc" } }),
    getShopConfig(),
  ]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">Across the house</p>
      <h1 className="text-5xl">HER BRANDS Signature Box</h1>
      <p className="mt-3 max-w-2xl text-[var(--muted)]">Mix demonstration items from every house that is open. Packaging uses the signature sizes.</p>
      <div className="mt-8">
        <GiftBuilder
          scope="signature"
          products={products.filter((product) => product.purchasable)}
          rules={rules}
          deliveryFeeCents={config.deliveryFeeCents}
          freeDeliveryOverCents={config.freeDeliveryOverCents}
          lockedBrands={brands.filter((brand) => brand.status !== "active").map((brand) => brand.name)}
        />
      </div>
    </div>
  );
}

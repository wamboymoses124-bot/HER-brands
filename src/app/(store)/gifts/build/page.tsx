import { GiftBuilder } from "@/components/gift-builder";
import { getBrands, getProducts, getShopConfig } from "@/lib/storefront";
import { prisma } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Create your own box" };

export default async function BuildBoxPage() {
  const [products, brands, rules, config] = await Promise.all([
    getProducts(),
    getBrands(),
    prisma.packagingOption.findMany({ orderBy: { sortOrder: "asc" } }),
    getShopConfig(),
  ]);
  const open = products.filter((product) => product.purchasable);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">One house</p>
      <h1 className="text-5xl">Create your own box</h1>
      <p className="mt-3 max-w-2xl text-[var(--muted)]">Choose from a house that is open. The recommended size follows the packaging rules, and you can pick another size that fits.</p>
      <div className="mt-8">
        <GiftBuilder
          scope="single"
          products={open}
          rules={rules}
          deliveryFeeCents={config.deliveryFeeCents}
          freeDeliveryOverCents={config.freeDeliveryOverCents}
          lockedBrands={brands.filter((brand) => brand.status !== "active").map((brand) => brand.name)}
        />
      </div>
    </div>
  );
}

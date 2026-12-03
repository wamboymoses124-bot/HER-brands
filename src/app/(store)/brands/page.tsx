import { BrandCard } from "@/components/commerce";
import { getBrands } from "@/lib/storefront";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Our brands" };

export default async function BrandsPage() {
  const brands = await getBrands();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">HER BRANDS</p>
      <h1 className="text-5xl md:text-6xl">Our brands</h1>
      <p className="mt-3 max-w-2xl text-[var(--muted)]">One house identity, and a shopping section for each brand. Glossed by Her is open. The others are on their way.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {brands.map((brand) => <BrandCard key={brand.slug} brand={brand} />)}
      </div>
    </div>
  );
}

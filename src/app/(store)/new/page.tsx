import { ProductCard } from "@/components/commerce";
import { getBrands, getProducts } from "@/lib/storefront";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "New arrivals" };

export default async function NewPage() {
  const [products, brands] = await Promise.all([getProducts({ merchandising: "new" }), getBrands()]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">Just added to the sample</p>
      <h1 className="text-5xl">New arrivals</h1>
      <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">This list is a demonstration merchandising flag. It is not ranked from real arrivals.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => <ProductCard key={product.id} product={product} brand={brands.find((brand) => brand.slug === product.brandSlug)!} />)}
      </div>
    </div>
  );
}

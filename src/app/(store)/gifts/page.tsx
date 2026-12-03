import { ProductCard } from "@/components/commerce";
import { getBrands, getProducts } from "@/lib/storefront";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Gift collections" };

export default async function GiftsPage() {
  const [brands, editions] = await Promise.all([
    getBrands(),
    getProducts({}),
  ]);
  const limited = editions.filter((product) => product.edition);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">Occasions</p>
      <h1 className="text-5xl md:text-6xl">Gift collections</h1>
      <p className="mt-3 max-w-2xl text-[var(--muted)]">Limited editions run across the houses. They are demonstration items. A house that is still coming soon can be seen, and not bought.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Link href="/gifts/build" className="panel p-6"><h2 className="text-4xl">Create your own box</h2><p className="mt-2 text-sm text-[var(--muted)]">One open house, a size, and a calculated total.</p></Link>
        <Link href="/gifts/signature" className="panel p-6"><h2 className="text-4xl">HER BRANDS Signature Box</h2><p className="mt-2 text-sm text-[var(--muted)]">Mix what is open. The other houses wait.</p></Link>
      </div>
      <h2 className="mt-12 text-4xl">Limited editions</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {limited.map((product) => {
          const brand = brands.find((item) => item.slug === product.brandSlug)!;
          return <ProductCard key={product.id} product={product} brand={brand} />;
        })}
      </div>
    </div>
  );
}

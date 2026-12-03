import { ProductCard } from "@/components/commerce";
import { getBrands, getProducts } from "@/lib/storefront";
import type { Edition } from "@/lib/catalog";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shop all" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const brands = await getBrands();
  const edition = params.edition as Edition | undefined;
  const products = await getProducts({
    q: params.q,
    brand: params.brand,
    category: params.category,
    edition: edition || undefined,
    sort: params.sort,
  });
  const categories = [...new Set(products.map((product) => product.category))];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">The catalogue</p>
      <h1 className="text-5xl md:text-6xl">Shop all</h1>
      <p className="mt-3 max-w-2xl text-[var(--muted)]">Every item is demonstration data. Coming-soon houses can be browsed and cannot be bought.</p>
      <form className="mt-6 grid gap-3 md:grid-cols-5" action="/shop">
        <input className="h-11 rounded-2xl border border-[var(--line)] bg-white px-3 md:col-span-2" name="q" defaultValue={params.q} aria-label="Search" placeholder="Search the demonstration catalogue" />
        <select className="h-11 rounded-2xl border border-[var(--line)] bg-white px-3" name="brand" defaultValue={params.brand ?? ""} aria-label="House">
          <option value="">All houses</option>
          {brands.map((brand) => <option key={brand.slug} value={brand.slug}>{brand.name}</option>)}
        </select>
        <select className="h-11 rounded-2xl border border-[var(--line)] bg-white px-3" name="edition" defaultValue={params.edition ?? ""} aria-label="Limited edition">
          <option value="">All editions</option>
          <option value="valentines">Valentine&apos;s</option>
          <option value="christmas">Christmas</option>
          <option value="birthday">Birthday</option>
        </select>
        <select className="h-11 rounded-2xl border border-[var(--line)] bg-white px-3" name="sort" defaultValue={params.sort ?? "featured"} aria-label="Sort">
          <option value="featured">Featured</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="name">Name</option>
        </select>
        <button className="h-11 rounded-full bg-[var(--rose-deep)] px-4 text-sm text-white md:col-span-5 md:w-fit" type="submit">Apply</button>
      </form>
      {params.category ? <p className="mt-4 text-sm">Category: {params.category}</p> : null}
      {products.length === 0 ? <p className="mt-10">Nothing in the demonstration catalogue matches that.</p> : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const brand = brands.find((item) => item.slug === product.brandSlug)!;
            return <ProductCard key={product.id} product={product} brand={brand} />;
          })}
        </div>
      )}
      <p className="sr-only">{categories.join(", ")}</p>
    </div>
  );
}

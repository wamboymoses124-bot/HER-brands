import { Price, ProductVisual, ShadeCaption } from "@/components/commerce";
import { brandFile } from "@/components/logo";
import { addToCartAction, toggleWishlistAction } from "@/server/actions";
import { getBrand, getProduct } from "@/lib/storefront";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  return { title: product ? `${product.title} (demo)` : "Product", description: product?.description };
}

export default async function ProductPage({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { handle } = await params;
  const query = await searchParams;
  const product = await getProduct(handle);
  if (!product) notFound();
  const brand = await getBrand(product.brandSlug);
  if (!brand) notFound();
  const first = product.variants.find((variant) => variant.purchasable) ?? product.variants[0];
  const glossedLogo = product.brandSlug === "glossed-by-her" && brandFile("glossed-by-her-logo.png");
  return (
    <article className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2">
      <div>
        <ProductVisual product={product} brand={brand} />
        {first?.image ? (
          <div className="mt-4">
            <ShadeCaption name={first.title} cents={first.priceCents} swatch={first.swatch} />
          </div>
        ) : null}
      </div>
      <div>
        {glossedLogo ? (
          <Link href={`/brands/${brand.slug}`}>
            <Image src="/brand/glossed-by-her-logo.png" alt="Glossed by Her. Beauty in every gloss." width={353} height={293} className="mb-4 h-24 w-auto rounded-2xl bg-[#f3b7c4] object-contain p-2" />
          </Link>
        ) : (
          <p className="eyebrow"><Link href={`/brands/${brand.slug}`}>{brand.name}</Link></p>
        )}
        <h1 className="text-5xl">{product.title}</h1>
        <p className="mt-2"><Price cents={first?.priceCents ?? null} /></p>
        <p className="mt-4 rounded-2xl bg-[var(--satin)]/60 px-4 py-3 text-sm">Demonstration item. The price and stock are not real, and there are no reviews.</p>
        <p className="mt-4 text-[var(--muted)]">{product.description}</p>
        <ul className="mt-4 list-disc pl-5 text-sm">
          {product.details.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
        {product.edition ? <p className="mt-3 text-sm">Limited edition: {product.edition}</p> : null}
        {query.error === "stock" ? <p className="mt-3 text-sm text-[#7a2430]" role="alert">There is not enough demonstration stock for that quantity.</p> : null}
        {query.error === "unavailable" ? <p className="mt-3 text-sm text-[#7a2430]" role="alert">This item cannot be added while the house is not open.</p> : null}
        {product.purchasable ? (
          <form action={addToCartAction} className="mt-6 grid gap-3">
            <fieldset>
              <legend className="text-sm font-medium">Option</legend>
              <div className="mt-2 grid gap-2">
                {product.variants.map((variant) => (
                  <label key={variant.id} className="flex items-center justify-between rounded-2xl border border-[var(--line)] px-3 py-2 text-sm">
                    <span>
                      <input type="radio" name="variantId" value={variant.id} defaultChecked={variant.id === first?.id} disabled={!variant.purchasable} className="mr-2" />
                      {variant.title}
                    </span>
                    <span>{variant.stock > 0 ? `${variant.stock} demo in stock` : "Out of demonstration stock"} · <Price cents={variant.priceCents} /></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="text-sm">Quantity
              <input className="mt-1 h-11 w-24 rounded-2xl border border-[var(--line)] px-3" type="number" name="quantity" min={1} max={10} defaultValue={1} />
            </label>
            <button className="h-12 rounded-full bg-[var(--rose-deep)] text-white" type="submit">Add to basket</button>
          </form>
        ) : product.brandStatus === "active" && (first?.priceCents ?? 0) <= 0 ? (
          <p className="mt-6 rounded-2xl border border-[var(--line)] px-4 py-3">The demonstration price is still R000. Set it under Staff, then Inventory, before this can be ordered.</p>
        ) : (
          <p className="mt-6 rounded-2xl border border-[var(--line)] px-4 py-3">Coming soon. This cannot be added to the basket.</p>
        )}
        <form action={toggleWishlistAction} className="mt-3">
          <input type="hidden" name="variantId" value={first?.id ?? ""} />
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="handle" value={product.handle} />
          <button className="text-sm underline" type="submit">Save to wishlist</button>
        </form>
      </div>
    </article>
  );
}

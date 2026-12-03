import { ProductCard } from "@/components/commerce";
import { brandFile } from "@/components/logo";
import { getBrand, getProducts } from "@/lib/storefront";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrand(slug);
  return { title: brand?.name ?? "Brand" };
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (!brand) notFound();
  const products = await getProducts({ brand: slug });
  const glossed = brand.slug === "glossed-by-her" && brandFile("glossed-by-her-logo.png");
  const logo = brand.slug === "glow-by-her" && brandFile("glow-by-her-logo.png");
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-8" style={{ color: brand.palette.ink }}>
        {glossed ? (
          <Image src="/brand/glossed-by-her-logo.png" alt="Glossed by Her. Beauty in every gloss." width={353} height={293} priority className="mx-auto max-h-72 w-full rounded-[2rem] bg-[#f3b7c4] object-contain p-6" />
        ) : logo ? (
          <Image src="/brand/glow-by-her-logo.png" alt="Glow by Her. Your skin, your glow." width={1400} height={900} priority className="max-h-[28rem] w-full rounded-[2rem] object-cover" />
        ) : (
          <div className="grid min-h-64 place-items-center rounded-[2rem]" style={{ background: brand.palette.satin }}>
            <p className="font-serif text-6xl">{brand.monogram}</p>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{brand.status === "active" ? "Open" : "Coming soon"}</p>
            <h1 className="text-5xl md:text-6xl">{brand.name}</h1>
            <p className="font-script text-3xl text-[var(--rose)]">{brand.tagline}</p>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-[var(--muted)]">{brand.description}</p>
        {brand.packagingNotes.length ? (
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {brand.packagingNotes.map((note) => <li key={note} className="rounded-full bg-white px-3 py-1">{note}</li>)}
          </ul>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-2">
          {brand.collections.map((collection) => (
            <Link key={collection.name} href={`/shop?brand=${brand.slug}&category=${encodeURIComponent(collection.name)}`} className="rounded-full border border-[var(--line)] bg-white px-3 py-1 text-sm">
              {collection.name}
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-12 sm:grid-cols-2">
        {products.map((product) => <ProductCard key={product.id} product={product} brand={brand} />)}
      </section>
    </div>
  );
}

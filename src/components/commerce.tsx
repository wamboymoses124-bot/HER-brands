export { Price } from "@/components/price";
import { Price } from "@/components/price";
import { brandFile } from "@/components/logo";
import type { StoreBrand, StoreProduct } from "@/lib/storefront";
import Image from "next/image";
import Link from "next/link";

export function DemoArt({ brand, title }: { brand: { monogram: string; palette: StoreBrand["palette"] }; title: string }) {
  return (
    <div
      className="grid aspect-[4/5] place-items-center rounded-[1.5rem] text-center"
      style={{ background: `linear-gradient(160deg, ${brand.palette.satin}, ${brand.palette.paper})`, color: brand.palette.ink }}
      role="img"
      aria-label={`Demonstration artwork for ${title}`}
    >
      <div>
        <p className="font-serif text-4xl">{brand.monogram}</p>
        <p className="mt-2 text-[0.65rem] uppercase tracking-[0.2em]">Demo artwork</p>
      </div>
    </div>
  );
}

export function ProductVisual({ product, brand }: { product: StoreProduct; brand: StoreBrand }) {
  const photo = product.variants.find((variant) => variant.image);
  if (photo?.image) {
    return (
      <Image
        src={photo.image}
        alt=""
        width={864}
        height={1152}
        className="aspect-[3/4] w-full rounded-[1.5rem] object-cover"
      />
    );
  }
  if (brand.logo && brandFile("glow-by-her-logo.png") && product.brandSlug === "glow-by-her") {
    return (
      <Image
        src="/brand/glow-by-her-logo.png"
        alt="Glow by Her. Your skin, your glow."
        width={900}
        height={900}
        className="aspect-[4/5] w-full rounded-[1.5rem] object-cover"
      />
    );
  }
  return <DemoArt brand={brand} title={product.title} />;
}

export function ShadeCaption({ name, cents, swatch }: { name: string; cents: number | null; swatch?: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      {swatch ? <span className="mb-2 h-3.5 w-3.5 rounded-full border border-white/80 shadow" style={{ background: swatch }} aria-hidden="true" /> : null}
      <p className="font-script text-4xl leading-none text-[var(--rose-deep)]">{name}</p>
      <p className="mt-2 text-sm"><Price cents={cents} /></p>
    </div>
  );
}

export function ProductCard({ product, brand }: { product: StoreProduct; brand: StoreBrand }) {
  const photo = product.variants.find((variant) => variant.image) ?? product.variants[0];
  if (photo?.image) {
    return (
      <article>
        <Link href={`/products/${product.handle}`} className="relative block aspect-[3/4] overflow-hidden rounded-[1.5rem]">
          <Image src={photo.image} alt="" width={864} height={1152} className="h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex h-[34%] items-center justify-center px-4">
            <ShadeCaption name={photo.title} cents={photo.priceCents} swatch={photo.swatch} />
          </div>
        </Link>
      </article>
    );
  }
  return (
    <article className="group">
      <Link href={`/products/${product.handle}`} className="block">
        <ProductVisual product={product} brand={brand} />
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--rose)]">{product.brandName}</p>
            <h3 className="font-serif text-2xl leading-tight">{product.title}</h3>
          </div>
          {!product.purchasable ? <span className="rounded-full bg-[var(--satin)] px-2 py-1 text-[0.65rem] uppercase tracking-wider">Coming soon</span> : null}
        </div>
        <p className="mt-1 text-sm"><Price cents={product.fromPriceCents ?? product.variants[0]?.priceCents ?? null} /></p>
      </Link>
    </article>
  );
}

export function BrandCard({ brand }: { brand: StoreBrand }) {
  const logo = brand.slug === "glow-by-her" && brand.logo && brandFile("glow-by-her-logo.png");
  const glossed = brand.slug === "glossed-by-her" && brandFile("glossed-by-her-logo.png");
  return (
    <Link href={`/brands/${brand.slug}`} className="panel block overflow-hidden">
      <div className="aspect-[5/4]" style={{ background: brand.palette.satin }}>
        {glossed ? (
          <Image src="/brand/glossed-by-her-logo.png" alt="Glossed by Her. Beauty in every gloss." width={353} height={293} className="h-full w-full bg-[#f3b7c4] object-contain p-4" />
        ) : logo ? (
          <Image src="/brand/glow-by-her-logo.png" alt="Glow by Her. Your skin, your glow." width={800} height={640} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center" style={{ color: brand.palette.ink }}>
            <span className="font-serif text-5xl">{brand.monogram}</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-3xl">{brand.name}</h3>
          <span className="text-[0.65rem] uppercase tracking-[0.16em] text-[var(--rose)]">{brand.status === "active" ? "Open" : "Coming soon"}</span>
        </div>
        <p className="font-script text-2xl text-[var(--rose)]">{brand.tagline}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{brand.categories.join(" · ")}</p>
      </div>
    </Link>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-[var(--line)] bg-[var(--satin)]/50 px-4 py-3 text-sm">{children}</p>;
}

export function ErrorText({ code, map }: { code?: string; map: Record<string, string> }) {
  if (!code || !map[code]) return null;
  return <p className="rounded-2xl bg-[#fff1f1] px-4 py-3 text-sm text-[#7a2430]" role="alert">{map[code]}</p>;
}

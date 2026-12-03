import { BrandCard } from "@/components/commerce";
import { HomeHero } from "@/components/home-hero";
import { getBrands, getCms } from "@/lib/storefront";
import Link from "next/link";

export default async function HomePage() {
  const [brands, title, body] = await Promise.all([
    getBrands(),
    getCms("hero_title", "Dream • Create • Grow.", "Dream • Create • Grow."),
    getCms("hero_body", "Welcome", "A multi-brand house for beauty, scent, colour and the small rituals of a day. Glossed by Her is open. The other houses are on their way."),
  ]);
  return (
    <>
      <HomeHero title={title.body} body={body.body} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6">
          <p className="eyebrow">The houses</p>
          <h2 className="text-4xl md:text-5xl">Explore our brands</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {brands.map((brand) => <BrandCard key={brand.slug} brand={brand} />)}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-8 pb-16">
        <p className="eyebrow">For someone</p>
        <h2 className="text-4xl md:text-5xl">Shop by occasion</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Link href="/gifts" className="panel block p-6">
            <p className="font-script text-3xl text-[var(--rose)]">Wrapped</p>
            <h3 className="text-4xl">Gift collections</h3>
            <p className="mt-2 max-w-sm text-[var(--muted)]">Valentine&apos;s, Christmas and birthday edits across the houses, labelled as demonstration pieces.</p>
          </Link>
          <Link href="/gifts/build" className="panel block p-6">
            <p className="font-script text-3xl text-[var(--rose)]">Yours</p>
            <h3 className="text-4xl">Create your own box</h3>
            <p className="mt-2 max-w-sm text-[var(--muted)]">Choose a size. Add from an open house. Packaging and delivery calculate themselves.</p>
          </Link>
        </div>
        <p className="mt-6 text-sm">
          Or build the <Link className="underline" href="/gifts/signature">HER BRANDS Signature Box</Link>, mixing whatever is open.
        </p>
      </section>
    </>
  );
}

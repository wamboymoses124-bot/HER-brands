import { CookieSettingsButton } from "@/components/cookie-settings";
import { Logo } from "@/components/logo";
import { getBrands } from "@/lib/storefront";
import { LEGAL_DOCS } from "@/content/legal";
import Link from "next/link";

export async function SiteFooter() {
  const brands = await getBrands();
  return (
    <footer className="mt-20 border-t border-[var(--line)] bg-[var(--beige)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <Logo variant="full" className="h-32 w-auto" />
          <p className="mt-3 max-w-xs text-sm text-[var(--muted)]">Dream • Create • Grow. One house, several brands, a single basket.</p>
        </div>
        <div>
          <p className="eyebrow">Houses</p>
          <ul className="grid gap-2 text-sm">
            {brands.map((brand) => (
              <li key={brand.slug}>
                <Link href={`/brands/${brand.slug}`}>{brand.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Visit</p>
          <ul className="grid gap-2 text-sm">
            <li><Link href="/gifts">Gift collections</Link></li>
            <li><Link href="/gifts/build">Create your own box</Link></li>
            <li><Link href="/gifts/signature">Signature box</Link></li>
            <li><Link href="/membership">Membership</Link></li>
            <li><Link href="/ambassadors">Ambassadors</Link></li>
            <li><Link href="/suppliers">Suppliers</Link></li>
            <li><Link href="/faqs">FAQs</Link></li>
            <li><Link href="/delivery">Delivery and returns</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/track">Track an order</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Legal</p>
          <ul className="grid gap-2 text-sm">
            {LEGAL_DOCS.map((doc) => (
              <li key={doc.slug}>
                <Link href={`/legal/${doc.slug}`}>{doc.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--line)] px-4 py-4 text-center text-xs text-[var(--muted)]">
        <p>HER BRANDS (PTY) LTD · Demonstration storefront · [registration number] · [physical address]</p>
        <p className="mt-1">Planned mailbox hello@herbrands.co.za · Planned domain herbrands.co.za · Neither is connected on this preview.</p>
        <p className="mt-3"><CookieSettingsButton /> · <Link href="/login?next=/admin">Staff entrance</Link></p>
      </div>
    </footer>
  );
}

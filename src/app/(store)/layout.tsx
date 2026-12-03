import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <p className="safe-top bg-[var(--rose-deep)] px-4 pb-2 text-center text-xs text-white">
        Demonstration catalogue. Shopify, payments and delivery are not connected. Nothing here is a paid order.
      </p>
      <SiteHeader />
      <main id="content">{children}</main>
      <SiteFooter />
    </>
  );
}

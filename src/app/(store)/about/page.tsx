import { getCms } from "@/lib/storefront";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const intro = await getCms("about_intro", "The house", "HER BRANDS (PTY) LTD is a South African multi-brand house.");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">HER BRANDS (PTY) LTD</p>
      <h1 className="text-5xl md:text-6xl">Dream • Create • Grow.</h1>
      <p className="mt-5 text-lg text-[var(--muted)]">{intro.body}</p>
      <div className="mt-8 grid gap-4">
        <section className="panel p-5"><h2 className="text-3xl">One basket</h2><p className="mt-2 text-sm">Glossed by Her is open. The other houses share the same account, basket and checkout when they open.</p></section>
        <section className="panel p-5"><h2 className="text-3xl">A later app</h2><p className="mt-2 text-sm">The shop is being built so a future iOS and Android app can use the same accounts, catalogue and orders. The app does not exist yet. A small read-only API lives at /api/v1 for that future, and Shopify keys stay on the server.</p></section>
        <section className="panel p-5"><h2 className="text-3xl">This preview</h2><p className="mt-2 text-sm">Products, prices and stock are demonstration data. Payments, the courier and the mailbox hello@herbrands.co.za are not connected.</p></section>
      </div>
    </div>
  );
}

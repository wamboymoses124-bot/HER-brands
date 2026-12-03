import { AdminShell } from "@/components/admin/shell";
import { PRODUCTS } from "@/lib/catalog";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { setStockAction } from "@/server/actions";

export default async function AdminInventory({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("inventory.write");
  const params = await searchParams;
  const [stockRows, priceRows] = await Promise.all([prisma.inventoryOverride.findMany(), prisma.priceOverride.findMany()]);
  const overrides = new Map(stockRows.map((row) => [row.variantId, row.stock]));
  const prices = new Map(priceRows.map((row) => [row.variantId, row.priceCents]));
  return (
    <AdminShell user={user} title="Inventory">
      <p className="text-sm">Demonstration stock and prices. They are not Shopify. A price of 0 shows as R000 (demo) until you set one.</p>
      {params.saved ? <p className="text-sm">Saved.</p> : null}
      {params.error === "price" ? <p className="text-sm text-[#7a2430]">Enter the demonstration price in cents. Use 0 for the R000 placeholder.</p> : null}
      <ul className="mt-4 grid gap-2">
        {PRODUCTS.flatMap((product) => product.variants.map((variant) => (
          <li key={variant.id}>
            <form action={setStockAction} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 text-sm">
              <input type="hidden" name="variantId" value={variant.id} />
              <span className="min-w-56">{product.title} · {variant.title}</span>
              <label>Stock
                <input className="ml-2 h-10 w-24 rounded-xl border px-2" name="stock" type="number" min={0} defaultValue={overrides.get(variant.id) ?? variant.demoStock} aria-label={`Stock for ${product.title} ${variant.title}`} />
              </label>
              <label>Price, cents
                <input className="ml-2 h-10 w-28 rounded-xl border px-2" name="priceCents" type="number" min={0} defaultValue={prices.get(variant.id) ?? variant.priceCents} aria-label={`Demo price in cents for ${product.title} ${variant.title}`} />
              </label>
              <button className="h-10 rounded-full border px-3" type="submit">Save</button>
            </form>
          </li>
        )))}
      </ul>
    </AdminShell>
  );
}

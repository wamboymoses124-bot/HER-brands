import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { commerceHealth } from "@/lib/commerce/shopify";
import { getProducts } from "@/lib/storefront";
import { formatZar } from "@/lib/format";

export default async function AdminProducts() {
  const user = await requirePermission("products.read");
  const products = await getProducts({ includeHidden: true });
  const health = commerceHealth();
  return (
    <AdminShell user={user} title="Products">
      <p className="text-sm">{health.message} This list is the demonstration catalogue. It is not a second source of truth next to Shopify.</p>
      <ul className="mt-4 grid gap-2 text-sm">
        {products.map((product) => (
          <li key={product.id} className="rounded-2xl bg-white p-3">
            {product.title} · {product.brandName} · {product.brandStatus} · {product.fromPriceCents ? formatZar(product.fromPriceCents) : "Price not set"} · demo
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { getBrands } from "@/lib/storefront";
import { setBrandStatusAction } from "@/server/actions";

export default async function AdminBrands({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("brands.write");
  const params = await searchParams;
  const brands = await getBrands(true);
  return (
    <AdminShell user={user} title="Brands">
      {params.saved ? <p className="text-sm">Status saved.</p> : null}
      <ul className="mt-4 grid gap-3">
        {brands.map((brand) => (
          <li key={brand.slug} className="rounded-2xl bg-white p-3">
            <form action={setBrandStatusAction} className="flex flex-wrap items-center gap-3">
              <input type="hidden" name="slug" value={brand.slug} />
              <span className="min-w-40 font-medium">{brand.name}</span>
              <select name="status" defaultValue={brand.status} className="h-10 rounded-xl border px-2" aria-label={`Status for ${brand.name}`}>
                <option value="active">Active</option>
                <option value="coming_soon">Coming soon</option>
                <option value="hidden">Hidden</option>
              </select>
              <button className="h-10 rounded-full bg-[var(--ink)] px-4 text-sm text-white" type="submit">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

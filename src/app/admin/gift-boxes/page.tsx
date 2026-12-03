import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { savePackagingAction } from "@/server/actions";

export default async function AdminGifts({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("giftboxes.write");
  const params = await searchParams;
  const rules = await prisma.packagingOption.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <AdminShell user={user} title="Gift boxes">
      <p className="text-sm">Sizes recommend themselves from the item count. Prices are demonstration cents.</p>
      {params.saved ? <p className="text-sm">Rule saved.</p> : null}
      <ul className="mt-4 grid gap-3">
        {rules.map((rule) => (
          <li key={rule.id}>
            <form action={savePackagingAction} className="grid gap-2 rounded-2xl bg-white p-3 md:grid-cols-5">
              <input type="hidden" name="id" value={rule.id} />
              <span className="text-sm">{rule.name} · {rule.scope}</span>
              <input className="h-10 rounded-xl border px-2" name="minItems" type="number" defaultValue={rule.minItems} aria-label="Minimum items" />
              <input className="h-10 rounded-xl border px-2" name="maxItems" type="number" defaultValue={rule.maxItems} aria-label="Maximum items" />
              <input className="h-10 rounded-xl border px-2" name="priceCents" type="number" defaultValue={rule.priceCents} aria-label="Price in cents" />
              <label className="text-sm"><input type="checkbox" name="active" defaultChecked={rule.active} /> Active <button className="ml-2 underline" type="submit">Save</button></label>
            </form>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

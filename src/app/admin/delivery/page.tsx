import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { getShopConfig } from "@/lib/storefront";
import { saveDeliveryAction } from "@/server/actions";

export default async function AdminDelivery({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("delivery.write");
  const params = await searchParams;
  const config = await getShopConfig();
  return (
    <AdminShell user={user} title="Delivery">
      <p className="text-sm">Fees are demonstration settings. Saving a courier name does not book a collection.</p>
      {params.saved ? <p className="text-sm">Saved.</p> : null}
      <form action={saveDeliveryAction} className="mt-4 grid gap-3 rounded-2xl bg-white p-4">
        <label className="text-sm">Delivery fee, cents<input className="mt-1 h-10 w-full rounded-xl border px-2" name="deliveryFeeCents" type="number" defaultValue={config.deliveryFeeCents} /></label>
        <label className="text-sm">Free from, cents<input className="mt-1 h-10 w-full rounded-xl border px-2" name="freeDeliveryOverCents" type="number" defaultValue={config.freeDeliveryOverCents} /></label>
        <label className="text-sm">Courier name, when one is appointed<input className="mt-1 h-10 w-full rounded-xl border px-2" name="courierName" defaultValue={config.courierName} /></label>
        <label className="text-sm">Note<textarea className="mt-1 min-h-24 w-full rounded-xl border px-2 py-2" name="deliveryNote" defaultValue={config.deliveryNote} /></label>
        <button className="h-10 w-fit rounded-full bg-[var(--ink)] px-4 text-sm text-white" type="submit">Save</button>
      </form>
    </AdminShell>
  );
}

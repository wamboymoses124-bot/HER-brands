import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { saveDiscountAction, toggleDiscountAction } from "@/server/actions";

export default async function AdminDiscounts({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("discounts.write");
  const params = await searchParams;
  const codes = await prisma.discountCode.findMany({ orderBy: { code: "asc" } });
  return (
    <AdminShell user={user} title="Discounts">
      {params.saved ? <p className="text-sm">Saved.</p> : null}
      {params.error ? <p className="text-sm text-[#7a2430]">Check the code and the value.</p> : null}
      <form action={saveDiscountAction} className="mt-4 grid gap-2 rounded-2xl bg-white p-4 md:grid-cols-4">
        <input className="h-10 rounded-xl border px-2" name="code" placeholder="Code" aria-label="Code" />
        <select className="h-10 rounded-xl border px-2" name="type" aria-label="Type"><option value="percent">Percent</option><option value="fixed">Fixed cents</option></select>
        <input className="h-10 rounded-xl border px-2" name="value" type="number" placeholder="Value" aria-label="Value" />
        <button className="h-10 rounded-full bg-[var(--ink)] text-sm text-white" type="submit">Save code</button>
      </form>
      <ul className="mt-4 grid gap-2 text-sm">
        {codes.map((code) => (
          <li key={code.id} className="flex items-center justify-between rounded-2xl bg-white p-3">
            <span>{code.code} · {code.type} · {code.value} · used {code.usedCount} · {code.active ? "active" : "off"} · {code.demo ? "demo" : ""}</span>
            <form action={toggleDiscountAction}><input type="hidden" name="id" value={code.id} /><button className="underline" type="submit">Toggle</button></form>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

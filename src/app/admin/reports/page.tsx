import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatZar } from "@/lib/format";

export default async function AdminReports() {
  const user = await requirePermission("reports.read");
  const orders = await prisma.order.findMany({ where: { status: { not: "cancelled" } }, include: { lines: true } });
  const counts = new Map<string, number>();
  for (const order of orders) {
    for (const line of order.lines.filter((item) => item.kind === "product")) {
      counts.set(line.title, (counts.get(line.title) ?? 0) + line.quantity);
    }
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const unpaid = orders.reduce((sum, order) => sum + order.totalCents, 0);
  return (
    <AdminShell user={user} title="Reports">
      <p className="text-sm">These counts are unpaid demonstration orders. They are not sales analytics.</p>
      <p className="mt-3 font-serif text-4xl">{formatZar(unpaid)}</p>
      <p className="text-xs uppercase tracking-wider">Unpaid total</p>
      <ul className="mt-4 grid gap-2 text-sm">
        {ranked.length === 0 ? <li>No lines yet.</li> : ranked.map(([title, qty]) => <li key={title} className="rounded-2xl bg-white p-3">{title} · {qty}</li>)}
      </ul>
    </AdminShell>
  );
}

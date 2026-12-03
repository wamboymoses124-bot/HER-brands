import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";

export default async function AdminAudit() {
  const user = await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <AdminShell user={user} title="Audit">
      <ul className="mt-4 grid gap-2 text-sm">
        {rows.map((row) => <li key={row.id} className="rounded-2xl bg-white p-3">{formatDate(row.createdAt)} · {row.action} · {row.entity} · {row.entityId} · {row.meta}</li>)}
      </ul>
    </AdminShell>
  );
}

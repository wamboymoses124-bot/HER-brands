import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createAnnouncementAction, reviewAmbassadorAction } from "@/server/actions";

export default async function AdminAmbassadors({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("ambassadors.review");
  const params = await searchParams;
  const rows = await prisma.ambassador.findMany({ include: { user: true }, orderBy: { createdAt: "desc" } });
  return (
    <AdminShell user={user} title="Ambassadors">
      {params.saved ? <p className="text-sm">Saved.</p> : null}
      <ul className="mt-4 grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl bg-white p-3 text-sm">
            <p>{row.displayName} · {row.user.email} · {row.status} · {row.code}</p>
            <p className="mt-1">{row.motivation}</p>
            <form action={reviewAmbassadorAction} className="mt-2 flex gap-2">
              <input type="hidden" name="id" value={row.id} />
              <button name="status" value="approved" className="underline" type="submit">Approve</button>
              <button name="status" value="declined" className="underline" type="submit">Decline</button>
            </form>
          </li>
        ))}
      </ul>
      <form action={createAnnouncementAction} className="mt-6 grid gap-2 rounded-2xl bg-white p-4">
        <input type="hidden" name="audience" value="ambassador" />
        <input className="h-10 rounded-xl border px-2" name="title" placeholder="Announcement title" aria-label="Title" />
        <textarea className="min-h-24 rounded-xl border px-2 py-2" name="body" placeholder="Note to approved ambassadors" aria-label="Body" />
        <button className="h-10 w-fit rounded-full bg-[var(--ink)] px-4 text-sm text-white" type="submit">Publish note</button>
      </form>
    </AdminShell>
  );
}

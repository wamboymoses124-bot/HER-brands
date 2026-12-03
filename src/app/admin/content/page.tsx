import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { saveCmsAction } from "@/server/actions";

export default async function AdminContent({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("cms.write");
  const params = await searchParams;
  const blocks = await prisma.cmsBlock.findMany({ orderBy: { key: "asc" } });
  return (
    <AdminShell user={user} title="Content">
      {params.saved ? <p className="text-sm">Saved.</p> : null}
      <ul className="mt-4 grid gap-4">
        {blocks.map((block) => (
          <li key={block.key}>
            <form action={saveCmsAction} className="grid gap-2 rounded-2xl bg-white p-4">
              <input type="hidden" name="key" value={block.key} />
              <p className="text-xs uppercase tracking-wider">{block.key}</p>
              <input className="h-10 rounded-xl border px-2" name="title" defaultValue={block.title} aria-label="Title" />
              <textarea className="min-h-24 rounded-xl border px-2 py-2" name="body" defaultValue={block.body} aria-label="Body" />
              <button className="h-10 w-fit rounded-full bg-[var(--ink)] px-4 text-sm text-white" type="submit">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

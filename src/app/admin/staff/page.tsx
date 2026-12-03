import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { STAFF_ROLES } from "@/lib/rbac";
import { createStaffAction, setStaffRoleAction } from "@/server/actions";

export default async function AdminStaff({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("staff.write");
  const params = await searchParams;
  const staff = await prisma.user.findMany({ where: { role: "staff" }, orderBy: { createdAt: "asc" } });
  return (
    <AdminShell user={user} title="Staff">
      <p className="text-sm">Owner, admin, merchandiser, support and finance. The last owner cannot be demoted.</p>
      {params.error === "last-owner" ? <p className="text-sm text-[#7a2430]">Keep at least one owner.</p> : null}
      {params.error === "exists" ? <p className="text-sm text-[#7a2430]">That email is already in use.</p> : null}
      <ul className="mt-4 grid gap-2">
        {staff.map((member) => (
          <li key={member.id}>
            <form action={setStaffRoleAction} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 text-sm">
              <input type="hidden" name="id" value={member.id} />
              <span className="min-w-56">{member.email}</span>
              <select name="staffRole" defaultValue={member.staffRole ?? "support"} className="h-10 rounded-xl border px-2" aria-label={`Role for ${member.email}`}>
                {STAFF_ROLES.map((role) => <option key={role}>{role}</option>)}
              </select>
              <button className="underline" type="submit">Update</button>
            </form>
          </li>
        ))}
      </ul>
      <form action={createStaffAction} className="mt-6 grid gap-2 rounded-2xl bg-white p-4 md:grid-cols-2">
        <input className="h-10 rounded-xl border px-2" name="firstName" placeholder="First name" aria-label="First name" />
        <input className="h-10 rounded-xl border px-2" name="lastName" placeholder="Last name" aria-label="Last name" />
        <input className="h-10 rounded-xl border px-2" name="email" type="email" placeholder="Email" aria-label="Email" />
        <input className="h-10 rounded-xl border px-2" name="password" type="password" placeholder="Temporary password" aria-label="Password" />
        <select name="staffRole" className="h-10 rounded-xl border px-2" aria-label="Role">{STAFF_ROLES.map((role) => <option key={role}>{role}</option>)}</select>
        <button className="h-10 rounded-full bg-[var(--ink)] text-sm text-white" type="submit">Add staff</button>
      </form>
    </AdminShell>
  );
}

import { AdminShell } from "@/components/admin/shell";
import { requirePermission } from "@/lib/auth";
import { getRewardRules } from "@/lib/rewards";
import { formatDate } from "@/lib/format";
import { saveRewardRulesAction } from "@/server/actions";

export default async function AdminRewards({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("rewards.write");
  const params = await searchParams;
  const rules = await getRewardRules();
  return (
    <AdminShell user={user} title="Rewards">
      <p className="text-sm">Points cannot be redeemed for cash. A change to the numbers is scheduled and waits at least 20 business days. Public holidays are not in that count yet.</p>
      {rules.pendingEffectiveAt ? <p className="mt-2 text-sm">Pending change applies {formatDate(rules.pendingEffectiveAt)}.</p> : null}
      {params.saved ? <p className="text-sm">Notice saved. Live numbers stay until the effective date when they change.</p> : null}
      <form action={saveRewardRulesAction} className="mt-4 grid gap-3 rounded-2xl bg-white p-4 md:grid-cols-2">
        <label className="text-sm">Points per rand<input className="mt-1 h-10 w-full rounded-xl border px-2" name="pointsPerRand" type="number" defaultValue={rules.pointsPerRand} /></label>
        <label className="text-sm">Referral points<input className="mt-1 h-10 w-full rounded-xl border px-2" name="referralPoints" type="number" defaultValue={rules.referralPoints} /></label>
        <label className="text-sm">Birthday points<input className="mt-1 h-10 w-full rounded-xl border px-2" name="birthdayPoints" type="number" defaultValue={rules.birthdayPoints} /></label>
        <label className="text-sm">Expiry months<input className="mt-1 h-10 w-full rounded-xl border px-2" name="expiryMonths" type="number" defaultValue={rules.expiryMonths} /></label>
        <label className="text-sm">Notice, business days<input className="mt-1 h-10 w-full rounded-xl border px-2" name="noticeBusinessDays" type="number" min={20} defaultValue={rules.noticeBusinessDays} /></label>
        <p className="text-sm">Cash redemption is off and cannot be turned on.</p>
        <button className="h-10 rounded-full bg-[var(--ink)] px-4 text-sm text-white md:col-span-2 md:w-fit" type="submit">Schedule change</button>
      </form>
    </AdminShell>
  );
}

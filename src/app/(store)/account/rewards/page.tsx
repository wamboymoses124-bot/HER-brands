import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureBirthdayPoints, ensureMembership, getRewardRules, pointsBalance } from "@/lib/rewards";
import { formatDate } from "@/lib/format";
import { redeemRewardAction, requestPhysicalCardAction } from "@/server/actions";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rewards", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  offer: "That reward is not available.",
  points: "You do not have enough available points.",
};

export default async function RewardsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const params = await searchParams;
  await ensureBirthdayPoints(user.id);
  const membership = await ensureMembership(user.id);
  const [rules, balance, offers, ledger, redemptions] = await Promise.all([
    getRewardRules(),
    pointsBalance(membership.id),
    prisma.rewardOffer.findMany({ where: { active: true } }),
    prisma.pointsLedger.findMany({ where: { membershipId: membership.id }, orderBy: { createdAt: "desc" } }),
    prisma.rewardRedemption.findMany({ where: { membershipId: membership.id }, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">Your card</h1>
      {params.error && ERRORS[params.error] ? <p className="mt-3 text-sm text-[#7a2430]">{ERRORS[params.error]}</p> : null}
      {params.code ? <p className="mt-3 text-sm">Reward code {params.code}. It is a discount, not cash.</p> : null}
      {rules.pendingEffectiveAt ? <p className="mt-3 rounded-2xl bg-[var(--beige)] px-4 py-3 text-sm">A change to the programme was announced on {formatDate(rules.pendingNoticeAt ?? rules.updatedAt)} and applies on {formatDate(rules.pendingEffectiveAt)}. Today&apos;s rules stay in place until then.</p> : null}
      <div className="mt-6 rounded-[2rem] bg-gradient-to-br from-[#f7d5dc] to-[#c48b7c] p-6 text-[var(--ink)] shadow-[var(--shadow)]">
        <p className="text-xs uppercase tracking-[0.22em]">HER BRANDS</p>
        <p className="mt-6 font-serif text-4xl">{user.firstName} {user.lastName}</p>
        <p className="mt-2">{membership.memberNumber}</p>
        <p className="mt-4 text-2xl">{balance} points</p>
        <p className="text-sm">No cash value</p>
      </div>
      <p className="mt-4 text-sm text-[var(--muted)]">Referral code {membership.referralCode}. Referral points stay pending until a paid order exists. Purchases on this preview do not earn points.</p>
      <p className="mt-2 text-sm">Physical card: {membership.physicalCardStatus}. Printing is not connected.</p>
      {membership.physicalCardStatus === "none" ? (
        <form action={requestPhysicalCardAction} className="mt-3"><button className="text-sm underline" type="submit">Request a physical card</button></form>
      ) : null}
      <h2 className="mt-8 text-3xl">Redeem</h2>
      <ul className="mt-3 grid gap-3">
        {offers.map((offer) => (
          <li key={offer.id} className="panel flex items-center justify-between gap-3 p-4 text-sm">
            <div><p className="font-medium">{offer.name}</p><p>{offer.description}</p><p>{offer.pointsCost} points</p></div>
            <form action={redeemRewardAction}><input type="hidden" name="offerId" value={offer.id} /><button className="h-10 rounded-full bg-[var(--rose-deep)] px-4 text-white" type="submit">Redeem</button></form>
          </li>
        ))}
      </ul>
      <h2 className="mt-8 text-3xl">History</h2>
      <ul className="mt-3 grid gap-2 text-sm">
        {ledger.map((entry) => <li key={entry.id}>{entry.delta > 0 ? "+" : ""}{entry.delta} · {entry.status} · {entry.reason}</li>)}
      </ul>
      {redemptions.length ? <p className="mt-4 text-sm">Codes: {redemptions.map((item) => item.discountCode).join(", ")}</p> : null}
    </div>
  );
}

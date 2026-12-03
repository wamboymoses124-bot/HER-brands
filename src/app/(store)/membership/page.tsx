import { getCurrentUser } from "@/lib/auth";
import { getRewardRules } from "@/lib/rewards";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Membership and rewards" };

export default async function MembershipPage() {
  const [user, rules] = await Promise.all([getCurrentUser(), getRewardRules()]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Stay</p>
      <h1 className="text-5xl">Membership and rewards</h1>
      <p className="mt-4 text-[var(--muted)]">A digital card, an optional physical card, and points for referrals, birthdays and discounts. Points have no cash value and cannot be paid out.</p>
      <ul className="mt-6 grid gap-3 text-sm">
        <li className="panel p-4">Earn {rules.pointsPerRand} point per rand only after a payment provider confirms an order. None is connected, so saved orders do not earn points.</li>
        <li className="panel p-4">Referral points: {rules.referralPoints}. They stay pending until a paid order exists.</li>
        <li className="panel p-4">Birthday points: {rules.birthdayPoints}, once a year if you add a birthday.</li>
        <li className="panel p-4">Points expire after {rules.expiryMonths} months. A reduction in these rules waits {rules.noticeBusinessDays} business days after notice.</li>
      </ul>
      {rules.pendingEffectiveAt ? <p className="mt-4 text-sm">A programme change has been announced and is not in force yet.</p> : null}
      <p className="mt-6"><Link className="underline" href={user ? "/account/rewards" : "/register"}>Open your card</Link></p>
      <p className="mt-3 text-sm"><Link className="underline" href="/legal/loyalty">Read the loyalty terms</Link></p>
    </div>
  );
}

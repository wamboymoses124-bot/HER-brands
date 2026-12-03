import { addMonths } from "@/lib/format";
import { prisma } from "@/lib/db";
import { assertNoCashRedemption } from "@/lib/pricing";

export async function getRewardRules() {
  const rules = await prisma.rewardRules.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  assertNoCashRedemption(rules.cashRedeemable);
  if (rules.pendingChangeJson && rules.pendingEffectiveAt && rules.pendingEffectiveAt <= new Date()) {
    const next = JSON.parse(rules.pendingChangeJson) as {
      pointsPerRand?: number;
      referralPoints?: number;
      birthdayPoints?: number;
      expiryMonths?: number;
    };
    return prisma.rewardRules.update({
      where: { id: "default" },
      data: {
        pointsPerRand: next.pointsPerRand ?? rules.pointsPerRand,
        referralPoints: next.referralPoints ?? rules.referralPoints,
        birthdayPoints: next.birthdayPoints ?? rules.birthdayPoints,
        expiryMonths: next.expiryMonths ?? rules.expiryMonths,
        pendingChangeJson: "",
        pendingNoticeAt: null,
        pendingEffectiveAt: null,
        cashRedeemable: false,
      },
    });
  }
  return rules;
}

export function availablePoints(
  entries: { delta: number; status: string; expiresAt: Date | null }[],
  now = new Date(),
) {
  return entries.reduce((sum, entry) => {
    if (entry.status !== "available") return sum;
    if (entry.delta > 0 && entry.expiresAt && entry.expiresAt <= now) return sum;
    return sum + entry.delta;
  }, 0);
}

export async function pointsBalance(membershipId: string) {
  const entries = await prisma.pointsLedger.findMany({ where: { membershipId } });
  return availablePoints(entries);
}

export async function ensureMembership(userId: string) {
  const existing = await prisma.membership.findUnique({ where: { userId } });
  if (existing) return existing;
  const count = await prisma.membership.count();
  return prisma.membership.create({
    data: {
      userId,
      memberNumber: `HB-M-${1001 + count}`,
      referralCode: `HER${(1001 + count).toString(36).toUpperCase()}`,
    },
  });
}

export async function ensureBirthdayPoints(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.birthMonth || !user.birthDay) return;
  const today = new Date();
  if (user.birthMonth !== today.getMonth() + 1 || user.birthDay !== today.getDate()) return;
  const membership = await ensureMembership(userId);
  const reason = `birthday-${today.getFullYear()}`;
  const already = await prisma.pointsLedger.findFirst({ where: { membershipId: membership.id, reason } });
  if (already) return;
  const rules = await getRewardRules();
  await prisma.pointsLedger.create({
    data: {
      membershipId: membership.id,
      delta: rules.birthdayPoints,
      reason,
      status: "available",
      expiresAt: addMonths(today, rules.expiryMonths),
    },
  });
}

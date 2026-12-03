import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const [addresses, orders, wishlist, ledger] = await Promise.all([
    prisma.address.findMany({ where: { userId: user.id } }),
    prisma.order.findMany({ where: { userId: user.id }, include: { lines: true } }),
    prisma.wishlistItem.findMany({ where: { userId: user.id } }),
    user.membership ? prisma.pointsLedger.findMany({ where: { membershipId: user.membership.id } }) : Promise.resolve([]),
  ]);
  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    profile: {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      marketingOptIn: user.marketingOptIn,
    },
    addresses,
    orders,
    wishlist,
    points: ledger,
  });
}

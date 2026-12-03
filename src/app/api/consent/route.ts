import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { visitorId?: string; analytics?: boolean; marketing?: boolean } | null;
  if (!body) return NextResponse.json({ ok: false }, { status: 400 });
  await prisma.consentLog.create({
    data: {
      visitorId: String(body.visitorId ?? "unknown").slice(0, 80),
      analytics: Boolean(body.analytics),
      marketing: Boolean(body.marketing),
    },
  });
  return NextResponse.json({ ok: true });
}

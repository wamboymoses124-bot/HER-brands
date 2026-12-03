import { commerceHealth } from "@/lib/commerce/shopify";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true, ...commerceHealth(), currency: "ZAR" });
}

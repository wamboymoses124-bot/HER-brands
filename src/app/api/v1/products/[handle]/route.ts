import { getProduct } from "@/lib/storefront";
import { NextResponse } from "next/server";

export async function GET(_request: Request, context: { params: Promise<{ handle: string }> }) {
  const { handle } = await context.params;
  const product = await getProduct(handle);
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ demo: true, product });
}

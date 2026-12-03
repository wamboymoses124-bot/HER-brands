import { getProducts } from "@/lib/storefront";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const products = await getProducts({ q: url.searchParams.get("q") ?? undefined, brand: url.searchParams.get("brand") ?? undefined });
  return NextResponse.json({
    demo: true,
    products: products.map((product) => ({
      handle: product.handle,
      title: product.title,
      brand: product.brandName,
      purchasable: product.purchasable,
      fromPriceCents: product.fromPriceCents,
      currency: "ZAR",
    })),
  });
}

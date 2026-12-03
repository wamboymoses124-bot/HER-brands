import { getBrands } from "@/lib/storefront";
import { NextResponse } from "next/server";

export async function GET() {
  const brands = await getBrands();
  return NextResponse.json({
    demo: true,
    brands: brands.map((brand) => ({
      slug: brand.slug,
      name: brand.name,
      tagline: brand.tagline,
      status: brand.status,
      categories: brand.categories,
    })),
  });
}

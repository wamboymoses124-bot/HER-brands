import { BRANDS } from "@/lib/brands";
import { LEGAL_DOCS } from "@/content/legal";
import { PRODUCTS } from "@/lib/catalog";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:43123";
  const paths = [
    "",
    "/shop",
    "/brands",
    "/new",
    "/bestsellers",
    "/gifts",
    "/gifts/build",
    "/gifts/signature",
    "/membership",
    "/ambassadors",
    "/suppliers",
    "/about",
    "/contact",
    "/faqs",
    "/delivery",
    "/track",
    ...BRANDS.map((brand) => `/brands/${brand.slug}`),
    ...PRODUCTS.map((product) => `/products/${product.handle}`),
    ...LEGAL_DOCS.map((doc) => `/legal/${doc.slug}`),
  ];
  return paths.map((path) => ({ url: `${base}${path}` }));
}

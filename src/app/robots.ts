import type { MetadataRoute } from "next";
import { allowIndex } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  if (!allowIndex()) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api", "/checkout", "/basket", "/ambassador", "/supplier"] }],
  };
}

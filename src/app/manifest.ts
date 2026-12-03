import type { MetadataRoute } from "next";

const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512];

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HER BRANDS",
    short_name: "HER BRANDS",
    description: "Dream • Create • Grow. A South African multi-brand house.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FBF6F1",
    theme_color: "#F3C9D2",
    lang: "en-ZA",
    icons: [
      ...sizes.map((size) => ({
        src: `/icons/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "any" as const,
      })),
      {
        src: "/icons/maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

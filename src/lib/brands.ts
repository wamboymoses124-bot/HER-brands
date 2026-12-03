export type BrandStatus = "active" | "hidden" | "coming_soon";

export type BrandDef = {
  slug: string;
  name: string;
  monogram: string;
  tagline: string;
  description: string;
  categories: string[];
  collections: { name: string; blurb: string }[];
  defaultStatus: BrandStatus;
  palette: { paper: string; satin: string; accent: string; ink: string };
  logo?: string;
  hero?: string;
  packagingNotes: string[];
};

export const BRANDS: BrandDef[] = [
  {
    slug: "glossed-by-her",
    name: "Glossed by Her",
    monogram: "GbH",
    tagline: "Gloss it. Love it.",
    description:
      "Lip gloss, lip care and cosmetics. The house artwork shows a script wordmark, a lips icon, square-cap tubes with gold collars, a box and a thank-you card. The line printed on that artwork is Beauty in every gloss.",
    categories: ["Lip gloss", "Lip care", "Cosmetics"],
    collections: [
      { name: "Luxury Lip Glosses", blurb: "High-shine glosses from the opening house." },
      { name: "Shades for Every Mood", blurb: "A small demonstration range of moods and tones." },
      { name: "Hydrating & Long-Lasting", blurb: "Lip care shown on the packaging as hydrating and long-lasting." },
      { name: "Beauty with a Purpose", blurb: "A named collection from the house direction. No extra claim is made here." },
    ],
    defaultStatus: "active",
    palette: { paper: "#fff5f7", satin: "#f7d3dc", accent: "#c48b7c", ink: "#6f3944" },
    logo: "/brand/glossed-by-her-logo.png",
    hero: "/brand/glossed-by-her-logo.png",
    packagingNotes: ["Hydrating formula", "High shine", "Long-lasting"],
  },
  {
    slug: "glow-by-her",
    name: "Glow by Her",
    monogram: "Glow",
    tagline: "Your Skin, Your Glow.",
    description: "Body shimmer, oils and skincare. The house is in preparation and is not open for orders.",
    categories: ["Body shimmer", "Oils", "Skincare"],
    collections: [
      { name: "Body shimmer", blurb: "A demonstration shimmer, not a finished formula." },
      { name: "Oils", blurb: "A demonstration body oil." },
      { name: "Skincare", blurb: "A placeholder for the skincare edit." },
    ],
    defaultStatus: "coming_soon",
    palette: { paper: "#fff6f8", satin: "#f6d0da", accent: "#c4a08a", ink: "#8a4d5c" },
    logo: "/brand/glow-by-her-logo.png",
    packagingNotes: [],
  },
  {
    slug: "candles-by-her",
    name: "Candles by Her",
    monogram: "CBH",
    tagline: "A little luxury in every light",
    description:
      "Luxury and creative candles. Sculpted, sand, fun and drink-shaped pieces are gathered into three collections. The house is not open for orders yet.",
    categories: ["The Signature Collection", "The Sweet & Sips Collection", "The Celebration Collection"],
    collections: [
      {
        name: "The Signature Collection",
        blurb: "Sculpted and sand candles for the quiet centre of a room.",
      },
      {
        name: "The Sweet & Sips Collection",
        blurb: "Drink-shaped candles and a sweeter, playful light.",
      },
      {
        name: "The Celebration Collection",
        blurb: "Fun candles for birthdays, gifting and the bright days.",
      },
    ],
    defaultStatus: "coming_soon",
    palette: { paper: "#fffaf4", satin: "#f6e6d4", accent: "#c4a574", ink: "#6d4c3d" },
    packagingNotes: [],
  },
  {
    slug: "her-colour-studio",
    name: "Her Colour Studio",
    monogram: "HCS",
    tagline: "Colour, slowly.",
    description: "Colouring books and creative products. The studio is not open for orders yet.",
    categories: ["Colouring books", "Creative products"],
    collections: [
      { name: "Colouring books", blurb: "Paper, line and time." },
      { name: "Creative products", blurb: "Tools that will join the studio later." },
    ],
    defaultStatus: "coming_soon",
    palette: { paper: "#fbf4f6", satin: "#f0d5df", accent: "#b98390", ink: "#5c3d4a" },
    packagingNotes: [],
  },
  {
    slug: "faith-by-her",
    name: "Faith by Her",
    monogram: "FbH",
    tagline: "Write what you hold.",
    description: "Faith journals and stationery. This house is not open for orders yet.",
    categories: ["Faith journals", "Stationery"],
    collections: [
      { name: "Faith journals", blurb: "Pages for prayer, notes and the week ahead." },
      { name: "Stationery", blurb: "Small paper goods still in preparation." },
    ],
    defaultStatus: "coming_soon",
    palette: { paper: "#fbf7f2", satin: "#f3e6da", accent: "#c4a494", ink: "#5c463f" },
    packagingNotes: [],
  },
  {
    slug: "moulded-by-her",
    name: "Moulded by Her",
    monogram: "MbH",
    tagline: "Clay, by hand.",
    description: "Handmade clay products. This house is not open for orders yet.",
    categories: ["Handmade clay"],
    collections: [{ name: "Handmade clay", blurb: "Small vessels and objects still being shaped." }],
    defaultStatus: "coming_soon",
    palette: { paper: "#fbf6f2", satin: "#ead9cc", accent: "#c49a84", ink: "#5a4036" },
    packagingNotes: [],
  },
  {
    slug: "tied-by-her",
    name: "Tied by Her",
    monogram: "TbH",
    tagline: "Tie it, gift it.",
    description: "Scrunchies and gift cards. This house is not open for orders yet. Demonstration gift cards have no stored value.",
    categories: ["Scrunchies", "Gift cards"],
    collections: [
      { name: "Scrunchies", blurb: "Soft ties for hair and gifting." },
      { name: "Gift cards", blurb: "A demonstration card only. No stored value." },
    ],
    defaultStatus: "coming_soon",
    palette: { paper: "#fff5f7", satin: "#f8d7e0", accent: "#c98998", ink: "#6e3a48" },
    packagingNotes: [],
  },
];

export function brandBySlug(slug: string) {
  return BRANDS.find((brand) => brand.slug === slug) ?? null;
}

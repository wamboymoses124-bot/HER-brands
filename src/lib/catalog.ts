export type Edition = "valentines" | "christmas" | "birthday";

export type CatalogVariant = {
  id: string;
  title: string;
  sku: string;
  options: { name: string; value: string }[];
  priceCents: number;
  demoStock: number;
  image?: string;
  swatch?: string;
};

export type CatalogProduct = {
  id: string;
  handle: string;
  brandSlug: string;
  title: string;
  category: string;
  collection: string;
  edition: Edition | null;
  description: string;
  details: string[];
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  variants: CatalogVariant[];
};

const DEMO =
  "Demonstration item for layout and checkout practice. This is not a real HER BRANDS product, and the price and stock are not real.";

export const PRODUCTS: CatalogProduct[] = [
  glossShade("crystal-kiss", "Crystal Kiss", "Clear iridescent glitter", "/brand/gloss-crystal-glitter.jpg", "#f6e7f1", "DEMO-GL-CRYSTAL", 8, true),
  glossShade("pink-pout", "Pink Pout", "Bright pink shimmer", "/brand/gloss-pink-shimmer.jpg", "#e43786", "DEMO-GL-PINK", 6, true),
  glossShade("caramel-nude", "Caramel Nude", "Warm bronze nude", "/brand/gloss-caramel-nude.jpg", "#c47a4a", "DEMO-GL-CARAMEL", 5, false),
  glossShade("dusty-rose", "Dusty Rose", "Mauve rose", "/brand/gloss-dusty-rose.jpg", "#b76e80", "DEMO-GL-DUSTY", 4, false),
  {
    id: "demo-glossed-balm",
    handle: "demo-comfort-balm",
    brandSlug: "glossed-by-her",
    title: "Demo Comfort Balm",
    category: "Lip care",
    collection: "Hydrating & Long-Lasting",
    edition: null,
    description: `${DEMO} Lip care, using the hydrating and long-lasting words printed on the house packaging.`,
    details: ["The packaging artwork highlights a hydrating formula and a long-lasting finish."],
    featured: true,
    bestseller: true,
    isNew: false,
    variants: [
      variant("demo-glossed-balm-plain", "Unscented", "DEMO-GL-BALM-UN", "Finish", "Unscented", 14900, 10),
      variant("demo-glossed-balm-honey", "Honey", "DEMO-GL-BALM-HO", "Finish", "Honey", 14900, 7),
    ],
  },
  {
    id: "demo-glossed-compact",
    handle: "demo-purpose-compact",
    brandSlug: "glossed-by-her",
    title: "Demo Purpose Compact",
    category: "Cosmetics",
    collection: "Beauty with a Purpose",
    edition: null,
    description: `${DEMO} A compact so the cosmetics category is visible. No extra brand claim is attached.`,
    details: ["Demonstration shades only."],
    featured: false,
    bestseller: false,
    isNew: true,
    variants: [
      variant("demo-glossed-compact-petal", "Petal", "DEMO-GL-COMP-PE", "Shade", "Petal", 24900, 3),
      variant("demo-glossed-compact-nude", "Nude", "DEMO-GL-COMP-NU", "Shade", "Nude", 24900, 3),
    ],
  },
  {
    id: "demo-glossed-valentine",
    handle: "demo-valentine-veil",
    brandSlug: "glossed-by-her",
    title: "Demo Valentine Veil",
    category: "Lip gloss",
    collection: "Luxury Lip Glosses",
    edition: "valentines",
    description: `${DEMO} A Valentine's limited edition that runs on the Glossed house. It is not a seasonal product the business is actually selling.`,
    details: ["Limited-edition label is for the demonstration catalogue."],
    featured: false,
    bestseller: false,
    isNew: true,
    variants: [variant("demo-glossed-valentine", "Rose Letter", "DEMO-GL-VAL", "Shade", "Rose Letter", 21000, 4)],
  },
  {
    id: "demo-glossed-birthday",
    handle: "demo-birthday-balm",
    brandSlug: "glossed-by-her",
    title: "Demo Birthday Balm",
    category: "Lip care",
    collection: "Hydrating & Long-Lasting",
    edition: "birthday",
    description: `${DEMO} A birthday limited edition across the open house.`,
    details: ["Limited-edition label is for the demonstration catalogue."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-glossed-birthday", "Candlelight", "DEMO-GL-BDAY", "Finish", "Candlelight", 16500, 5)],
  },
  {
    id: "demo-glow-shimmer",
    handle: "demo-satin-shimmer",
    brandSlug: "glow-by-her",
    title: "Demo Satin Shimmer",
    category: "Body shimmer",
    collection: "Body shimmer",
    edition: null,
    description: `${DEMO} Visible so the Glow house has a listing. It cannot be added to the basket while the house is coming soon.`,
    details: ["Not for sale while the house is coming soon."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-glow-shimmer", "Satin", "DEMO-GW-SHIM", "Finish", "Satin", 22900, 6)],
  },
  {
    id: "demo-glow-oil",
    handle: "demo-soft-oil",
    brandSlug: "glow-by-her",
    title: "Demo Soft Oil",
    category: "Oils",
    collection: "Oils",
    edition: null,
    description: `${DEMO} A body-oil placeholder for the Glow house.`,
    details: ["Not for sale while the house is coming soon."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-glow-oil", "Soft", "DEMO-GW-OIL", "Finish", "Soft", 19900, 6)],
  },
  {
    id: "demo-candle-sculpted",
    handle: "demo-sculpted-light",
    brandSlug: "candles-by-her",
    title: "Demo Sculpted Light",
    category: "The Signature Collection",
    collection: "The Signature Collection",
    edition: null,
    description: `${DEMO} A sculpted candle inside The Signature Collection.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-candle-sculpted", "Ivory", "DEMO-CBH-SCULPT", "Style", "Sculpted", 28000, 4)],
  },
  {
    id: "demo-candle-sand",
    handle: "demo-sand-vessel",
    brandSlug: "candles-by-her",
    title: "Demo Sand Vessel",
    category: "The Signature Collection",
    collection: "The Signature Collection",
    edition: null,
    description: `${DEMO} A sand candle inside The Signature Collection.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-candle-sand", "Sand", "DEMO-CBH-SAND", "Style", "Sand", 26000, 4)],
  },
  {
    id: "demo-candle-sip",
    handle: "demo-sip-candle",
    brandSlug: "candles-by-her",
    title: "Demo Sip Candle",
    category: "The Sweet & Sips Collection",
    collection: "The Sweet & Sips Collection",
    edition: null,
    description: `${DEMO} A drink-shaped candle inside The Sweet & Sips Collection.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-candle-sip", "Rose cup", "DEMO-CBH-SIP", "Style", "Drink-shaped", 24000, 4)],
  },
  {
    id: "demo-candle-party",
    handle: "demo-celebration-spark",
    brandSlug: "candles-by-her",
    title: "Demo Celebration Spark",
    category: "The Celebration Collection",
    collection: "The Celebration Collection",
    edition: null,
    description: `${DEMO} A fun candle inside The Celebration Collection.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-candle-party", "Confetti", "DEMO-CBH-FUN", "Style", "Fun", 22000, 4)],
  },
  {
    id: "demo-candle-christmas",
    handle: "demo-christmas-light",
    brandSlug: "candles-by-her",
    title: "Demo Christmas Light",
    category: "The Celebration Collection",
    collection: "The Celebration Collection",
    edition: "christmas",
    description: `${DEMO} A Christmas limited edition on a house that is still coming soon, so it cannot be bought.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-candle-christmas", "Evergreen", "DEMO-CBH-XMAS", "Style", "Celebration", 27000, 2)],
  },
  {
    id: "demo-colour-book",
    handle: "demo-colouring-book",
    brandSlug: "her-colour-studio",
    title: "Demo Colouring Book",
    category: "Colouring books",
    collection: "Colouring books",
    edition: null,
    description: `${DEMO} A colouring book placeholder.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-colour-book", "Volume one", "DEMO-HCS-BOOK", "Volume", "One", 18000, 5)],
  },
  {
    id: "demo-faith-journal",
    handle: "demo-faith-journal",
    brandSlug: "faith-by-her",
    title: "Demo Faith Journal",
    category: "Faith journals",
    collection: "Faith journals",
    edition: null,
    description: `${DEMO} A journal placeholder.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-faith-journal", "Linen", "DEMO-FBH-JNL", "Cover", "Linen", 19500, 5)],
  },
  {
    id: "demo-clay-dish",
    handle: "demo-clay-dish",
    brandSlug: "moulded-by-her",
    title: "Demo Clay Dish",
    category: "Handmade clay",
    collection: "Handmade clay",
    edition: null,
    description: `${DEMO} A handmade clay placeholder.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-clay-dish", "Nude", "DEMO-MBH-DISH", "Clay", "Nude", 16000, 3)],
  },
  {
    id: "demo-scrunchie",
    handle: "demo-scrunchie-pair",
    brandSlug: "tied-by-her",
    title: "Demo Scrunchie Pair",
    category: "Scrunchies",
    collection: "Scrunchies",
    edition: null,
    description: `${DEMO} A scrunchie placeholder.`,
    details: ["Coming soon. Not for sale."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-scrunchie", "Blush", "DEMO-TBH-SCR", "Colour", "Blush", 12000, 8)],
  },
  {
    id: "demo-gift-card",
    handle: "demo-gift-card",
    brandSlug: "tied-by-her",
    title: "Demo Gift Card",
    category: "Gift cards",
    collection: "Gift cards",
    edition: null,
    description: `${DEMO} This card has no stored value and cannot be redeemed for goods or cash.`,
    details: ["No stored value.", "Not redeemable.", "Coming soon."],
    featured: false,
    bestseller: false,
    isNew: false,
    variants: [variant("demo-gift-card", "Blush card", "DEMO-TBH-CARD", "Card", "Blush", 0, 0)],
  },
];

function glossShade(
  slug: string,
  shade: string,
  finish: string,
  image: string,
  swatch: string,
  sku: string,
  demoStock: number,
  bestseller: boolean,
): CatalogProduct {
  return {
    id: `demo-gloss-${slug}`,
    handle: `demo-${slug}`,
    brandSlug: "glossed-by-her",
    title: shade,
    category: "Lip gloss",
    collection: "Luxury Lip Glosses",
    edition: null,
    description: `${DEMO} Shade name “${shade}” and the price are demonstration placeholders. The photograph is the house artwork for this shade.`,
    details: [finish, "The shade name and price on this page are text, not part of the photograph."],
    featured: true,
    bestseller,
    isNew: true,
    variants: [
      {
        ...variant(`demo-gloss-${slug}`, shade, sku, "Shade", shade, 0, demoStock),
        image,
        swatch,
      },
    ],
  };
}

function variant(
  id: string,
  title: string,
  sku: string,
  optionName: string,
  optionValue: string,
  priceCents: number,
  demoStock: number,
): CatalogVariant {
  return { id, title, sku, options: [{ name: optionName, value: optionValue }], priceCents, demoStock };
}

export function productByHandle(handle: string) {
  return PRODUCTS.find((product) => product.handle === handle) ?? null;
}

export function productById(id: string) {
  return PRODUCTS.find((product) => product.id === id) ?? null;
}

export function variantById(id: string) {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((item) => item.id === id);
    if (variant) return { product, variant };
  }
  return null;
}

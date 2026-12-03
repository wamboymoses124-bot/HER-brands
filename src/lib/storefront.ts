import { BRANDS, brandBySlug, type BrandDef, type BrandStatus } from "@/lib/brands";
import { PRODUCTS, productByHandle, variantById, type CatalogProduct, type Edition } from "@/lib/catalog";
import { prisma } from "@/lib/db";

export type StoreVariant = CatalogProduct["variants"][number] & { stock: number; purchasable: boolean };

export type StoreProduct = Omit<CatalogProduct, "variants"> & {
  demo: true;
  brandName: string;
  brandStatus: BrandStatus;
  variants: StoreVariant[];
  purchasable: boolean;
  fromPriceCents: number | null;
};

export type StoreBrand = BrandDef & { status: BrandStatus };

const STATUSES = new Set<BrandStatus>(["active", "hidden", "coming_soon"]);

export async function getBrandSettings() {
  const rows = await prisma.brandSetting.findMany();
  const map = new Map(rows.map((row) => [row.slug, row.status]));
  return map;
}

export async function getBrands(includeHidden = false): Promise<StoreBrand[]> {
  const settings = await getBrandSettings();
  return BRANDS.map((brand) => {
    const stored = settings.get(brand.slug);
    const status = stored && STATUSES.has(stored as BrandStatus) ? (stored as BrandStatus) : brand.defaultStatus;
    return { ...brand, status };
  }).filter((brand) => includeHidden || brand.status !== "hidden");
}

export async function getBrand(slug: string, includeHidden = false) {
  const brands = await getBrands(includeHidden);
  return brands.find((brand) => brand.slug === slug) ?? null;
}

async function stockMap() {
  const rows = await prisma.inventoryOverride.findMany();
  return new Map(rows.map((row) => [row.variantId, row.stock]));
}

async function priceMap() {
  const rows = await prisma.priceOverride.findMany();
  return new Map(rows.map((row) => [row.variantId, row.priceCents]));
}

export async function getProducts(filters?: {
  brand?: string;
  category?: string;
  collection?: string;
  edition?: Edition | "all";
  q?: string;
  sort?: string;
  merchandising?: "new" | "bestseller" | "featured";
  includeHidden?: boolean;
}): Promise<StoreProduct[]> {
  const brands = await getBrands(Boolean(filters?.includeHidden));
  const bySlug = new Map(brands.map((brand) => [brand.slug, brand]));
  const [stocks, prices] = await Promise.all([stockMap(), priceMap()]);
  const query = filters?.q?.trim().toLowerCase() ?? "";
  let products = PRODUCTS.filter((product) => bySlug.has(product.brandSlug)).map((product) =>
    toStoreProduct(product, bySlug.get(product.brandSlug)!, stocks, prices),
  );
  if (filters?.brand) products = products.filter((product) => product.brandSlug === filters.brand);
  if (filters?.category) products = products.filter((product) => product.category === filters.category);
  if (filters?.collection) products = products.filter((product) => product.collection === filters.collection);
  if (filters?.edition && filters.edition !== "all") {
    products = products.filter((product) => product.edition === filters.edition);
  }
  if (filters?.merchandising === "new") products = products.filter((product) => product.isNew);
  if (filters?.merchandising === "bestseller") products = products.filter((product) => product.bestseller);
  if (filters?.merchandising === "featured") products = products.filter((product) => product.featured);
  if (query) {
    products = products.filter((product) =>
      [product.title, product.brandName, product.category, product.collection, product.description]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }
  const sort = filters?.sort ?? "featured";
  products.sort((a, b) => {
    if (sort === "price-asc") return (a.fromPriceCents ?? 0) - (b.fromPriceCents ?? 0);
    if (sort === "price-desc") return (b.fromPriceCents ?? 0) - (a.fromPriceCents ?? 0);
    if (sort === "name") return a.title.localeCompare(b.title);
    return Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title);
  });
  return products;
}

export async function getProduct(handle: string) {
  const raw = productByHandle(handle);
  if (!raw) return null;
  const brand = await getBrand(raw.brandSlug);
  if (!brand) return null;
  const [stocks, prices] = await Promise.all([stockMap(), priceMap()]);
  return toStoreProduct(raw, brand, stocks, prices);
}

export async function resolveVariant(variantId: string) {
  const found = variantById(variantId);
  if (!found) return null;
  const brand = await getBrand(found.product.brandSlug);
  if (!brand) return null;
  const [override, priceOverride] = await Promise.all([
    prisma.inventoryOverride.findUnique({ where: { variantId } }),
    prisma.priceOverride.findUnique({ where: { variantId } }),
  ]);
  const stock = override?.stock ?? found.variant.demoStock;
  const priceCents = priceOverride?.priceCents ?? found.variant.priceCents;
  const variant = { ...found.variant, priceCents };
  const purchasable = brand.status === "active" && stock > 0 && priceCents > 0;
  return { product: found.product, variant, brand, stock, purchasable };
}

function toStoreProduct(
  product: CatalogProduct,
  brand: StoreBrand,
  stocks: Map<string, number>,
  prices: Map<string, number>,
): StoreProduct {
  const variants = product.variants.map((variant) => {
    const stock = stocks.get(variant.id) ?? variant.demoStock;
    const priceCents = prices.get(variant.id) ?? variant.priceCents;
    return {
      ...variant,
      priceCents,
      stock,
      purchasable: brand.status === "active" && stock > 0 && priceCents > 0,
    };
  });
  const priced = variants.map((variant) => variant.priceCents).filter((cents) => cents > 0);
  return {
    ...product,
    demo: true,
    brandName: brand.name,
    brandStatus: brand.status,
    variants,
    purchasable: variants.some((variant) => variant.purchasable),
    fromPriceCents: priced.length ? Math.min(...priced) : null,
  };
}

export async function getShopConfig() {
  return prisma.shopConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      deliveryNote: "Nationwide South African delivery is planned. No courier is connected, so nothing is booked.",
    },
  });
}

export async function getPackaging() {
  return prisma.packagingOption.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
}

export async function getCms(key: string, fallbackTitle: string, fallbackBody: string) {
  const block = await prisma.cmsBlock.findUnique({ where: { key } });
  return { title: block?.title || fallbackTitle, body: block?.body || fallbackBody };
}

export function brandFallback(slug: string) {
  return brandBySlug(slug);
}

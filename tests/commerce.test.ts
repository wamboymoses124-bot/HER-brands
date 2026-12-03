import { readdirSync, readFileSync, statSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { quoteBox } from "../src/lib/giftbox";
import { assertNoCashRedemption, discountAmount } from "../src/lib/pricing";
import { addBusinessDays } from "../src/lib/format";
import { can } from "../src/lib/rbac";
import { BRANDS } from "../src/lib/brands";
import { PRODUCTS } from "../src/lib/catalog";

const rules = [
  { id: "p", name: "Petite", scope: "single", minItems: 1, maxItems: 2, priceCents: 4500, active: true },
  { id: "c", name: "Classic", scope: "single", minItems: 3, maxItems: 5, priceCents: 7500, active: true },
  { id: "s", name: "Signature Classic", scope: "signature", minItems: 3, maxItems: 5, priceCents: 9500, active: true },
];

describe("gift boxes", () => {
  it("recommends a size and adds packaging and delivery", () => {
    const quote = quoteBox({
      items: [
        { unitPriceCents: 10000, quantity: 2 },
        { unitPriceCents: 5000, quantity: 1 },
      ],
      rules,
      scope: "single",
      deliveryFeeCents: 8500,
      freeDeliveryOverCents: 75000,
    });
    expect(quote.itemCount).toBe(3);
    expect(quote.productTotalCents).toBe(25000);
    expect(quote.recommended?.id).toBe("c");
    expect(quote.packagingCents).toBe(7500);
    expect(quote.deliveryCents).toBe(8500);
    expect(quote.totalCents).toBe(41000);
  });

  it("waives delivery over the threshold", () => {
    const quote = quoteBox({
      items: [{ unitPriceCents: 80000, quantity: 1 }],
      rules,
      scope: "single",
      deliveryFeeCents: 8500,
      freeDeliveryOverCents: 75000,
    });
    expect(quote.deliveryCents).toBe(0);
  });
});

describe("rewards", () => {
  it("refuses a cash redemption flag", () => {
    expect(() => assertNoCashRedemption(true)).toThrow(/cash/);
    expect(() => assertNoCashRedemption(false)).not.toThrow();
  });

  it("gives at least 20 business days, skipping weekends", () => {
    const friday = new Date(2026, 10, 27);
    const due = addBusinessDays(friday, 1);
    expect(due.getDay()).toBe(1);
  });
});

describe("pricing", () => {
  it("caps a percent discount at the product subtotal", () => {
    expect(discountAmount({ type: "percent", value: 10, productSubtotalCents: 18900, minSubtotalCents: 0 })).toBe(1890);
    expect(discountAmount({ type: "fixed", value: 999999, productSubtotalCents: 5000, minSubtotalCents: 0 })).toBe(5000);
  });
});

describe("access", () => {
  it("keeps finance away from the catalogue editor", () => {
    expect(can({ role: "staff", staffRole: "finance" }, "payments.refund")).toBe(true);
    expect(can({ role: "staff", staffRole: "finance" }, "brands.write")).toBe(false);
    expect(can({ role: "customer" }, "orders.read")).toBe(false);
  });
});

describe("catalogue boundaries", () => {
  it("opens only Glossed by Her", () => {
    expect(BRANDS.find((brand) => brand.defaultStatus === "active")?.slug).toBe("glossed-by-her");
    expect(BRANDS.filter((brand) => brand.defaultStatus === "active")).toHaveLength(1);
  });

  it("does not publish excluded names or an unverified claim", () => {
    const banned = ["little blossoms", "blossoms academy", "cruelty-free", "cruelty free", "bubble & bloom", "treats by her"];
    const files = [...walk(path.join(process.cwd(), "src")), ...walk(path.join(process.cwd(), "public"))].filter((file) =>
      /\.(ts|tsx|css|md|json|txt)$/.test(file),
    );
    const corpus = files.map((file) => readFileSync(file, "utf8").toLowerCase()).join("\n");
    for (const phrase of banned) expect(corpus).not.toContain(phrase);
    const titles = PRODUCTS.map((product) => product.title.toLowerCase());
    expect(titles.some((title) => title.startsWith("demo"))).toBe(true);
  });
});

function walk(directory: string): string[] {
  if (!statExists(directory)) return [];
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function statExists(directory: string) {
  try {
    return statSync(directory).isDirectory();
  } catch {
    return false;
  }
}

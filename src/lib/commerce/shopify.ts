/**
 * Server-side Shopify client. Tokens are read from the environment only.
 * This file is not imported by client components.
 * It has not been run against a real shop. Do not describe it as connected.
 */

export type ShopifyEnv = {
  domain: string;
  storefrontToken: string;
  adminToken: string;
  version: string;
};

export function readShopifyEnv(): ShopifyEnv | null {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.trim() ?? "";
  const storefrontToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim() ?? "";
  const adminToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim() ?? "";
  const version = process.env.SHOPIFY_API_VERSION?.trim() || "2025-10";
  if (!domain || !storefrontToken || !adminToken) return null;
  return { domain, storefrontToken, adminToken, version };
}

export function shopifyConfigured() {
  return readShopifyEnv() !== null;
}

const PRODUCTS_QUERY = /* GraphQL */ `
  query DemoProducts($first: Int!) {
    products(first: $first) {
      nodes {
        id
        handle
        title
        description
        productType
        tags
        variants(first: 50) {
          nodes {
            id
            title
            sku
            availableForSale
            price {
              amount
              currencyCode
            }
            selectedOptions {
              name
              value
            }
          }
        }
      }
    }
  }
`;

export async function shopifyStorefront<T>(query: string, variables: Record<string, unknown> = {}) {
  const env = readShopifyEnv();
  if (!env) {
    throw new Error("Shopify is not configured.");
  }
  const response = await fetch(`https://${env.domain}/api/${env.version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": env.storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Shopify Storefront API returned ${response.status}.`);
  }
  const body = (await response.json()) as { data?: T; errors?: { message: string }[] };
  if (body.errors?.length) {
    throw new Error(body.errors.map((error) => error.message).join(" "));
  }
  return body.data as T;
}

export async function shopifyListProducts() {
  return shopifyStorefront<{ products: { nodes: unknown[] } }>(PRODUCTS_QUERY, { first: 50 });
}

export function commerceHealth() {
  const configured = shopifyConfigured();
  return {
    mode: "mock" as const,
    shopifyConfigured: configured,
    shopifySelected: process.env.COMMERCE_PROVIDER === "shopify",
    payments: "not_connected" as const,
    message: configured
      ? "Shopify credentials are present, but the shop is still serving the demonstration catalogue. The live provider has not been verified, and no payment provider is connected."
      : "The demonstration catalogue is in use. Shopify credentials are not set, and no payment provider is connected.",
  };
}

export type CommerceMode = "mock" | "shopify";

export type CommerceHealth = {
  mode: CommerceMode;
  shopifyConfigured: boolean;
  shopifySelected: boolean;
  payments: "not_connected";
  message: string;
};

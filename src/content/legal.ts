import pack from "@/content/legal-pack.json";

export type LegalDoc = {
  slug: string;
  title: string;
  markdown: string;
};

export const LEGAL_DOCS = pack as LegalDoc[];

export function legalBySlug(slug: string) {
  return LEGAL_DOCS.find((doc) => doc.slug === slug) ?? null;
}

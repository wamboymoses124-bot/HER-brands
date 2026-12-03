import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { variantById } from "@/lib/catalog";
import { toggleWishlistAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false, follow: false } };

export default async function WishlistPage() {
  const user = await requireUser();
  const items = await prisma.wishlistItem.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-5xl">Wishlist</h1>
      {items.length === 0 ? <p className="mt-4">Nothing saved yet.</p> : (
        <ul className="mt-6 grid gap-3">
          {items.map((item) => {
            const found = variantById(item.variantId);
            if (!found) return null;
            return (
              <li key={item.id} className="panel flex items-center justify-between p-4">
                <Link href={`/products/${found.product.handle}`}>{found.product.title} · {found.variant.title}</Link>
                <form action={toggleWishlistAction}>
                  <input type="hidden" name="variantId" value={item.variantId} />
                  <input type="hidden" name="productId" value={item.productId} />
                  <button className="text-sm underline" type="submit">Remove</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { cookies } from "next/headers";

export async function readCart() {
  const user = await getCurrentUser();
  if (user) {
    return prisma.cart.findFirst({ where: { userId: user.id }, include: { lines: true } });
  }
  const jar = await cookies();
  const token = jar.get("hb_guest")?.value;
  if (!token) return null;
  return prisma.cart.findUnique({ where: { guestToken: token }, include: { lines: true } });
}

export async function getOrCreateCart() {
  const existing = await readCart();
  if (existing) return existing;
  const user = await getCurrentUser();
  if (user) {
    return prisma.cart.create({ data: { userId: user.id }, include: { lines: true } });
  }
  const token = crypto.randomUUID();
  const jar = await cookies();
  jar.set("hb_guest", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return prisma.cart.create({ data: { guestToken: token }, include: { lines: true } });
}

export async function mergeGuestCart(userId: string) {
  const jar = await cookies();
  const token = jar.get("hb_guest")?.value;
  if (!token) return;
  const guest = await prisma.cart.findUnique({ where: { guestToken: token }, include: { lines: true } });
  if (!guest) return;
  let userCart = await prisma.cart.findFirst({ where: { userId } });
  if (!userCart) {
    await prisma.cart.update({ where: { id: guest.id }, data: { userId, guestToken: null } });
    return;
  }
  if (guest.lines.length) {
    await prisma.cartLine.updateMany({ where: { cartId: guest.id }, data: { cartId: userCart.id } });
  }
  if (!userCart.discountCode && guest.discountCode) {
    userCart = await prisma.cart.update({
      where: { id: userCart.id },
      data: { discountCode: guest.discountCode, ambassadorCode: guest.ambassadorCode },
    });
  }
  await prisma.cart.delete({ where: { id: guest.id } });
}

export async function cartCount() {
  const cart = await readCart();
  if (!cart) return 0;
  return cart.lines.filter((line) => line.kind === "product").reduce((sum, line) => sum + line.quantity, 0);
}

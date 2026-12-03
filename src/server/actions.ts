"use server";

import { clearSession, createSession, getCurrentUser, hashPassword, rateLimit, requirePermission, verifyPassword } from "@/lib/auth";
import { mergeGuestCart, getOrCreateCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { addBusinessDays } from "@/lib/format";
import { quoteBox } from "@/lib/giftbox";
import { priceCart } from "@/lib/price-cart";
import { assertNoCashRedemption } from "@/lib/pricing";
import { ensureMembership, getRewardRules, pointsBalance } from "@/lib/rewards";
import { resolveVariant } from "@/lib/storefront";
import { addressSchema, contactSchema, registerSchema } from "@/lib/validators";
import { safeNext } from "@/lib/utils";
import { mkdir, writeFile } from "fs/promises";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import path from "path";
import { revalidatePath } from "next/cache";

function bounce(pathName: string, code: string): never {
  const join = pathName.includes("?") ? "&" : "?";
  redirect(`${pathName}${join}error=${encodeURIComponent(code)}`);
}

async function audit(actorId: string | null, action: string, entity: string, entityId = "", meta = "") {
  await prisma.auditLog.create({ data: { actorId, action, entity, entityId, meta: meta.slice(0, 500) } });
}

async function clientKey() {
  const headerStore = await headers();
  return headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
    phone: formData.get("phone") ?? "",
    marketingOptIn: formData.get("marketingOptIn") === "on",
    referralCode: formData.get("referralCode") ?? "",
  });
  if (!parsed.success) bounce("/register", "details");
  const data = parsed.data;
  const email = data.email.toLowerCase();
  if (!rateLimit(`register:${await clientKey()}`, 6)) bounce("/register", "rate");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) bounce("/register", "exists");
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(data.password),
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      marketingOptIn: data.marketingOptIn,
      role: "customer",
    },
  });
  const membership = await ensureMembership(user.id);
  if (data.referralCode) {
    const referrer = await prisma.membership.findUnique({ where: { referralCode: data.referralCode.trim().toUpperCase() } });
    if (referrer && referrer.userId !== user.id) {
      const rules = await getRewardRules();
      await prisma.pointsLedger.create({
        data: {
          membershipId: referrer.id,
          delta: rules.referralPoints,
          reason: `referral-pending:${membership.id}`,
          status: "pending",
          expiresAt: null,
        },
      });
    }
  }
  await createSession(user);
  await mergeGuestCart(user.id);
  await audit(user.id, "register", "user", user.id);
  redirect("/account");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"), "/account");
  if (!rateLimit(`login:${email}:${await clientKey()}`)) bounce(`/login?next=${encodeURIComponent(next)}`, "rate");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    bounce(`/login?next=${encodeURIComponent(next)}`, "invalid");
  }
  await createSession(user);
  await mergeGuestCart(user.id);
  await audit(user.id, "login", "user", user.id);
  redirect(next);
}

export async function logoutAction() {
  const user = await getCurrentUser();
  await clearSession();
  if (user) await audit(user.id, "logout", "user", user.id);
  redirect("/");
}

export async function addToCartAction(formData: FormData) {
  const variantId = String(formData.get("variantId") ?? "");
  const quantity = Math.min(10, Math.max(1, Number(formData.get("quantity") ?? 1)));
  const resolved = await resolveVariant(variantId);
  if (!resolved?.purchasable) bounce(`/products/${resolved?.product.handle ?? ""}`, "unavailable");
  if (quantity > resolved.stock) bounce(`/products/${resolved.product.handle}`, "stock");
  const cart = await getOrCreateCart();
  const existing = cart.lines.find((line) => line.kind === "product" && line.variantId === variantId && !line.boxGroup);
  if (existing) {
    await prisma.cartLine.update({
      where: { id: existing.id },
      data: { quantity: Math.min(10, existing.quantity + quantity), unitPriceCents: resolved.variant.priceCents },
    });
  } else {
    await prisma.cartLine.create({
      data: {
        cartId: cart.id,
        kind: "product",
        productId: resolved.product.id,
        variantId,
        brandSlug: resolved.brand.slug,
        title: resolved.product.title,
        variantTitle: resolved.variant.title,
        quantity,
        unitPriceCents: resolved.variant.priceCents,
        demo: true,
      },
    });
  }
  revalidatePath("/basket");
  redirect("/basket");
}

export async function updateQuantityAction(formData: FormData) {
  const lineId = String(formData.get("lineId") ?? "");
  const quantity = Number(formData.get("quantity") ?? 1);
  const cart = await getOrCreateCart();
  const line = cart.lines.find((item) => item.id === lineId && item.kind === "product");
  if (!line) redirect("/basket");
  if (quantity < 1) {
    await prisma.cartLine.delete({ where: { id: line.id } });
  } else {
    await prisma.cartLine.update({ where: { id: line.id }, data: { quantity: Math.min(10, quantity) } });
  }
  revalidatePath("/basket");
  redirect("/basket");
}

export async function removeLineAction(formData: FormData) {
  const lineId = String(formData.get("lineId") ?? "");
  const cart = await getOrCreateCart();
  const line = cart.lines.find((item) => item.id === lineId);
  if (!line) redirect("/basket");
  if (line.boxGroup) {
    await prisma.cartLine.deleteMany({ where: { cartId: cart.id, boxGroup: line.boxGroup } });
  } else {
    await prisma.cartLine.delete({ where: { id: line.id } });
  }
  revalidatePath("/basket");
  redirect("/basket");
}

export async function applyCodesAction(formData: FormData) {
  const cart = await getOrCreateCart();
  const discount = String(formData.get("discountCode") ?? "").trim().toUpperCase();
  const ambassador = String(formData.get("ambassadorCode") ?? "").trim().toUpperCase();
  if (discount) {
    const code = await prisma.discountCode.findUnique({ where: { code: discount } });
    if (!code || !code.active) bounce("/checkout", "discount");
  }
  if (ambassador) {
    const found = await prisma.ambassador.findFirst({ where: { code: ambassador, status: "approved" } });
    if (!found) bounce("/checkout", "ambassador");
  }
  await prisma.cart.update({
    where: { id: cart.id },
    data: { discountCode: discount, ambassadorCode: ambassador },
  });
  revalidatePath("/checkout");
  redirect("/checkout");
}

export async function addGiftBoxAction(input: {
  scope: "single" | "signature";
  brandSlug?: string;
  packagingId: string;
  items: { variantId: string; quantity: number }[];
}) {
  const items = input.items.filter((item) => item.quantity > 0).map((item) => ({ ...item, quantity: Math.min(10, item.quantity) }));
  if (!items.length) return { ok: false as const, error: "Choose at least one demonstration item." };
  const resolved = [];
  for (const item of items) {
    const match = await resolveVariant(item.variantId);
    if (!match?.purchasable) return { ok: false as const, error: "One of those items is not open for orders." };
    if (item.quantity > match.stock) return { ok: false as const, error: `${match.product.title} does not have enough demonstration stock.` };
    if (input.scope === "single" && input.brandSlug && match.brand.slug !== input.brandSlug) {
      return { ok: false as const, error: "A single-house box can only hold items from that house." };
    }
    resolved.push({ ...match, quantity: item.quantity });
  }
  const rules = await prisma.packagingOption.findMany({ where: { active: true } });
  const quote = quoteBox({
    items: resolved.map((item) => ({ unitPriceCents: item.variant.priceCents, quantity: item.quantity })),
    rules,
    scope: input.scope,
    packagingId: input.packagingId,
    deliveryFeeCents: 0,
    freeDeliveryOverCents: Number.MAX_SAFE_INTEGER,
  });
  if (!quote.selected || !quote.fits) {
    return { ok: false as const, error: "Choose a box size that can hold these items. The recommended size is marked." };
  }
  const cart = await getOrCreateCart();
  const boxGroup = crypto.randomUUID();
  await prisma.cartLine.createMany({
    data: [
      ...resolved.map((item) => ({
        cartId: cart.id,
        kind: "product",
        productId: item.product.id,
        variantId: item.variant.id,
        brandSlug: item.brand.slug,
        title: item.product.title,
        variantTitle: item.variant.title,
        quantity: item.quantity,
        unitPriceCents: item.variant.priceCents,
        boxGroup,
        boxType: input.scope,
        demo: true,
      })),
      {
        cartId: cart.id,
        kind: "packaging",
        variantId: quote.selected.id,
        title: quote.selected.name,
        quantity: 1,
        unitPriceCents: quote.selected.priceCents,
        boxGroup,
        boxType: input.scope,
        demo: true,
      },
    ],
  });
  revalidatePath("/basket");
  return { ok: true as const };
}

export async function placeOrderAction(formData: FormData) {
  const cart = await getOrCreateCart();
  const user = await getCurrentUser();
  const address = addressSchema.safeParse({
    recipient: formData.get("recipient"),
    phone: formData.get("phone"),
    line1: formData.get("line1"),
    line2: formData.get("line2") ?? "",
    suburb: formData.get("suburb"),
    city: formData.get("city"),
    province: formData.get("province"),
    postalCode: formData.get("postalCode"),
  });
  if (!address.success) bounce("/checkout", "address");
  const email = (user?.email ?? String(formData.get("email") ?? "")).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bounce("/checkout", "email");
  const priced = await priceCart(cart);
  if (!priced.lines.some((line) => line.kind === "product" && !line.problem)) bounce("/checkout", "empty");
  if (priced.problems.length) bounce("/checkout", "cart");

  const needed = new Map<string, number>();
  for (const line of cart.lines.filter((item) => item.kind === "product")) {
    needed.set(line.variantId, (needed.get(line.variantId) ?? 0) + line.quantity);
  }
  const stockPlan: { variantId: string; next: number }[] = [];
  for (const [variantId, quantity] of needed) {
    const resolved = await resolveVariant(variantId);
    if (!resolved?.purchasable || quantity > resolved.stock) bounce("/checkout", "stock");
    stockPlan.push({ variantId, next: resolved.stock - quantity });
  }

  const order = await prisma.$transaction(async (tx) => {
    for (const item of stockPlan) {
      await tx.inventoryOverride.upsert({
        where: { variantId: item.variantId },
        update: { stock: item.next },
        create: { variantId: item.variantId, stock: item.next },
      });
    }
    if (cart.discountCode) {
      await tx.discountCode.updateMany({
        where: { code: cart.discountCode.toUpperCase() },
        data: { usedCount: { increment: 1 } },
      });
    }
    const number = `HB-D-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await tx.order.create({
      data: {
        number,
        userId: user?.id,
        email,
        status: "awaiting_payment",
        paymentStatus: "not_connected",
        currency: "ZAR",
        subtotalCents: priced.productSubtotal,
        packagingCents: priced.packagingCents,
        deliveryCents: priced.deliveryCents,
        discountCents: priced.discountCents,
        totalCents: priced.totalCents,
        discountCode: priced.discountLabel,
        ambassadorCode: cart.ambassadorCode,
        addressJson: JSON.stringify(address.data),
        customerNote: String(formData.get("note") ?? "").slice(0, 500),
        demo: true,
        lines: {
          create: priced.lines.map((line) => ({
            kind: line.kind,
            productId: line.productId,
            variantId: line.variantId,
            brandSlug: line.brandSlug,
            title: line.title,
            variantTitle: line.variantTitle,
            quantity: line.quantity,
            unitPriceCents: line.unitPriceCents,
            demo: true,
          })),
        },
      },
    });
    if (created.paymentStatus !== "not_connected") {
      throw new Error("payment invariant");
    }
    if (cart.ambassadorCode) {
      const ambassador = await tx.ambassador.findFirst({ where: { code: cart.ambassadorCode.toUpperCase(), status: "approved" } });
      const rule = await tx.commissionRule.findUnique({ where: { id: "default" } });
      if (ambassador && rule?.active) {
        const base = priced.productSubtotal;
        await tx.commissionEntry.create({
          data: {
            ambassadorId: ambassador.id,
            orderId: created.id,
            baseCents: base,
            rateBps: rule.rateBps,
            commissionCents: Math.round((base * rule.rateBps) / 10000),
            status: "pending_payment",
          },
        });
      }
    }
    await tx.cartLine.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({ where: { id: cart.id }, data: { discountCode: "", ambassadorCode: "" } });
    return created;
  }).catch(() => null);

  if (!order) bounce("/checkout", "stock");
  await audit(user?.id ?? null, "order.create", "order", order.id, "paymentStatus=not_connected");
  redirect(`/orders/${order.id}?placed=1`);
}

export async function toggleWishlistAction(formData: FormData) {
  const user = await getCurrentUser();
  const variantId = String(formData.get("variantId") ?? "");
  const productId = String(formData.get("productId") ?? "");
  const handle = String(formData.get("handle") ?? "");
  if (!user) redirect(`/login?next=/products/${handle}`);
  const existing = await prisma.wishlistItem.findUnique({ where: { userId_variantId: { userId: user.id, variantId } } });
  if (existing) await prisma.wishlistItem.delete({ where: { id: existing.id } });
  else await prisma.wishlistItem.create({ data: { userId: user.id, productId, variantId } });
  revalidatePath("/account/wishlist");
  redirect(handle ? `/products/${handle}` : "/account/wishlist");
}

export async function updateProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const birthMonth = Number(formData.get("birthMonth") || 0);
  const birthDay = Number(formData.get("birthDay") || 0);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      firstName: String(formData.get("firstName") ?? user.firstName).slice(0, 80),
      lastName: String(formData.get("lastName") ?? user.lastName).slice(0, 80),
      phone: String(formData.get("phone") ?? "").slice(0, 20),
      marketingOptIn: formData.get("marketingOptIn") === "on",
      birthMonth: birthMonth >= 1 && birthMonth <= 12 ? birthMonth : null,
      birthDay: birthDay >= 1 && birthDay <= 31 ? birthDay : null,
    },
  });
  redirect("/account?saved=1");
}

export async function addAddressAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const parsed = addressSchema.safeParse({
    recipient: formData.get("recipient"),
    phone: formData.get("phone"),
    line1: formData.get("line1"),
    line2: formData.get("line2") ?? "",
    suburb: formData.get("suburb"),
    city: formData.get("city"),
    province: formData.get("province"),
    postalCode: formData.get("postalCode"),
  });
  if (!parsed.success) bounce("/account/addresses", "address");
  await prisma.address.create({ data: { userId: user.id, ...parsed.data } });
  redirect("/account/addresses?saved=1");
}

export async function requestDeletionAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await prisma.dataRequest.create({ data: { userId: user.id, kind: "deletion", status: "recorded" } });
  await audit(user.id, "privacy.deletion_request", "user", user.id);
  redirect("/account?request=deletion");
}

export async function requestPhysicalCardAction() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const membership = await ensureMembership(user.id);
  await prisma.membership.update({
    where: { id: membership.id },
    data: { physicalCardRequested: true, physicalCardStatus: "requested" },
  });
  redirect("/account/rewards?card=requested");
}

export async function redeemRewardAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account/rewards");
  const offer = await prisma.rewardOffer.findUnique({ where: { id: String(formData.get("offerId") ?? "") } });
  if (!offer || !offer.active) bounce("/account/rewards", "offer");
  const membership = await ensureMembership(user.id);
  const balance = await pointsBalance(membership.id);
  if (balance < offer.pointsCost) bounce("/account/rewards", "points");
  const code = `REWARD-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  await prisma.$transaction([
    prisma.pointsLedger.create({
      data: { membershipId: membership.id, delta: -offer.pointsCost, reason: `redeem:${offer.id}`, status: "available" },
    }),
    prisma.discountCode.create({
      data: {
        code,
        type: offer.discountType === "fixed" ? "fixed" : "percent",
        value: offer.discountValue,
        usageLimit: 1,
        source: "reward",
        demo: true,
      },
    }),
    prisma.rewardRedemption.create({
      data: {
        membershipId: membership.id,
        offerId: offer.id,
        offerName: offer.name,
        pointsSpent: offer.pointsCost,
        discountCode: code,
      },
    }),
  ]);
  redirect(`/account/rewards?code=${code}`);
}

export async function contactAction(formData: FormData) {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    message: formData.get("message"),
  });
  if (!parsed.success) bounce("/contact", "details");
  await prisma.contactMessage.create({ data: parsed.data });
  redirect("/contact?saved=1");
}

export async function saveConsentAction(formData: FormData) {
  const visitorId = String(formData.get("visitorId") ?? "").slice(0, 80);
  await prisma.consentLog.create({
    data: {
      visitorId: visitorId || "unknown",
      analytics: formData.get("analytics") === "on",
      marketing: formData.get("marketing") === "on",
    },
  });
  redirect(safeNext(formData.get("next"), "/"));
}

export async function applyAmbassadorAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/ambassador");
  if (user.ambassador) redirect("/ambassador");
  const displayName = String(formData.get("displayName") ?? "").trim().slice(0, 80);
  const motivation = String(formData.get("motivation") ?? "").trim().slice(0, 2000);
  if (displayName.length < 2 || motivation.length < 20) bounce("/ambassador", "details");
  const code = `HER${crypto.randomUUID().slice(0, 5).toUpperCase()}`;
  await prisma.ambassador.create({
    data: {
      userId: user.id,
      status: "pending",
      code,
      displayName,
      phone: String(formData.get("phone") ?? "").slice(0, 20),
      socials: String(formData.get("socials") ?? "").slice(0, 300),
      motivation,
    },
  });
  await audit(user.id, "ambassador.apply", "ambassador", user.id);
  redirect("/ambassador");
}

export async function applySupplierAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/supplier");
  if (user.supplier) redirect("/supplier");
  const businessName = String(formData.get("businessName") ?? "").trim().slice(0, 160);
  const contactName = String(formData.get("contactName") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  if (businessName.length < 2 || contactName.length < 2 || !email.includes("@") || !/^0\d{9}$/.test(phone)) {
    bounce("/supplier", "details");
  }
  await prisma.supplier.create({
    data: {
      userId: user.id,
      status: "pending",
      businessName,
      registrationNo: String(formData.get("registrationNo") ?? "").slice(0, 40),
      vatNumber: String(formData.get("vatNumber") ?? "").slice(0, 40),
      contactName,
      phone,
      email,
      addressJson: JSON.stringify({
        line1: String(formData.get("line1") ?? "").slice(0, 160),
        suburb: String(formData.get("suburb") ?? "").slice(0, 80),
        city: String(formData.get("city") ?? "").slice(0, 80),
        province: String(formData.get("province") ?? "").slice(0, 40),
        postalCode: String(formData.get("postalCode") ?? "").slice(0, 8),
      }),
      catalogueNotes: String(formData.get("catalogueNotes") ?? "").slice(0, 4000),
      pricingNotes: String(formData.get("pricingNotes") ?? "").slice(0, 4000),
    },
  });
  await audit(user.id, "supplier.apply", "supplier", user.id);
  redirect("/supplier");
}

export async function uploadSupplierDocumentAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.supplier || user.supplier.status !== "approved") redirect("/supplier");
  const file = formData.get("file");
  const kind = String(formData.get("kind") ?? "other").slice(0, 40);
  if (!(file instanceof File) || file.size < 1 || file.size > 5 * 1024 * 1024) bounce("/supplier", "file");
  const allowed = new Map([
    ["application/pdf", "pdf"],
    ["image/png", "png"],
    ["image/jpeg", "jpg"],
  ]);
  const ext = allowed.get(file.type);
  if (!ext) bounce("/supplier", "file");
  const storedName = `${crypto.randomUUID()}.${ext}`;
  const directory = path.join(process.cwd(), "data", "uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, storedName), Buffer.from(await file.arrayBuffer()));
  await prisma.supplierDocument.create({
    data: { supplierId: user.supplier.id, filename: file.name.slice(0, 180), mime: file.type, storedName, kind },
  });
  redirect("/supplier?uploaded=1");
}

export async function updateSupplierNotesAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user?.supplier || user.supplier.status !== "approved") redirect("/supplier");
  await prisma.supplier.update({
    where: { id: user.supplier.id },
    data: {
      catalogueNotes: String(formData.get("catalogueNotes") ?? "").slice(0, 4000),
      pricingNotes: String(formData.get("pricingNotes") ?? "").slice(0, 4000),
    },
  });
  redirect("/supplier?saved=1");
}

export async function setBrandStatusAction(formData: FormData) {
  const user = await requirePermission("brands.write");
  const slug = String(formData.get("slug") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["active", "hidden", "coming_soon"].includes(status)) bounce("/admin/brands", "status");
  await prisma.brandSetting.upsert({ where: { slug }, update: { status }, create: { slug, status } });
  await audit(user.id, "brand.status", "brand", slug, status);
  revalidatePath("/");
  redirect("/admin/brands?saved=1");
}

export async function setStockAction(formData: FormData) {
  const user = await requirePermission("inventory.write");
  const variantId = String(formData.get("variantId") ?? "");
  const stock = Number(formData.get("stock"));
  const priceCents = Number(formData.get("priceCents"));
  if (!variantId || !Number.isInteger(stock) || stock < 0 || stock > 100000) bounce("/admin/inventory", "stock");
  if (!Number.isInteger(priceCents) || priceCents < 0 || priceCents > 10_000_000) bounce("/admin/inventory", "price");
  await prisma.inventoryOverride.upsert({ where: { variantId }, update: { stock }, create: { variantId, stock } });
  await prisma.priceOverride.upsert({ where: { variantId }, update: { priceCents }, create: { variantId, priceCents } });
  await audit(user.id, "inventory.override", "variant", variantId, `stock=${stock};price=${priceCents}`);
  revalidatePath("/shop");
  redirect("/admin/inventory?saved=1");
}

export async function saveDiscountAction(formData: FormData) {
  const user = await requirePermission("discounts.write");
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const type = String(formData.get("type") ?? "percent");
  const value = Number(formData.get("value"));
  if (!/^[A-Z0-9-]{3,24}$/.test(code)) bounce("/admin/discounts", "code");
  if (type === "percent" && (!Number.isInteger(value) || value < 1 || value > 100)) bounce("/admin/discounts", "value");
  if (type === "fixed" && (!Number.isInteger(value) || value < 100)) bounce("/admin/discounts", "value");
  await prisma.discountCode.upsert({
    where: { code },
    update: { type, value, active: true, minSubtotalCents: Number(formData.get("min") || 0), demo: true },
    create: { code, type, value, minSubtotalCents: Number(formData.get("min") || 0), demo: true, source: "admin" },
  });
  await audit(user.id, "discount.save", "discount", code);
  redirect("/admin/discounts?saved=1");
}

export async function toggleDiscountAction(formData: FormData) {
  const user = await requirePermission("discounts.write");
  const id = String(formData.get("id") ?? "");
  const code = await prisma.discountCode.findUnique({ where: { id } });
  if (!code) redirect("/admin/discounts");
  await prisma.discountCode.update({ where: { id }, data: { active: !code.active } });
  await audit(user.id, "discount.toggle", "discount", code.code, String(!code.active));
  redirect("/admin/discounts?saved=1");
}

export async function savePackagingAction(formData: FormData) {
  const user = await requirePermission("giftboxes.write");
  const id = String(formData.get("id") ?? "");
  const priceCents = Number(formData.get("priceCents"));
  const minItems = Number(formData.get("minItems"));
  const maxItems = Number(formData.get("maxItems"));
  if (!id || priceCents < 0 || minItems < 1 || maxItems < minItems) bounce("/admin/gift-boxes", "rule");
  await prisma.packagingOption.update({
    where: { id },
    data: { priceCents, minItems, maxItems, active: formData.get("active") === "on" },
  });
  await audit(user.id, "giftbox.rule", "packaging", id);
  redirect("/admin/gift-boxes?saved=1");
}

export async function saveDeliveryAction(formData: FormData) {
  const user = await requirePermission("delivery.write");
  await prisma.shopConfig.upsert({
    where: { id: "default" },
    update: {
      deliveryFeeCents: Number(formData.get("deliveryFeeCents") || 0),
      freeDeliveryOverCents: Number(formData.get("freeDeliveryOverCents") || 0),
      courierName: String(formData.get("courierName") ?? "").slice(0, 120),
      deliveryNote: String(formData.get("deliveryNote") ?? "").slice(0, 500),
    },
    create: { id: "default" },
  });
  await audit(user.id, "delivery.save", "shop");
  redirect("/admin/delivery?saved=1");
}

export async function saveRewardRulesAction(formData: FormData) {
  const user = await requirePermission("rewards.write");
  const current = await getRewardRules();
  assertNoCashRedemption(false);
  const next = {
    pointsPerRand: Number(formData.get("pointsPerRand")),
    referralPoints: Number(formData.get("referralPoints")),
    birthdayPoints: Number(formData.get("birthdayPoints")),
    expiryMonths: Number(formData.get("expiryMonths")),
  };
  const notice = Math.max(20, Number(formData.get("noticeBusinessDays") || current.noticeBusinessDays));
  if (Object.values(next).some((value) => !Number.isInteger(value) || value < 0 || value > 100000)) {
    bounce("/admin/rewards", "rules");
  }
  const changed =
    next.pointsPerRand !== current.pointsPerRand ||
    next.referralPoints !== current.referralPoints ||
    next.birthdayPoints !== current.birthdayPoints ||
    next.expiryMonths !== current.expiryMonths;
  if (!changed) {
    await prisma.rewardRules.update({ where: { id: "default" }, data: { noticeBusinessDays: notice, cashRedeemable: false } });
  } else {
    const noticeAt = new Date();
    await prisma.rewardRules.update({
      where: { id: "default" },
      data: {
        noticeBusinessDays: notice,
        cashRedeemable: false,
        pendingChangeJson: JSON.stringify(next),
        pendingNoticeAt: noticeAt,
        pendingEffectiveAt: addBusinessDays(noticeAt, notice),
      },
    });
  }
  await audit(user.id, "rewards.schedule", "rewardRules", "default");
  redirect("/admin/rewards?saved=1");
}

export async function reviewAmbassadorAction(formData: FormData) {
  const user = await requirePermission("ambassadors.review");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["approved", "declined", "pending"].includes(status)) redirect("/admin/ambassadors");
  await prisma.ambassador.update({ where: { id }, data: { status, reviewedAt: new Date() } });
  await audit(user.id, "ambassador.review", "ambassador", id, status);
  redirect("/admin/ambassadors?saved=1");
}

export async function reviewSupplierAction(formData: FormData) {
  const user = await requirePermission("suppliers.review");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["approved", "declined", "pending"].includes(status)) redirect("/admin/suppliers");
  await prisma.supplier.update({ where: { id }, data: { status, reviewedAt: new Date() } });
  await audit(user.id, "supplier.review", "supplier", id, status);
  redirect("/admin/suppliers?saved=1");
}

export async function createAnnouncementAction(formData: FormData) {
  const user = await requirePermission("ambassadors.review");
  const title = String(formData.get("title") ?? "").trim().slice(0, 140);
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  const audience = String(formData.get("audience") ?? "ambassador");
  if (title.length < 2 || body.length < 2) bounce("/admin/ambassadors", "note");
  await prisma.announcement.create({ data: { title, body, audience } });
  await audit(user.id, "announcement.create", "announcement", title);
  redirect("/admin/ambassadors?saved=1");
}

export async function saveCmsAction(formData: FormData) {
  const user = await requirePermission("cms.write");
  const key = String(formData.get("key") ?? "");
  if (!/^[a-z0-9_]+$/.test(key)) bounce("/admin/content", "key");
  await prisma.cmsBlock.upsert({
    where: { key },
    update: { title: String(formData.get("title") ?? "").slice(0, 180), body: String(formData.get("body") ?? "").slice(0, 2000) },
    create: { key, title: String(formData.get("title") ?? "").slice(0, 180), body: String(formData.get("body") ?? "").slice(0, 2000) },
  });
  await audit(user.id, "cms.save", "cms", key);
  revalidatePath("/");
  redirect("/admin/content?saved=1");
}

export async function createStaffAction(formData: FormData) {
  const actor = await requirePermission("staff.write");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const staffRole = String(formData.get("staffRole") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!["owner", "admin", "merchandiser", "support", "finance"].includes(staffRole)) bounce("/admin/staff", "role");
  if (password.length < 10) bounce("/admin/staff", "password");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) bounce("/admin/staff", "exists");
  const created = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      firstName: String(formData.get("firstName") ?? "Staff").slice(0, 80),
      lastName: String(formData.get("lastName") ?? "Member").slice(0, 80),
      role: "staff",
      staffRole,
      marketingOptIn: false,
    },
  });
  await audit(actor.id, "staff.create", "user", created.id, staffRole);
  redirect("/admin/staff?saved=1");
}

export async function setStaffRoleAction(formData: FormData) {
  const actor = await requirePermission("staff.write");
  const id = String(formData.get("id") ?? "");
  const staffRole = String(formData.get("staffRole") ?? "");
  if (!["owner", "admin", "merchandiser", "support", "finance"].includes(staffRole)) bounce("/admin/staff", "role");
  const owners = await prisma.user.count({ where: { role: "staff", staffRole: "owner" } });
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.role !== "staff") redirect("/admin/staff");
  if (target.staffRole === "owner" && staffRole !== "owner" && owners < 2) bounce("/admin/staff", "last-owner");
  await prisma.user.update({ where: { id }, data: { staffRole } });
  await prisma.session.deleteMany({ where: { userId: id } });
  await audit(actor.id, "staff.role", "user", id, staffRole);
  redirect("/admin/staff?saved=1");
}

export async function cancelOrderAction(formData: FormData) {
  const user = await requirePermission("orders.update");
  const id = String(formData.get("id") ?? "");
  const order = await prisma.order.findUnique({ where: { id }, include: { lines: true } });
  if (!order || order.paymentStatus !== "not_connected" || order.status === "cancelled") redirect(`/admin/orders/${id}`);
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data: { status: "cancelled" } });
    for (const line of order.lines.filter((item) => item.kind === "product")) {
      const current = await tx.inventoryOverride.findUnique({ where: { variantId: line.variantId } });
      if (current) {
        await tx.inventoryOverride.update({ where: { variantId: line.variantId }, data: { stock: current.stock + line.quantity } });
      }
    }
  });
  await audit(user.id, "order.cancel", "order", id);
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function recordRefundAction(formData: FormData) {
  const user = await requirePermission("payments.refund");
  const id = String(formData.get("id") ?? "");
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) redirect("/admin/payments");
  const amount = Number(formData.get("amountCents"));
  if (!Number.isInteger(amount) || amount < 1 || amount > order.totalCents) bounce(`/admin/orders/${id}`, "refund");
  await prisma.refundRecord.create({
    data: {
      orderId: id,
      amountCents: amount,
      reason: String(formData.get("reason") ?? "").slice(0, 500),
      status: "recorded_not_processed",
    },
  });
  await audit(user.id, "refund.record", "order", id, "no money moved");
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function saveOrderNoteAction(formData: FormData) {
  const user = await requirePermission("orders.update");
  const id = String(formData.get("id") ?? "");
  await prisma.order.update({
    where: { id },
    data: { fulfilmentNote: String(formData.get("fulfilmentNote") ?? "").slice(0, 500) },
  });
  await audit(user.id, "order.note", "order", id);
  redirect(`/admin/orders/${id}?saved=1`);
}

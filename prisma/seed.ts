import { BRANDS } from "../src/lib/brands";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { mkdir } from "fs/promises";

const prisma = new PrismaClient();
const PASSWORD = "DemoHouse!2026";

async function main() {
  await mkdir("data/uploads", { recursive: true });
  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  async function user(input: {
    email: string;
    firstName: string;
    lastName: string;
    role?: string;
    staffRole?: string | null;
    birthMonth?: number;
    birthDay?: number;
  }) {
    return prisma.user.upsert({
      where: { email: input.email },
      update: {},
      create: {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        role: input.role ?? "customer",
        staffRole: input.staffRole ?? null,
        marketingOptIn: false,
        birthMonth: input.birthMonth,
        birthDay: input.birthDay,
      },
    });
  }

  const customer = await user({
    email: "customer@demo.herbrands.test",
    firstName: "Demo",
    lastName: "Customer",
    birthMonth: new Date().getMonth() + 1,
    birthDay: new Date().getDate(),
  });
  const ambassadorUser = await user({
    email: "ambassador@demo.herbrands.test",
    firstName: "Demo",
    lastName: "Ambassador",
  });
  await user({
    email: "ambassador.pending@demo.herbrands.test",
    firstName: "Pending",
    lastName: "Ambassador",
  });
  const supplierUser = await user({
    email: "supplier@demo.herbrands.test",
    firstName: "Demo",
    lastName: "Supplier",
  });
  await user({
    email: "supplier.pending@demo.herbrands.test",
    firstName: "Pending",
    lastName: "Supplier",
  });
  await user({ email: "admin@demo.herbrands.test", firstName: "Demo", lastName: "Owner", role: "staff", staffRole: "owner" });
  await user({ email: "merch@demo.herbrands.test", firstName: "Demo", lastName: "Merchandiser", role: "staff", staffRole: "merchandiser" });
  await user({ email: "support@demo.herbrands.test", firstName: "Demo", lastName: "Support", role: "staff", staffRole: "support" });
  await user({ email: "finance@demo.herbrands.test", firstName: "Demo", lastName: "Finance", role: "staff", staffRole: "finance" });

  const pendingAmbassador = await prisma.user.findUnique({ where: { email: "ambassador.pending@demo.herbrands.test" } });
  const pendingSupplier = await prisma.user.findUnique({ where: { email: "supplier.pending@demo.herbrands.test" } });

  await prisma.membership.upsert({
    where: { userId: customer.id },
    update: {},
    create: { userId: customer.id, memberNumber: "HB-M-1001", referralCode: "HERDEMO" },
  });
  const membership = await prisma.membership.findUnique({ where: { userId: customer.id } });
  if (membership) {
    const opening = await prisma.pointsLedger.findFirst({ where: { membershipId: membership.id, reason: "demo-opening-balance" } });
    if (!opening) {
      await prisma.pointsLedger.create({
        data: {
          membershipId: membership.id,
          delta: 120,
          reason: "demo-opening-balance",
          status: "available",
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 700),
        },
      });
    }
  }

  await prisma.ambassador.upsert({
    where: { userId: ambassadorUser.id },
    update: {},
    create: {
      userId: ambassadorUser.id,
      status: "approved",
      code: "HERDEMO",
      displayName: "Demo Ambassador",
      motivation: "Demonstration profile. Commission stays pending until a payment provider confirms a sale.",
      reviewedAt: new Date(),
    },
  });
  if (pendingAmbassador) {
    await prisma.ambassador.upsert({
      where: { userId: pendingAmbassador.id },
      update: {},
      create: {
        userId: pendingAmbassador.id,
        status: "pending",
        code: "HERWAIT",
        displayName: "Pending Ambassador",
        motivation: "Demonstration application waiting for an owner to approve it.",
      },
    });
  }

  await prisma.supplier.upsert({
    where: { userId: supplierUser.id },
    update: {},
    create: {
      userId: supplierUser.id,
      status: "approved",
      businessName: "Demo Atelier Supplies",
      registrationNo: "[registration number]",
      contactName: "Demo Supplier",
      phone: "0820000000",
      email: "supplier@demo.herbrands.test",
      catalogueNotes: "Demonstration catalogue notes. Not a real supplier list.",
      pricingNotes: "Demonstration pricing notes. Not a quote.",
      reviewedAt: new Date(),
      addressJson: JSON.stringify({ city: "Johannesburg", province: "Gauteng", postalCode: "2000" }),
    },
  });
  if (pendingSupplier) {
    await prisma.supplier.upsert({
      where: { userId: pendingSupplier.id },
      update: {},
      create: {
        userId: pendingSupplier.id,
        status: "pending",
        businessName: "Demo Pending Studio",
        contactName: "Pending Supplier",
        phone: "0820000001",
        email: "supplier.pending@demo.herbrands.test",
        catalogueNotes: "Waiting for approval.",
        pricingNotes: "",
      },
    });
  }

  for (const brand of BRANDS) {
    await prisma.brandSetting.upsert({
      where: { slug: brand.slug },
      update: {},
      create: { slug: brand.slug, status: brand.defaultStatus },
    });
  }

  if ((await prisma.packagingOption.count()) === 0) {
    await prisma.packagingOption.createMany({
      data: [
        { name: "Petite", scope: "single", minItems: 1, maxItems: 2, priceCents: 4500, sortOrder: 1 },
        { name: "Classic", scope: "single", minItems: 3, maxItems: 5, priceCents: 7500, sortOrder: 2 },
        { name: "Grande", scope: "single", minItems: 6, maxItems: 10, priceCents: 12000, sortOrder: 3 },
        { name: "Signature Petite", scope: "signature", minItems: 1, maxItems: 2, priceCents: 6500, sortOrder: 4 },
        { name: "Signature Classic", scope: "signature", minItems: 3, maxItems: 5, priceCents: 9500, sortOrder: 5 },
        { name: "Signature Grande", scope: "signature", minItems: 6, maxItems: 10, priceCents: 14000, sortOrder: 6 },
      ],
    });
  }

  await prisma.shopConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      deliveryFeeCents: 8500,
      freeDeliveryOverCents: 75000,
      courierName: "",
      deliveryNote: "Nationwide South African delivery is planned. No courier is connected, so nothing is booked.",
    },
  });
  await prisma.rewardRules.upsert({ where: { id: "default" }, update: { cashRedeemable: false }, create: { id: "default", cashRedeemable: false } });
  await prisma.commissionRule.upsert({ where: { id: "default" }, update: {}, create: { id: "default", rateBps: 1000, active: true } });

  await prisma.discountCode.upsert({
    where: { code: "DEMO10" },
    update: {},
    create: { code: "DEMO10", type: "percent", value: 10, demo: true, source: "seed", active: true },
  });

  if ((await prisma.rewardOffer.count()) === 0) {
    await prisma.rewardOffer.createMany({
      data: [
        {
          name: "Demo 10% reward",
          kind: "discount",
          pointsCost: 100,
          description: "A demonstration 10% discount code. It is not cash and cannot be paid out.",
          discountType: "percent",
          discountValue: 10,
        },
        {
          name: "Demo R50 reward",
          kind: "discount",
          pointsCost: 250,
          description: "A demonstration R50 discount off products. It is not cash and cannot be paid out.",
          discountType: "fixed",
          discountValue: 5000,
        },
      ],
    });
  }

  const cms = [
    ["announcement", "Demonstration", "Glossed by Her is open. This catalogue is a demonstration. Payments are not connected."],
    ["hero_kicker", "A house of her own", "South Africa"],
    ["hero_title", "Dream • Create • Grow.", "Dream • Create • Grow."],
    [
      "hero_body",
      "Welcome",
      "A multi-brand house for beauty, scent, colour and the small rituals of a day. Glossed by Her is open. The other houses are on their way.",
    ],
    [
      "about_intro",
      "The house",
      "HER BRANDS (PTY) LTD is being built as one shopping house for several brands, with a single basket and a path toward an iOS and Android app later. Glossed by Her is the only house open in this demonstration.",
    ],
  ] as const;
  for (const [key, title, body] of cms) {
    await prisma.cmsBlock.upsert({ where: { key }, update: {}, create: { key, title, body } });
  }

  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.create({
      data: {
        audience: "ambassador",
        title: "Commission stays pending",
        body: "This is a demonstration portal. A sale is recorded against your code, and the commission is calculated, but it stays pending until a payment provider confirms the order. None is connected.",
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

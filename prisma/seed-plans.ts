import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding subscription plans...");

  // Create Free Plan
  const freePlan = await prisma.subscriptionPlan.upsert({
    where: { slug: "free" },
    update: {},
    create: {
      name: "Free",
      slug: "free",
      description: "Access to all barbershops",
      features: [
        "Browse all barbershops",
        "Book appointments",
        "Rate and review",
        "Save favorites",
      ],
      price: 0,
      interval: "MONTHLY",
      serviceDiscount: 0,
      maxMonthlyDiscount: 0,
      homeServiceDiscount: 0,
      priorityBooking: false,
      freeHomeService: false,
      monthlyCredits: 0,
      isFree: true,
      isPopular: false,
      isActive: true,
      order: 0,
    },
  });

  console.log("Created Free plan:", freePlan.id);

  // Create Trimio Exclusive Plan
  // NOTE: You need to create a product and price in Stripe Dashboard first
  // and add the IDs here
  const exclusivePlan = await prisma.subscriptionPlan.upsert({
    where: { slug: "trimio-exclusive" },
    update: {},
    create: {
      name: "Trimio Exclusive",
      slug: "trimio-exclusive",
      description: "Maximum savings on every cut",
      features: [
        "10% off on all services",
        "Up to R$10 cashback/month",
        "15% off home service fees",
        "Priority booking",
        "Exclusive member promotions",
        "Virtual membership card",
      ],
      price: 4.9,
      interval: "MONTHLY",
      serviceDiscount: 10,
      maxMonthlyDiscount: 10,
      homeServiceDiscount: 15,
      priorityBooking: true,
      freeHomeService: false,
      monthlyCredits: 0,
      isFree: false,
      isPopular: true,
      isActive: true,
      order: 1,
      // TODO: Add your Stripe IDs after creating them in Stripe Dashboard
      // stripePriceId: "price_xxx",
      // stripeProductId: "prod_xxx",
    },
  });

  console.log("Created Trimio Exclusive plan:", exclusivePlan.id);

  // Create benefits for Exclusive plan
  const benefits = [
    {
      title: "10% Discount",
      description: "On all services at participating barbershops",
      icon: "percent",
      order: 0,
    },
    {
      title: "Up to R$10 Cashback",
      description: "Monthly discount cap ensures great value",
      icon: "wallet",
      order: 1,
    },
    {
      title: "Priority Booking",
      description: "Get first access to popular time slots",
      icon: "calendar",
      order: 2,
    },
    {
      title: "Home Service Discount",
      description: "15% off home service fees",
      icon: "home",
      order: 3,
    },
    {
      title: "Exclusive Promotions",
      description: "Member-only deals and offers",
      icon: "star",
      order: 4,
    },
    {
      title: "Virtual Membership Card",
      description: "Show your card at barbershops",
      icon: "card",
      order: 5,
    },
  ];

  for (const benefit of benefits) {
    await prisma.subscriptionBenefit.upsert({
      where: {
        id: `${exclusivePlan.id}-${benefit.order}`,
      },
      update: benefit,
      create: {
        id: `${exclusivePlan.id}-${benefit.order}`,
        planId: exclusivePlan.id,
        ...benefit,
      },
    });
  }

  console.log("Created benefits for Exclusive plan");
  console.log("\nSeeding complete!");
  console.log("\n⚠️  IMPORTANT: Don't forget to:");
  console.log("1. Create a product in Stripe Dashboard for 'Trimio Exclusive'");
  console.log("2. Create a recurring price of R$4.90/month");
  console.log("3. Update the plan with stripePriceId and stripeProductId");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

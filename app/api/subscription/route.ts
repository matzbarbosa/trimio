import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
      include: {
        plan: true,
        invoices: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!subscription) {
      const freePlan = await prisma.subscriptionPlan.findFirst({
        where: { isFree: true },
      });

      return NextResponse.json({
        subscription: null,
        plan: freePlan,
        isSubscribed: false,
      });
    }

    const now = new Date();
    const resetDate = subscription.monthlyDiscountResetAt;
    const shouldResetDiscount =
      !resetDate ||
      resetDate.getMonth() !== now.getMonth() ||
      resetDate.getFullYear() !== now.getFullYear();

    if (shouldResetDiscount) {
      const updated = await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          monthlyDiscountUsed: 0,
          monthlyDiscountResetAt: now,
        },
        include: { plan: true },
      });
      subscription.monthlyDiscountUsed = updated.monthlyDiscountUsed;
    }

    return NextResponse.json({
      subscription,
      plan: subscription.plan,
      isSubscribed: subscription.status === "ACTIVE",
    });
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscription" },
      { status: 500 },
    );
  }
}

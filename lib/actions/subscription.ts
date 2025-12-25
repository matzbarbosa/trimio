"use server";

import type {
  Subscription,
  SubscriptionInvoice,
  SubscriptionPlan,
} from "@/generated/prisma/client";
import {
  actionClient,
  ActionError,
  authActionClient,
  ERROR_MESSAGES,
  NotFoundError,
  PaymentError,
} from "@/lib/action-client";
import { prisma } from "@/lib/prisma";
import {
  cancelSubscription,
  createBillingPortalSession,
  createCheckoutSession,
  createStripeCustomer,
  reactivateSubscription,
} from "@/lib/stripe";
import {
  checkoutSchema,
  manageSubscriptionSchema,
} from "@/lib/validations/subscription";

// Helper function to convert Decimal fields to numbers
function serializePlan(plan: SubscriptionPlan | null | undefined) {
  if (!plan) return null;
  return {
    ...plan,
    price: plan.price ? Number(plan.price) : 0,
    originalPrice: plan.originalPrice ? Number(plan.originalPrice) : null,
    maxMonthlyDiscount: plan.maxMonthlyDiscount
      ? Number(plan.maxMonthlyDiscount)
      : 0,
    monthlyCredits: plan.monthlyCredits ? Number(plan.monthlyCredits) : 0,
  };
}

type SubscriptionWithRelations = Subscription & {
  plan: SubscriptionPlan;
  invoices: SubscriptionInvoice[];
};

function serializeSubscription(
  subscription: SubscriptionWithRelations | null | undefined,
) {
  if (!subscription) return null;
  return {
    ...subscription,
    totalSavings: subscription.totalSavings
      ? Number(subscription.totalSavings)
      : 0,
    monthlyDiscountUsed: subscription.monthlyDiscountUsed
      ? Number(subscription.monthlyDiscountUsed)
      : 0,
    plan: serializePlan(subscription.plan),
    invoices: subscription.invoices.map((invoice) => ({
      ...invoice,
      amount: invoice.amount ? Number(invoice.amount) : 0,
    })),
  };
}

// ==========================================
// GET SUBSCRIPTION PLANS (Public)
// ==========================================

export const getSubscriptionPlans = actionClient.action(async () => {
  const plans = await prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    include: {
      benefits: {
        orderBy: { order: "asc" },
      },
    },
  });

  return { plans: plans.map(serializePlan) };
});

// ==========================================
// GET USER SUBSCRIPTION (Protected)
// ==========================================

export const getUserSubscription = authActionClient.action(async ({ ctx }) => {
  const subscription = await prisma.subscription.findUnique({
    where: { userId: ctx.userId },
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

    return {
      subscription: null,
      plan: serializePlan(freePlan),
      isSubscribed: false,
    };
  }

  // Check if monthly discount should be reset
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
    });
    subscription.monthlyDiscountUsed = updated.monthlyDiscountUsed;
  }

  return {
    subscription: serializeSubscription(subscription),
    plan: serializePlan(subscription.plan),
    isSubscribed: subscription.status === "ACTIVE",
  };
});

// ==========================================
// CREATE CHECKOUT SESSION (Protected)
// ==========================================

export const createSubscriptionCheckout = authActionClient
  .schema(checkoutSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { planId } = parsedInput;

    // Find the plan
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new NotFoundError(ERROR_MESSAGES.PLAN_NOT_FOUND);
    }

    if (!plan.stripePriceId) {
      throw new ActionError(ERROR_MESSAGES.PLAN_INVALID, "INVALID_PLAN");
    }

    if (plan.isFree) {
      throw new ActionError(
        "Não é possível fazer checkout de um plano gratuito",
        "FREE_PLAN_CHECKOUT",
      );
    }

    // Check for existing subscription
    const existingSubscription = await prisma.subscription.findUnique({
      where: { userId: ctx.userId },
    });

    let stripeCustomerId = existingSubscription?.stripeCustomerId;

    // Create Stripe customer if not exists
    if (!stripeCustomerId) {
      try {
        const customer = await createStripeCustomer(
          ctx.user.email,
          ctx.user.name,
        );
        stripeCustomerId = customer.id;

        // Store Stripe customer in our database
        await prisma.stripeCustomer.upsert({
          where: { userId: ctx.userId },
          create: {
            userId: ctx.userId,
            stripeCustomerId: customer.id,
            email: ctx.user.email,
            name: ctx.user.name,
          },
          update: {
            stripeCustomerId: customer.id,
            email: ctx.user.email,
            name: ctx.user.name,
          },
        });
      } catch (error) {
        console.error("Error creating Stripe customer:", error);
        throw new PaymentError(
          "Falha ao criar cliente no sistema de pagamentos",
        );
      }
    }

    // Create checkout session
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    try {
      const checkoutSession = await createCheckoutSession({
        customerId: stripeCustomerId,
        priceId: plan.stripePriceId,
        userId: ctx.userId,
        successUrl: `${baseUrl}/profile/subscription?success=true`,
        cancelUrl: `${baseUrl}/profile/subscription?canceled=true`,
      });

      if (!checkoutSession.url) {
        throw new PaymentError(ERROR_MESSAGES.CHECKOUT_FAILED);
      }

      return { url: checkoutSession.url };
    } catch (error) {
      console.error("Error creating checkout session:", error);
      throw new PaymentError(ERROR_MESSAGES.CHECKOUT_FAILED);
    }
  });

// ==========================================
// MANAGE SUBSCRIPTION (Cancel/Reactivate)
// ==========================================

export const manageSubscription = authActionClient
  .schema(manageSubscriptionSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { action } = parsedInput;

    const subscription = await prisma.subscription.findUnique({
      where: { userId: ctx.userId },
    });

    if (!subscription || !subscription.stripeSubscriptionId) {
      throw new NotFoundError(ERROR_MESSAGES.SUBSCRIPTION_NOT_FOUND);
    }

    if (action === "cancel") {
      try {
        await cancelSubscription(subscription.stripeSubscriptionId);

        await prisma.subscription.update({
          where: { id: subscription.id },
          data: {
            cancelAtPeriodEnd: true,
            cancelledAt: new Date(),
          },
        });

        return {
          success: true,
          message:
            "Sua assinatura será cancelada ao final do período de cobrança",
          cancelAtPeriodEnd: true,
        };
      } catch (error) {
        console.error("Error canceling subscription:", error);
        throw new PaymentError(ERROR_MESSAGES.CANCEL_FAILED);
      }
    } else if (action === "reactivate") {
      try {
        await reactivateSubscription(subscription.stripeSubscriptionId);

        await prisma.subscription.update({
          where: { id: subscription.id },
          data: {
            cancelAtPeriodEnd: false,
            cancelledAt: null,
          },
        });

        return {
          success: true,
          message: "Sua assinatura foi reativada com sucesso!",
          cancelAtPeriodEnd: false,
        };
      } catch (error) {
        console.error("Error reactivating subscription:", error);
        throw new PaymentError(ERROR_MESSAGES.REACTIVATE_FAILED);
      }
    }

    throw new ActionError("Ação inválida", "INVALID_ACTION");
  });

// ==========================================
// OPEN BILLING PORTAL (Protected)
// ==========================================

export const openBillingPortal = authActionClient.action(async ({ ctx }) => {
  const subscription = await prisma.subscription.findUnique({
    where: { userId: ctx.userId },
  });

  if (!subscription?.stripeCustomerId) {
    throw new NotFoundError("Nenhuma conta de cobrança encontrada");
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const portalSession = await createBillingPortalSession({
      customerId: subscription.stripeCustomerId,
      returnUrl: `${baseUrl}/profile/subscription`,
    });

    if (!portalSession.url) {
      throw new PaymentError(ERROR_MESSAGES.PORTAL_FAILED);
    }

    return { url: portalSession.url };
  } catch (error) {
    console.error("Error creating portal session:", error);
    throw new PaymentError(ERROR_MESSAGES.PORTAL_FAILED);
  }
});

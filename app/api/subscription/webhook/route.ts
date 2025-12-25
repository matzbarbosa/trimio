import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";

import type { StripeEventType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { stripe, STRIPE_WEBHOOK_SECRET } from "@/lib/stripe";

// Map Stripe event types to our enum
function mapStripeEventType(stripeType: string): StripeEventType {
  const typeMap: Record<string, StripeEventType> = {
    "checkout.session.completed": "CHECKOUT_SESSION_COMPLETED",
    "customer.created": "CUSTOMER_CREATED",
    "customer.updated": "CUSTOMER_UPDATED",
    "customer.deleted": "CUSTOMER_DELETED",
    "customer.subscription.created": "SUBSCRIPTION_CREATED",
    "customer.subscription.updated": "SUBSCRIPTION_UPDATED",
    "customer.subscription.deleted": "SUBSCRIPTION_DELETED",
    "customer.subscription.paused": "SUBSCRIPTION_PAUSED",
    "customer.subscription.resumed": "SUBSCRIPTION_RESUMED",
    "invoice.created": "INVOICE_CREATED",
    "invoice.paid": "INVOICE_PAID",
    "invoice.payment_failed": "INVOICE_PAYMENT_FAILED",
    "invoice.finalized": "INVOICE_FINALIZED",
    "payment_intent.succeeded": "PAYMENT_INTENT_SUCCEEDED",
    "payment_intent.payment_failed": "PAYMENT_INTENT_FAILED",
    "payment_intent.canceled": "PAYMENT_INTENT_CANCELED",
    "charge.succeeded": "CHARGE_SUCCEEDED",
    "charge.failed": "CHARGE_FAILED",
    "charge.refunded": "CHARGE_REFUNDED",
    "refund.created": "REFUND_CREATED",
    "charge.dispute.created": "DISPUTE_CREATED",
    "charge.dispute.closed": "DISPUTE_CLOSED",
  };
  return typeMap[stripeType] || "OTHER";
}

// Store Stripe event for tracking
async function storeStripeEvent(
  event: Stripe.Event,
  userId?: string,
  additionalData?: {
    subscriptionId?: string;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    stripeInvoiceId?: string;
    stripePaymentIntentId?: string;
    stripeChargeId?: string;
    amountTotal?: number;
    amountPaid?: number;
    currency?: string;
  },
) {
  try {
    await prisma.stripeEvent.upsert({
      where: { stripeEventId: event.id },
      create: {
        stripeEventId: event.id,
        type: mapStripeEventType(event.type),
        status: "PENDING",
        userId,
        rawData: event.data.object as object,
        ...additionalData,
      },
      update: {
        status: "PROCESSED",
        processedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Error storing Stripe event:", error);
  }
}

// Mark event as processed
async function markEventProcessed(eventId: string) {
  try {
    await prisma.stripeEvent.update({
      where: { stripeEventId: eventId },
      data: {
        status: "PROCESSED",
        processedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Error marking event as processed:", error);
  }
}

// Mark event as failed
async function markEventFailed(eventId: string, errorMessage: string) {
  try {
    await prisma.stripeEvent.update({
      where: { stripeEventId: eventId },
      data: {
        status: "FAILED",
        errorMessage,
        retryCount: { increment: 1 },
      },
    });
  } catch (error) {
    console.error("Error marking event as failed:", error);
  }
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature || !STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Missing signature or webhook secret" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Check for duplicate events (idempotency)
  const existingEvent = await prisma.stripeEvent.findUnique({
    where: { stripeEventId: event.id },
  });

  if (existingEvent?.status === "PROCESSED") {
    console.log(`Event ${event.id} already processed, skipping`);
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await storeStripeEvent(event, session.metadata?.userId, {
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          amountTotal: session.amount_total || undefined,
          currency: session.currency || undefined,
        });
        await handleCheckoutCompleted(session);
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await storeStripeEvent(event, subscription.metadata?.userId, {
          stripeCustomerId: subscription.customer as string,
          stripeSubscriptionId: subscription.id,
        });
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await storeStripeEvent(event, subscription.metadata?.userId, {
          stripeCustomerId: subscription.customer as string,
          stripeSubscriptionId: subscription.id,
        });
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        await storeStripeEvent(event, undefined, {
          stripeCustomerId: invoice.customer as string,
          stripeSubscriptionId: invoice.subscription as string,
          stripeInvoiceId: invoice.id,
          amountPaid: invoice.amount_paid,
          currency: invoice.currency,
        });
        await handleInvoicePaid(invoice);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await storeStripeEvent(event, undefined, {
          stripeCustomerId: invoice.customer as string,
          stripeSubscriptionId: invoice.subscription as string,
          stripeInvoiceId: invoice.id,
          amountTotal: invoice.amount_due,
          currency: invoice.currency,
        });
        await handleInvoicePaymentFailed(invoice);
        break;
      }

      case "charge.succeeded":
      case "charge.failed":
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        await storeStripeEvent(event, undefined, {
          stripeCustomerId: charge.customer as string,
          stripeChargeId: charge.id,
          stripePaymentIntentId: charge.payment_intent as string,
          amountTotal: charge.amount,
          amountPaid: charge.amount_captured,
          currency: charge.currency,
        });
        await handleChargeEvent(charge, event.type);
        break;
      }

      case "payment_intent.succeeded":
      case "payment_intent.payment_failed":
      case "payment_intent.canceled": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await storeStripeEvent(event, undefined, {
          stripeCustomerId: paymentIntent.customer as string,
          stripePaymentIntentId: paymentIntent.id,
          amountTotal: paymentIntent.amount,
          amountPaid: paymentIntent.amount_received,
          currency: paymentIntent.currency,
        });
        await handlePaymentIntentEvent(paymentIntent, event.type);
        break;
      }

      default:
        // Store unhandled events for tracking
        await storeStripeEvent(event);
        console.log(`Unhandled event type: ${event.type}`);
    }

    await markEventProcessed(event.id);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    await markEventFailed(
      event.id,
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!userId) {
    console.error("No userId in checkout session metadata");
    return;
  }

  const stripeSubscription =
    await stripe.subscriptions.retrieve(subscriptionId);
  const priceId = stripeSubscription.items.data[0]?.price.id;

  const plan = await prisma.subscriptionPlan.findFirst({
    where: { stripePriceId: priceId },
  });

  if (!plan) {
    console.error("No plan found for price:", priceId);
    return;
  }

  await prisma.subscription.upsert({
    where: { userId },
    create: {
      userId,
      planId: plan.id,
      status: "ACTIVE",
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      currentPeriodStart: new Date(
        stripeSubscription.current_period_start * 1000,
      ),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      monthlyDiscountResetAt: new Date(),
    },
    update: {
      planId: plan.id,
      status: "ACTIVE",
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      currentPeriodStart: new Date(
        stripeSubscription.current_period_start * 1000,
      ),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      cancelAtPeriodEnd: false,
      cancelledAt: null,
    },
  });
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const dbSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!dbSubscription) return;

  const priceId = subscription.items.data[0]?.price.id;
  const plan = await prisma.subscriptionPlan.findFirst({
    where: { stripePriceId: priceId },
  });

  const statusMap: Record<string, string> = {
    active: "ACTIVE",
    canceled: "CANCELLED",
    past_due: "PAUSED",
    trialing: "TRIAL",
    unpaid: "PAUSED",
  };

  await prisma.subscription.update({
    where: { id: dbSubscription.id },
    data: {
      planId: plan?.id || dbSubscription.planId,
      status: (statusMap[subscription.status] || "ACTIVE") as
        | "ACTIVE"
        | "CANCELLED"
        | "PAUSED"
        | "TRIAL",
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
  });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const dbSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!dbSubscription) return;

  await prisma.subscription.update({
    where: { id: dbSubscription.id },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
    },
  });
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return;

  const dbSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: invoice.subscription as string },
  });

  if (!dbSubscription) return;

  await prisma.subscriptionInvoice.create({
    data: {
      subscriptionId: dbSubscription.id,
      amount: (invoice.amount_paid || 0) / 100,
      currency: invoice.currency.toUpperCase(),
      status: "COMPLETED",
      paidAt: invoice.status_transitions?.paid_at
        ? new Date(invoice.status_transitions.paid_at * 1000)
        : new Date(),
      dueDate: invoice.due_date
        ? new Date(invoice.due_date * 1000)
        : new Date(),
      externalId: invoice.id,
      invoiceUrl: invoice.hosted_invoice_url || null,
    },
  });

  await prisma.subscription.update({
    where: { id: dbSubscription.id },
    data: {
      lastPaymentAt: new Date(),
      status: "ACTIVE",
    },
  });
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return;

  const dbSubscription = await prisma.subscription.findFirst({
    where: { stripeSubscriptionId: invoice.subscription as string },
  });

  if (!dbSubscription) return;

  await prisma.subscriptionInvoice.create({
    data: {
      subscriptionId: dbSubscription.id,
      amount: (invoice.amount_due || 0) / 100,
      currency: invoice.currency.toUpperCase(),
      status: "FAILED",
      dueDate: invoice.due_date
        ? new Date(invoice.due_date * 1000)
        : new Date(),
      externalId: invoice.id,
    },
  });
}

// Handle charge events for tracking
async function handleChargeEvent(charge: Stripe.Charge, eventType: string) {
  const statusMap: Record<string, "PENDING" | "SUCCEEDED" | "FAILED"> = {
    "charge.succeeded": "SUCCEEDED",
    "charge.failed": "FAILED",
    "charge.refunded": "SUCCEEDED",
  };

  const paymentMethod = charge.payment_method_details;
  const cardDetails = paymentMethod?.card;

  try {
    await prisma.stripeCharge.upsert({
      where: { stripeChargeId: charge.id },
      create: {
        stripeChargeId: charge.id,
        stripeCustomerId: charge.customer as string,
        paymentIntentId: charge.payment_intent as string,
        amount: charge.amount,
        amountRefunded: charge.amount_refunded,
        currency: charge.currency,
        status: statusMap[eventType] || "PENDING",
        paymentMethodType: paymentMethod?.type,
        cardBrand: cardDetails?.brand,
        cardLast4: cardDetails?.last4,
        cardExpMonth: cardDetails?.exp_month,
        cardExpYear: cardDetails?.exp_year,
        receiptEmail: charge.receipt_email,
        receiptUrl: charge.receipt_url,
        failureCode: charge.failure_code,
        failureMessage: charge.failure_message,
        disputed: charge.disputed,
        refunded: charge.refunded,
        description: charge.description,
        metadata: charge.metadata as object,
      },
      update: {
        status: statusMap[eventType] || "PENDING",
        amountRefunded: charge.amount_refunded,
        disputed: charge.disputed,
        refunded: charge.refunded,
      },
    });
  } catch (error) {
    console.error("Error storing charge:", error);
  }
}

// Handle payment intent events for tracking
async function handlePaymentIntentEvent(
  paymentIntent: Stripe.PaymentIntent,
  eventType: string,
) {
  const statusMap: Record<string, "SUCCEEDED" | "CANCELED" | "PROCESSING"> = {
    "payment_intent.succeeded": "SUCCEEDED",
    "payment_intent.payment_failed": "PROCESSING",
    "payment_intent.canceled": "CANCELED",
  };

  try {
    await prisma.stripePaymentIntent.upsert({
      where: { stripePaymentIntentId: paymentIntent.id },
      create: {
        stripePaymentIntentId: paymentIntent.id,
        stripeCustomerId: paymentIntent.customer as string,
        amount: paymentIntent.amount,
        amountReceived: paymentIntent.amount_received,
        currency: paymentIntent.currency,
        status: statusMap[eventType] || "PROCESSING",
        description: paymentIntent.description,
        paymentMethodId: paymentIntent.payment_method as string,
        metadata: paymentIntent.metadata as object,
        canceledAt: paymentIntent.canceled_at
          ? new Date(paymentIntent.canceled_at * 1000)
          : null,
        cancellationReason: paymentIntent.cancellation_reason,
      },
      update: {
        status: statusMap[eventType] || "PROCESSING",
        amountReceived: paymentIntent.amount_received,
        canceledAt: paymentIntent.canceled_at
          ? new Date(paymentIntent.canceled_at * 1000)
          : null,
        cancellationReason: paymentIntent.cancellation_reason,
      },
    });
  } catch (error) {
    console.error("Error storing payment intent:", error);
  }
}

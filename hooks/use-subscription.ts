"use client";

import { useCallback,useEffect, useState } from "react";

import {
  createSubscriptionCheckout,
  getUserSubscription,
  manageSubscription,
  openBillingPortal as openBillingPortalAction,
} from "@/lib/actions/subscription";

interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  features: string[];
  price: number;
  originalPrice: number | null;
  serviceDiscount: number;
  maxMonthlyDiscount: number;
  homeServiceDiscount: number;
  priorityBooking: boolean;
  freeHomeService: boolean;
  isFree: boolean;
  isPopular: boolean;
  stripePriceId: string | null;
}

interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: "ACTIVE" | "CANCELLED" | "EXPIRED" | "PAUSED" | "TRIAL";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  totalSavings: number;
  monthlyDiscountUsed: number;
  bookingsWithDiscount: number;
  plan: SubscriptionPlan;
  invoices: SubscriptionInvoice[];
}

interface SubscriptionInvoice {
  id: string;
  amount: number;
  currency: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  paidAt: string | null;
  dueDate: string;
  invoiceUrl: string | null;
}

interface UseSubscriptionReturn {
  subscription: Subscription | null;
  plan: SubscriptionPlan | null;
  isSubscribed: boolean;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  subscribe: (planId: string) => Promise<{ success: boolean; error?: string }>;
  cancel: () => Promise<{ success: boolean; error?: string }>;
  reactivate: () => Promise<{ success: boolean; error?: string }>;
  openBillingPortal: () => Promise<{ success: boolean; error?: string }>;
}

export function useSubscription(): UseSubscriptionReturn {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscription = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await getUserSubscription();

      if (result?.serverError) {
        throw new Error(result.serverError);
      }

      if (result?.data) {
        setSubscription(result.data.subscription as Subscription | null);
        setPlan(result.data.plan as SubscriptionPlan | null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const subscribe = async (planId: string) => {
    try {
      setError(null);
      const result = await createSubscriptionCheckout({ planId });

      if (result?.serverError) {
        setError(result.serverError);
        return { success: false, error: result.serverError };
      }

      if (result?.validationErrors) {
        const errorMessage = Object.values(result.validationErrors)
          .flat()
          .join(", ");
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      if (result?.data?.url) {
        window.location.href = result.data.url;
        return { success: true };
      }

      return { success: false, error: "Falha ao criar sessão de pagamento" };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const cancel = async () => {
    try {
      setError(null);
      const result = await manageSubscription({ action: "cancel" });

      if (result?.serverError) {
        setError(result.serverError);
        return { success: false, error: result.serverError };
      }

      if (result?.validationErrors) {
        const errorMessage = Object.values(result.validationErrors)
          .flat()
          .join(", ");
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      await fetchSubscription();
      return { success: true };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const reactivate = async () => {
    try {
      setError(null);
      const result = await manageSubscription({ action: "reactivate" });

      if (result?.serverError) {
        setError(result.serverError);
        return { success: false, error: result.serverError };
      }

      if (result?.validationErrors) {
        const errorMessage = Object.values(result.validationErrors)
          .flat()
          .join(", ");
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }

      await fetchSubscription();
      return { success: true };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const openBillingPortal = async () => {
    try {
      setError(null);
      const result = await openBillingPortalAction();

      if (result?.serverError) {
        setError(result.serverError);
        return { success: false, error: result.serverError };
      }

      if (result?.data?.url) {
        window.location.href = result.data.url;
        return { success: true };
      }

      return { success: false, error: "Falha ao abrir portal de cobrança" };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro desconhecido";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  return {
    subscription,
    plan,
    isSubscribed:
      subscription?.status === "ACTIVE" && !subscription?.plan?.isFree,
    isLoading,
    error,
    refetch: fetchSubscription,
    subscribe,
    cancel,
    reactivate,
    openBillingPortal,
  };
}

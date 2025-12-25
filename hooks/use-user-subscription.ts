"use client";

import { useEffect, useState } from "react";

import { getUserSubscription } from "@/lib/actions/subscription";

interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  price: number;
  serviceDiscount: number;
  maxMonthlyDiscount: number;
  isFree: boolean;
}

interface UserSubscription {
  id: string;
  status: "ACTIVE" | "CANCELLED" | "EXPIRED" | "PAUSED" | "TRIAL";
  plan: SubscriptionPlan;
  totalSavings: number;
  monthlyDiscountUsed: number;
  bookingsWithDiscount: number;
  cancelAtPeriodEnd: boolean;
}

interface UseUserSubscriptionReturn {
  subscription: UserSubscription | null;
  isSubscribed: boolean;
  isLoading: boolean;
}

let cachedSubscription: UserSubscription | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 60000; // 1 minute

export function useUserSubscription(): UseUserSubscriptionReturn {
  const [subscription, setSubscription] = useState<UserSubscription | null>(
    cachedSubscription,
  );
  const [isLoading, setIsLoading] = useState(!cachedSubscription);

  useEffect(() => {
    const now = Date.now();
    if (cachedSubscription && now - cacheTimestamp < CACHE_DURATION) {
      setSubscription(cachedSubscription);
      setIsLoading(false);
      return;
    }

    async function fetchSubscription() {
      try {
        const result = await getUserSubscription();

        if (result?.serverError) {
          console.error("Failed to fetch subscription:", result.serverError);
          setSubscription(null);
          return;
        }

        if (result?.data?.subscription) {
          const data = result.data.subscription;
          if (!data.plan) {
            console.error("Subscription plan not found");
            setSubscription(null);
            return;
          }
          const sub: UserSubscription = {
            id: data.id,
            status: data.status,
            plan: {
              id: data.plan.id,
              name: data.plan.name,
              slug: data.plan.slug,
              price: Number(data.plan.price),
              serviceDiscount: data.plan.serviceDiscount,
              maxMonthlyDiscount: Number(data.plan.maxMonthlyDiscount),
              isFree: data.plan.isFree,
            },
            totalSavings: Number(data.totalSavings),
            monthlyDiscountUsed: Number(data.monthlyDiscountUsed),
            bookingsWithDiscount: data.bookingsWithDiscount,
            cancelAtPeriodEnd: data.cancelAtPeriodEnd,
          };
          cachedSubscription = sub;
          cacheTimestamp = now;
          setSubscription(sub);
        } else {
          setSubscription(null);
        }
      } catch (error) {
        console.error("Failed to fetch subscription:", error);
        setSubscription(null);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSubscription();
  }, []);

  return {
    subscription,
    isSubscribed:
      subscription?.status === "ACTIVE" && !subscription?.plan?.isFree,
    isLoading,
  };
}

export function invalidateSubscriptionCache() {
  cachedSubscription = null;
  cacheTimestamp = 0;
}

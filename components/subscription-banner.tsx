"use client";

import {
  ArrowRight01Icon,
  Crown03Icon,
  Diamond01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SubscriptionInfo {
  id: string;
  plan: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    features: string[];
    price: number;
    originalPrice?: number;
    interval: string;
    serviceDiscount: number;
    maxMonthlyDiscount: number;
    homeServiceDiscount: number;
    priorityBooking: boolean;
    freeHomeService: boolean;
    monthlyCredits: number;
    isPopular: boolean;
    isFree: boolean;
  };
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  totalSavings: number;
  monthlyDiscountUsed: number;
  bookingsWithDiscount: number;
}

interface SubscriptionBannerProps {
  subscription?: SubscriptionInfo | null;
  className?: string;
  onUpgrade?: () => void;
  onManage?: () => void;
}

function getPlanTheme(slug: string) {
  switch (slug) {
    case "club-premium":
      return {
        gradient:
          "bg-gradient-to-br from-purple-600 via-violet-600 to-purple-700",
        icon: Diamond01Icon,
        iconBg: "bg-white/20",
        accentColor: "text-purple-200",
        textColor: "text-white",
        hasSparkles: true,
      };
    case "club-pro":
      return {
        gradient: "bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900",
        icon: Crown03Icon,
        iconBg: "bg-amber-500/20",
        accentColor: "text-amber-400",
        textColor: "text-amber-400",
        hasSparkles: false,
      };
    default:
      return {
        gradient: "bg-gradient-to-br from-zinc-600 via-zinc-500 to-zinc-600",
        icon: SparklesIcon,
        iconBg: "bg-white/20",
        accentColor: "text-zinc-300",
        textColor: "text-white",
        hasSparkles: false,
      };
  }
}

export function SubscriptionBanner({
  subscription,
  className,
  onUpgrade,
  onManage,
}: SubscriptionBannerProps) {
  if (subscription && !subscription.plan.isFree) {
    const theme = getPlanTheme(subscription.plan.slug);
    const PlanIcon = theme.icon;
    const isPremium = subscription.plan.slug === "club-premium";
    const couponsAvailable = isPremium ? 3 : 1;
    const maxDiscount = subscription.plan.maxMonthlyDiscount;

    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl p-4 text-white",
          theme.gradient,
          className,
        )}
      >
        <div className="absolute -top-6 -right-6 size-24 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-4 -left-4 size-20 rounded-full bg-white/10 blur-xl" />

        {theme.hasSparkles && (
          <>
            <div className="absolute top-2 right-12 size-1.5 animate-pulse rounded-full bg-white/60" />
            <div
              className="absolute top-8 right-6 size-1 animate-pulse rounded-full bg-white/40"
              style={{ animationDelay: "0.5s" }}
            />
            <div
              className="absolute right-16 bottom-12 size-1.5 animate-pulse rounded-full bg-white/50"
              style={{ animationDelay: "1s" }}
            />
            <div
              className="absolute top-16 left-8 size-1 animate-pulse rounded-full bg-white/40"
              style={{ animationDelay: "0.3s" }}
            />
          </>
        )}

        <div className="relative">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "flex size-8 items-center justify-center rounded-full backdrop-blur-sm",
                theme.iconBg,
              )}
            >
              <HugeiconsIcon
                icon={PlanIcon}
                className={cn("size-4", theme.textColor)}
              />
            </div>
            <div>
              <p
                className={cn(
                  "text-xs font-medium",
                  isPremium ? "text-white/80" : "text-white/60",
                )}
              >
                Trimio Exclusive Club
              </p>
              <p className={cn("text-sm font-bold", theme.textColor)}>
                {subscription.plan.name}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div>
              <p
                className={cn(
                  "text-xs",
                  isPremium ? "text-white/70" : "text-white/50",
                )}
              >
                Cupons disponíveis
              </p>
              <p className={cn("text-lg font-bold", theme.textColor)}>
                {couponsAvailable}x R${maxDiscount.toFixed(0)}
              </p>
            </div>
            <div className="text-right">
              <p
                className={cn(
                  "text-xs",
                  isPremium ? "text-white/70" : "text-white/50",
                )}
              >
                Economia total
              </p>
              <p className={cn("text-lg font-bold", theme.textColor)}>
                R$ {subscription.totalSavings.toFixed(2)}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            className={cn(
              "mt-3 w-full backdrop-blur-sm",
              isPremium
                ? "bg-white/20 text-white hover:bg-white/30"
                : "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30",
            )}
            onClick={onManage}
          >
            Gerenciar Assinatura
            <HugeiconsIcon icon={ArrowRight01Icon} className="ml-1 size-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "border-border relative overflow-hidden rounded-2xl border bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-orange-500/10 p-4",
        className,
      )}
    >
      <div className="absolute -top-8 -right-8 size-32 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500">
            <HugeiconsIcon icon={Crown03Icon} className="size-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold">Entre para o Trimio Exclusive</p>
            <p className="text-muted-foreground text-xs">
              A partir de R$ 4,99/mês, economize até R$ 10
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            ⚡ Agendamento prioritário
          </span>
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            🎟️ Cupons de desconto
          </span>
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            💬 Suporte prioritário
          </span>
        </div>

        <Button
          size="sm"
          className="mt-3 w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600"
          onClick={onUpgrade}
        >
          <HugeiconsIcon icon={Crown03Icon} className="mr-1 size-4" />
          Assinar por R$ 4,99/mês
        </Button>
      </div>
    </div>
  );
}

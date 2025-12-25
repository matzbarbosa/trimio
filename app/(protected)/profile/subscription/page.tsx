"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CheckmarkCircle01Icon,
  CreditCardIcon,
  Crown03Icon,
  Diamond02Icon,
  Loading03Icon,
  PercentIcon,
  SparklesIcon,
  Ticket01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { differenceInDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";

import { MembershipCard } from "@/components/membership-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useSubscription } from "@/hooks/use-subscription";
import { getSubscriptionPlans } from "@/lib/actions/subscription";
import { useSession } from "@/lib/auth-client";
import { mockCouponUsages } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  features: string[];
  price: number;
  serviceDiscount: number;
  maxMonthlyDiscount: number;
  homeServiceDiscount: number;
  priorityBooking: boolean;
  freeHomeService: boolean;
  isFree: boolean;
  isPopular: boolean;
  stripePriceId: string | null;
}

function PlanCard({
  plan,
  isCurrentPlan,
  onSelect,
}: {
  plan: SubscriptionPlan;
  isCurrentPlan: boolean;
  onSelect: () => void;
}) {
  const isPro = plan.slug === "club-pro";
  const isPremium = plan.slug === "club-premium";
  const isExclusive = isPro || isPremium;

  const planStyles = {
    pro: {
      border: "border-amber-500/50",
      bg: "bg-gradient-to-br from-zinc-900/50 via-zinc-800/30 to-zinc-900/50 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900",
      ring: "ring-amber-500",
      icon: Crown03Icon,
      iconBg: "bg-gradient-to-br from-amber-500 to-orange-500",
      checkColor: "text-amber-500",
      buttonClass:
        "bg-gradient-to-r from-zinc-800 to-zinc-900 text-amber-400 hover:from-zinc-700 hover:to-zinc-800 dark:from-zinc-800 dark:to-zinc-900",
      badgeClass: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
      popularBg: "bg-gradient-to-r from-amber-500 to-orange-500",
    },
    premium: {
      border: "border-purple-500/50",
      bg: "bg-gradient-to-br from-purple-600/20 via-violet-500/10 to-purple-600/20",
      ring: "ring-purple-500",
      icon: Diamond02Icon,
      iconBg: "bg-gradient-to-br from-purple-500 to-violet-600",
      checkColor: "text-purple-500",
      buttonClass:
        "bg-gradient-to-r from-purple-500 to-violet-600 text-white hover:from-purple-600 hover:to-violet-700",
      badgeClass: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
      popularBg: "bg-gradient-to-r from-purple-500 to-violet-600",
    },
    free: {
      border: "border-border",
      bg: "bg-card",
      ring: "ring-zinc-500",
      icon: SparklesIcon,
      iconBg: "bg-zinc-500",
      checkColor: "text-muted-foreground",
      buttonClass: "",
      badgeClass: "bg-zinc-500/20 text-zinc-600 dark:text-zinc-400",
      popularBg: "bg-zinc-500",
    },
  };

  const style = isPremium
    ? planStyles.premium
    : isPro
      ? planStyles.pro
      : planStyles.free;
  const PlanIcon = style.icon;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-5 transition-all duration-300",
        style.border,
        style.bg,
        isCurrentPlan && `ring-2 ${style.ring}`,
      )}
    >
      {plan.isPopular && (
        <div
          className={cn(
            "absolute top-3 -right-8 rotate-45 px-10 py-1 text-xs font-semibold text-white shadow-lg",
            style.popularBg,
          )}
        >
          Popular
        </div>
      )}

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            {isExclusive && (
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg",
                  style.iconBg,
                )}
              >
                <HugeiconsIcon icon={PlanIcon} className="size-4 text-white" />
              </div>
            )}
            <h3 className="text-lg font-bold">{plan.name}</h3>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            {plan.description}
          </p>
        </div>
        {isCurrentPlan && <Badge className={style.badgeClass}>Current</Badge>}
      </div>

      <div className="mt-4 flex items-baseline gap-1">
        {plan.isFree ? (
          <span className="text-2xl font-bold">Free</span>
        ) : (
          <>
            <span className="text-muted-foreground text-sm">R$</span>
            <span className="text-3xl font-bold">
              {plan.price.toFixed(2).replace(".", ",")}
            </span>
            <span className="text-muted-foreground text-sm">/month</span>
          </>
        )}
      </div>

      <ul className="mt-4 space-y-2.5">
        {plan.features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2 text-sm">
            <HugeiconsIcon
              icon={CheckmarkCircle01Icon}
              className={cn("mt-0.5 size-4 shrink-0", style.checkColor)}
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        className={cn(
          "mt-5 w-full",
          isExclusive && !isCurrentPlan && style.buttonClass,
        )}
        variant={
          isCurrentPlan ? "outline" : isExclusive ? "default" : "secondary"
        }
        disabled={isCurrentPlan}
        onClick={onSelect}
      >
        {isCurrentPlan
          ? "Current Plan"
          : isExclusive
            ? "Subscribe Now"
            : "Downgrade"}
      </Button>
    </div>
  );
}

function BenefitProgress({
  label,
  icon,
  current,
  max,
}: {
  label: string;
  icon: typeof PercentIcon;
  current: number;
  max: number;
}) {
  const percentage = max > 0 ? (current / max) * 100 : 0;

  return (
    <div className="border-border bg-card rounded-xl border p-4">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10">
          <HugeiconsIcon icon={icon} className="size-5 text-amber-500" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{label}</span>
            <span className="text-sm font-bold text-amber-500">
              R$ {current.toFixed(2).replace(".", ",")}
              <span className="text-muted-foreground font-normal">
                {" "}
                / R$ {max.toFixed(2).replace(".", ",")}
              </span>
            </span>
          </div>
          <Progress value={percentage} className="mt-2 h-2" />
        </div>
      </div>
    </div>
  );
}

function PaymentHistoryItem({
  amount,
  status,
  date,
}: {
  amount: number;
  status: "COMPLETED" | "PENDING" | "FAILED";
  date: string;
}) {
  const statusConfig = {
    COMPLETED: {
      label: "Paid",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    PENDING: {
      label: "Pending",
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    FAILED: { label: "Failed", color: "text-red-500", bg: "bg-red-500/10" },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex size-9 items-center justify-center rounded-xl",
            config.bg,
          )}
        >
          <HugeiconsIcon
            icon={CreditCardIcon}
            className={cn("size-4", config.color)}
          />
        </div>
        <div>
          <p className="text-sm font-medium">Monthly subscription</p>
          <p className="text-muted-foreground text-xs">
            {format(new Date(date), "dd MMM yyyy", { locale: ptBR })}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold">
          R$ {amount.toFixed(2).replace(".", ",")}
        </p>
        <p className={cn("text-xs font-medium", config.color)}>
          {config.label}
        </p>
      </div>
    </div>
  );
}

function CouponUsageItem({
  code,
  discount,
  bookingCode,
  date,
}: {
  code: string;
  discount: number;
  bookingCode: string;
  date: string;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl bg-violet-500/10">
          <HugeiconsIcon
            icon={Ticket01Icon}
            className="size-4 text-violet-500"
          />
        </div>
        <div>
          <p className="text-sm font-medium">{code}</p>
          <p className="text-muted-foreground text-xs">Booking {bookingCode}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-emerald-500">
          -R$ {discount.toFixed(2).replace(".", ",")}
        </p>
        <p className="text-muted-foreground text-xs">
          {format(new Date(date), "dd MMM", { locale: ptBR })}
        </p>
      </div>
    </div>
  );
}

function SubscriptionPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const {
    subscription,
    isSubscribed,
    isLoading,
    subscribe,
    cancel,
    reactivate,
    openBillingPortal,
    refetch,
  } = useSubscription();

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [showSubscribeDialog, setShowSubscribeDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(
    null,
  );
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    async function fetchPlans() {
      try {
        const result = await getSubscriptionPlans();

        if (result?.serverError) {
          toast.error("Erro ao carregar planos", {
            description: result.serverError,
          });
          return;
        }

        if (result?.data?.plans) {
          setPlans(
            result.data.plans
              .filter((p): p is NonNullable<typeof p> => p !== null)
              .map((p) => ({
                ...p,
                price: Number(p.price),
                maxMonthlyDiscount: Number(p.maxMonthlyDiscount),
              })),
          );
        }
      } catch (error) {
        console.error("Failed to fetch plans:", error);
        toast.error("Erro ao carregar planos", {
          description: "Tente novamente mais tarde.",
        });
      }
    }
    fetchPlans();
  }, []);

  useEffect(() => {
    const success = searchParams.get("success");
    const canceled = searchParams.get("canceled");

    if (success === "true") {
      toast.success("Welcome to Trimio Exclusive!", {
        description: "Your subscription is now active.",
      });
      refetch();
      router.replace("/profile/subscription");
    } else if (canceled === "true") {
      toast.info("Subscription canceled", {
        description: "You can subscribe anytime.",
      });
      router.replace("/profile/subscription");
    }
  }, [searchParams, refetch, router]);

  const hasSubscription = isSubscribed;
  const currentPlanId = subscription?.planId || plans.find((p) => p.isFree)?.id;

  const daysUntilRenewal = subscription?.currentPeriodEnd
    ? differenceInDays(new Date(subscription.currentPeriodEnd), new Date())
    : 0;

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    if (plan.id === currentPlanId) return;

    if (plan.isFree && hasSubscription) {
      setShowCancelDialog(true);
    } else {
      setSelectedPlan(plan);
      setShowSubscribeDialog(true);
    }
  };

  const handleSubscribe = async () => {
    if (!selectedPlan) return;

    try {
      setIsProcessing(true);
      const result = await subscribe(selectedPlan.id);

      if (!result.success) {
        toast.error("Falha ao iniciar assinatura", {
          description: result.error || "Tente novamente mais tarde.",
        });
      }
    } catch (_error) {
      toast.error("Falha ao iniciar assinatura", {
        description: "Ocorreu um erro inesperado.",
      });
    } finally {
      setIsProcessing(false);
      setShowSubscribeDialog(false);
      setSelectedPlan(null);
    }
  };

  const handleCancel = async () => {
    try {
      setIsProcessing(true);
      const result = await cancel();

      if (result.success) {
        toast.success("Assinatura será cancelada", {
          description:
            "Sua assinatura permanecerá ativa até o final do período de cobrança.",
        });
      } else {
        toast.error("Falha ao cancelar assinatura", {
          description: result.error || "Tente novamente mais tarde.",
        });
      }
    } catch (_error) {
      toast.error("Falha ao cancelar assinatura", {
        description: "Ocorreu um erro inesperado.",
      });
    } finally {
      setIsProcessing(false);
      setShowCancelDialog(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <HugeiconsIcon
          icon={Loading03Icon}
          className="text-primary size-8 animate-spin"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col pb-8">
      {/* Header */}
      <header className="border-border bg-background/95 sticky top-0 z-10 flex items-center gap-3 border-b p-4 backdrop-blur-sm">
        <button
          onClick={() => router.back()}
          className="active:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold">Trimio Membership</h1>
          <p className="text-muted-foreground text-xs">
            Manage your subscription
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-6 px-4 py-6">
        {/* Membership Card */}
        {hasSubscription && subscription && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <MembershipCard
              memberName={session?.user?.name || "Member"}
              memberId={session?.user?.id || ""}
              memberSince={
                session?.user?.createdAt
                  ? new Date(session.user.createdAt)
                  : new Date()
              }
              planName={subscription.plan.name}
              isActive={subscription.status === "ACTIVE"}
            />
          </section>
        )}

        {/* Subscription Status */}
        {hasSubscription && subscription && (
          <section className="animate-in fade-in slide-in-from-bottom-4 delay-100 duration-500">
            <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-500/5 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500">
                    <HugeiconsIcon
                      icon={Crown03Icon}
                      className="size-6 text-white"
                    />
                  </div>
                  <div>
                    <p className="font-semibold">{subscription.plan.name}</p>
                    <p className="text-muted-foreground text-sm">
                      {subscription.cancelAtPeriodEnd
                        ? `Cancels in ${daysUntilRenewal} days`
                        : `Renews in ${daysUntilRenewal} days`}
                    </p>
                  </div>
                </div>
                <Badge
                  className={cn(
                    subscription.cancelAtPeriodEnd
                      ? "bg-amber-500/20 text-amber-600"
                      : "bg-emerald-500/20 text-emerald-600",
                  )}
                >
                  {subscription.cancelAtPeriodEnd ? "Canceling" : "Active"}
                </Badge>
              </div>

              <Separator className="my-4" />

              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-amber-500">
                    {subscription.bookingsWithDiscount}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Cuts with discount
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-500">
                    R$ {Number(subscription.totalSavings).toFixed(0)}
                  </p>
                  <p className="text-muted-foreground text-xs">Total saved</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    R${" "}
                    {Number(subscription.plan.price)
                      .toFixed(2)
                      .replace(".", ",")}
                  </p>
                  <p className="text-muted-foreground text-xs">Per month</p>
                </div>
              </div>

              {subscription.cancelAtPeriodEnd && (
                <Button
                  variant="outline"
                  className="mt-4 w-full"
                  onClick={async () => {
                    const result = await reactivate();
                    if (result.success) {
                      toast.success("Assinatura reativada!", {
                        description:
                          "Sua assinatura foi reativada com sucesso.",
                      });
                    } else {
                      toast.error("Falha ao reativar", {
                        description: result.error || "Tente novamente.",
                      });
                    }
                  }}
                >
                  Reactivate Subscription
                </Button>
              )}
            </div>
          </section>
        )}

        {/* Monthly Benefits Progress */}
        {hasSubscription && subscription && (
          <section className="animate-in fade-in slide-in-from-bottom-4 delay-150 duration-500">
            <h2 className="text-muted-foreground mb-3 text-sm font-semibold tracking-wide uppercase">
              This Month&apos;s Benefits
            </h2>
            <BenefitProgress
              label="Discount used"
              icon={PercentIcon}
              current={Number(subscription.monthlyDiscountUsed)}
              max={Number(subscription.plan.maxMonthlyDiscount)}
            />
          </section>
        )}

        {/* Plans */}
        <section className="animate-in fade-in slide-in-from-bottom-4 delay-200 duration-500">
          <h2 className="text-muted-foreground mb-3 text-sm font-semibold tracking-wide uppercase">
            {hasSubscription ? "Change Plan" : "Choose a Plan"}
          </h2>
          <div className="space-y-4">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isCurrentPlan={plan.id === currentPlanId}
                onSelect={() => handleSelectPlan(plan)}
              />
            ))}
          </div>
        </section>

        {/* Payment History */}
        {hasSubscription &&
          subscription &&
          subscription.invoices.length > 0 && (
            <section className="animate-in fade-in slide-in-from-bottom-4 delay-250 duration-500">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
                  Payment History
                </h2>
                <button
                  onClick={async () => {
                    const result = await openBillingPortal();
                    if (!result.success) {
                      toast.error("Falha ao abrir portal", {
                        description: result.error || "Tente novamente.",
                      });
                    }
                  }}
                  className="text-primary flex items-center gap-1 text-xs font-medium"
                >
                  Manage billing
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
                </button>
              </div>
              <div className="border-border bg-card rounded-2xl border px-4">
                {subscription.invoices
                  .slice(0, 3)
                  .map((invoice, index: number) => (
                    <div key={invoice.id}>
                      <PaymentHistoryItem
                        amount={Number(invoice.amount)}
                        status={invoice.status}
                        date={invoice.paidAt || invoice.dueDate}
                      />
                      {index <
                        Math.min(subscription.invoices.length, 3) - 1 && (
                        <Separator />
                      )}
                    </div>
                  ))}
              </div>
            </section>
          )}

        {/* Coupon Usage */}
        {hasSubscription && mockCouponUsages.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 delay-300 duration-500">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
                Coupons Used
              </h2>
              <button className="text-primary flex items-center gap-1 text-xs font-medium">
                View all
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
              </button>
            </div>
            <div className="border-border bg-card rounded-2xl border px-4">
              {mockCouponUsages.map((usage, index) => (
                <div key={usage.id}>
                  <CouponUsageItem
                    code={usage.code}
                    discount={usage.discountApplied}
                    bookingCode={usage.bookingCode}
                    date={usage.usedAt}
                  />
                  {index < mockCouponUsages.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Not subscribed CTA */}
        {!hasSubscription && plans.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 delay-200 duration-500">
            <div className="rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 text-white">
              <HugeiconsIcon icon={SparklesIcon} className="size-8" />
              <h3 className="mt-3 text-xl font-bold">Join Trimio Exclusive</h3>
              <p className="mt-1 text-sm opacity-90">
                Pay R$ 4,90/month and save up to R$ 10 on every cut. That&apos;s
                2x return on your investment!
              </p>
              <Button
                className="mt-4 w-full bg-white text-amber-600 hover:bg-white/90"
                onClick={() => {
                  const exclusivePlan = plans.find((p) => !p.isFree);
                  if (exclusivePlan) handleSelectPlan(exclusivePlan);
                }}
              >
                Subscribe for R$ 4,90/month
              </Button>
            </div>
          </section>
        )}
      </div>

      {/* Subscribe Dialog */}
      <Dialog open={showSubscribeDialog} onOpenChange={setShowSubscribeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Subscribe to {selectedPlan?.name}</DialogTitle>
            <DialogDescription>
              You&apos;ll be charged R${" "}
              {selectedPlan?.price.toFixed(2).replace(".", ",")} monthly. Cancel
              anytime.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <div className="bg-muted flex items-center justify-between rounded-lg p-3">
              <span className="text-sm">Monthly subscription</span>
              <span className="font-semibold">
                R$ {selectedPlan?.price.toFixed(2).replace(".", ",")}
              </span>
            </div>
            <ul className="space-y-2">
              {selectedPlan?.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <HugeiconsIcon
                    icon={CheckmarkCircle01Icon}
                    className="size-4 text-amber-500"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSubscribeDialog(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600"
              onClick={handleSubscribe}
              disabled={isProcessing}
            >
              {isProcessing ? "Processing..." : "Subscribe Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel your subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              You&apos;ll lose access to all premium benefits including
              discounts, priority booking, and your virtual membership card.
              Your subscription will remain active until the end of your current
              billing period.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleCancel}
            >
              Cancel Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function SubscriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="animate-pulse">Loading...</div>
        </div>
      }
    >
      <SubscriptionPageContent />
    </Suspense>
  );
}

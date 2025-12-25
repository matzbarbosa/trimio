"use client";

import {
  ArrowLeft01Icon,
  Calendar03Icon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  CreditCardIcon,
  Crown03Icon,
  InformationCircleIcon,
  Location01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  mockBarbershops,
  mockServices,
  mockUser,
  type Service,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface PaymentMethod {
  id: string;
  type: "credit" | "pix" | "wallet";
  label: string;
  detail?: string;
  icon: typeof CreditCardIcon;
  iconColor?: string;
}

const paymentMethods: PaymentMethod[] = [
  {
    id: "credit",
    type: "credit",
    label: "Credit Card",
    detail: "Visa •••• 4242",
    icon: CreditCardIcon,
  },
  {
    id: "pix",
    type: "pix",
    label: "PIX",
    detail: "Instant payment",
    icon: Wallet01Icon,
    iconColor: "text-teal-500",
  },
  {
    id: "wallet",
    type: "wallet",
    label: "Trimio Wallet",
    detail: `R$ ${mockUser.walletBalance.toFixed(2)} available`,
    icon: Wallet01Icon,
    iconColor: "text-emerald-500",
  },
];

function PaymentMethodCard({
  method,
  selected,
  onSelect,
  disabled,
}: {
  method: PaymentMethod;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-300",
        selected
          ? "border-primary bg-primary/5 ring-primary/20 ring-2"
          : "border-border bg-card hover:bg-accent/50",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <div
        className={cn(
          "flex size-10 items-center justify-center rounded-xl",
          selected ? "bg-primary/20" : "bg-muted",
        )}
      >
        <HugeiconsIcon
          icon={method.icon}
          className={cn("size-5", method.iconColor || "text-foreground")}
        />
      </div>
      <div className="flex-1">
        <p className="font-medium">{method.label}</p>
        {method.detail && (
          <p className="text-muted-foreground text-sm">{method.detail}</p>
        )}
      </div>
      <div
        className={cn(
          "flex size-6 items-center justify-center rounded-full border-2 transition-all",
          selected
            ? "border-primary bg-primary text-white"
            : "border-muted-foreground/30",
        )}
      >
        {selected && (
          <svg
            className="size-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </div>
    </button>
  );
}

function ServiceRow({ service }: { service: Service }) {
  const price = service.promotionalPrice ?? service.price;
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        <span>{service.name}</span>
        <span className="text-muted-foreground text-sm">
          ({service.durationMinutes}min)
        </span>
      </div>
      <span>R$ {price.toFixed(2)}</span>
    </div>
  );
}

function BookingSuccessModal({
  isOpen,
  onClose,
  bookingCode,
}: {
  isOpen: boolean;
  onClose: () => void;
  bookingCode: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="animate-in zoom-in-95 fade-in bg-background w-full max-w-sm rounded-3xl p-6 text-center duration-300">
        <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-green-500/20">
          <HugeiconsIcon
            icon={CheckmarkCircle01Icon}
            className="size-10 text-green-500"
          />
        </div>
        <h2 className="mb-2 text-2xl font-bold">Booking Confirmed!</h2>
        <p className="text-muted-foreground mb-4">
          Your appointment has been successfully scheduled.
        </p>
        <div className="bg-muted mb-6 rounded-xl p-4">
          <p className="text-muted-foreground mb-1 text-sm">Booking Code</p>
          <p className="text-xl font-bold tracking-wider">{bookingCode}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Button onClick={onClose} size="lg" className="w-full">
            View My Bookings
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            size="lg"
            className="w-full"
          >
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmBookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const serviceIds = searchParams.get("services")?.split(",") || [];
  const barberId = searchParams.get("barber");
  const dateStr = searchParams.get("date");
  const time = searchParams.get("time");

  const [selectedPayment, setSelectedPayment] = useState("credit");
  const [useWalletBalance, setUseWalletBalance] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState("");

  const barbershop = mockBarbershops.find((b) => b.slug === slug);
  const selectedServices = mockServices.filter((s) =>
    serviceIds.includes(s.id),
  );
  const barber =
    barberId !== "any"
      ? barbershop?.barbers.find((b) => b.id === barberId)
      : null;

  const date = dateStr ? new Date(dateStr) : new Date();

  if (!barbershop) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Barbershop not found</p>
      </div>
    );
  }

  const subtotal = selectedServices.reduce(
    (sum, s) => sum + (s.promotionalPrice ?? s.price),
    0,
  );

  const hasSubscription =
    mockUser.subscription?.status === "ACTIVE" &&
    !mockUser.subscription?.plan.isFree;
  const rawDiscount = hasSubscription
    ? subtotal * (mockUser.subscription!.plan.serviceDiscount / 100)
    : 0;
  const maxDiscount = mockUser.subscription?.plan.maxMonthlyDiscount || 0;
  const remainingMonthlyDiscount =
    maxDiscount - (mockUser.subscription?.monthlyDiscountUsed || 0);
  const subscriptionDiscount = hasSubscription
    ? Math.min(rawDiscount, remainingMonthlyDiscount)
    : 0;

  const walletDeduction =
    useWalletBalance && selectedPayment !== "wallet"
      ? Math.min(mockUser.walletBalance, subtotal - subscriptionDiscount)
      : 0;

  const total = subtotal - subscriptionDiscount - walletDeduction;

  const totalDuration = selectedServices.reduce(
    (sum, s) => sum + s.durationMinutes,
    0,
  );

  const endTime = (() => {
    if (!time) return "";
    const [hours, minutes] = time.split(":").map(Number);
    const endMinutes = hours * 60 + minutes + totalDuration;
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    return `${endHours.toString().padStart(2, "0")}:${endMins.toString().padStart(2, "0")}`;
  })();

  const handleConfirm = async () => {
    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const code = `TRM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    setBookingCode(code);
    setIsProcessing(false);
    setShowSuccess(true);
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    router.push("/trims");
  };

  return (
    <div className="flex min-h-screen flex-col pb-32">
      {/* Header */}
      <header className="border-border bg-background/95 sticky top-0 z-10 border-b backdrop-blur-lg">
        <div className="flex items-center gap-4 p-4">
          <button
            onClick={() => router.back()}
            className="hover:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
          </button>
          <div className="flex-1">
            <h1 className="font-semibold">Confirm Booking</h1>
            <p className="text-muted-foreground text-sm">Review and pay</p>
          </div>
        </div>
      </header>

      <div className="flex-1 p-4">
        {/* Appointment Details */}
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="mb-3 text-lg font-semibold">Appointment Details</h2>
          <div className="border-border bg-card rounded-2xl border p-4">
            <div className="flex items-start gap-3">
              <Image
                src={barbershop.bannerUrl}
                alt={barbershop.name}
                className="size-16 rounded-xl object-cover"
                width={64}
                height={64}
              />
              <div className="flex-1">
                <h3 className="font-semibold">{barbershop.name}</h3>
                <p className="text-muted-foreground text-sm">
                  {barbershop.neighborhood}, {barbershop.city}
                </p>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="grid gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-xl">
                  <HugeiconsIcon
                    icon={Calendar03Icon}
                    className="text-primary size-5"
                  />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Date</p>
                  <p className="font-medium">
                    {date.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-xl">
                  <HugeiconsIcon
                    icon={Clock01Icon}
                    className="text-primary size-5"
                  />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Time</p>
                  <p className="font-medium">
                    {time} - {endTime} ({totalDuration} min)
                  </p>
                </div>
              </div>

              {barber && (
                <div className="flex items-center gap-3">
                  <Image
                    src={barber.imageUrl}
                    alt={barber.name}
                    className="size-10 rounded-xl object-cover"
                    width={64}
                    height={64}
                  />
                  <div>
                    <p className="text-muted-foreground text-sm">Barber</p>
                    <p className="font-medium">{barber.name}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="bg-primary/10 flex size-10 items-center justify-center rounded-xl">
                  <HugeiconsIcon
                    icon={Location01Icon}
                    className="text-primary size-5"
                  />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Location</p>
                  <p className="font-medium">
                    {barbershop.street}, {barbershop.number}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-100 duration-500">
          <h2 className="mb-3 text-lg font-semibold">Services</h2>
          <div className="border-border bg-card rounded-2xl border p-4">
            {selectedServices.map((service) => (
              <ServiceRow key={service.id} service={service} />
            ))}
          </div>
        </section>

        {/* Payment Method */}
        <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-200 duration-500">
          <h2 className="mb-3 text-lg font-semibold">Payment Method</h2>
          <div className="flex flex-col gap-3">
            {paymentMethods.map((method) => (
              <PaymentMethodCard
                key={method.id}
                method={method}
                selected={selectedPayment === method.id}
                onSelect={() => setSelectedPayment(method.id)}
                disabled={
                  method.id === "wallet" && mockUser.walletBalance < total
                }
              />
            ))}
          </div>

          {selectedPayment !== "wallet" && mockUser.walletBalance > 0 && (
            <div className="border-border bg-card mt-4 flex items-center justify-between rounded-2xl border p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/20">
                  <HugeiconsIcon
                    icon={Wallet01Icon}
                    className="size-5 text-emerald-500"
                  />
                </div>
                <div>
                  <p className="font-medium">Use wallet balance</p>
                  <p className="text-muted-foreground text-sm">
                    R$ {mockUser.walletBalance.toFixed(2)} available
                  </p>
                </div>
              </div>
              <Switch
                checked={useWalletBalance}
                onCheckedChange={setUseWalletBalance}
              />
            </div>
          )}
        </section>

        {/* Price Summary */}
        <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-300 duration-500">
          <h2 className="mb-3 text-lg font-semibold">Summary</h2>
          <div className="border-border bg-card rounded-2xl border p-4">
            <div className="flex items-center justify-between py-2">
              <span className="text-muted-foreground">Subtotal</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>

            {hasSubscription && subscriptionDiscount > 0 && (
              <div className="flex items-center justify-between py-2 text-green-600">
                <span className="flex items-center gap-2">
                  <HugeiconsIcon icon={Crown03Icon} className="size-4" />
                  Premium Discount (
                  {mockUser.subscription!.plan.serviceDiscount}
                  %)
                </span>
                <span>- R$ {subscriptionDiscount.toFixed(2)}</span>
              </div>
            )}

            {walletDeduction > 0 && (
              <div className="flex items-center justify-between py-2 text-emerald-600">
                <span className="flex items-center gap-2">
                  <HugeiconsIcon icon={Wallet01Icon} className="size-4" />
                  Wallet Balance
                </span>
                <span>- R$ {walletDeduction.toFixed(2)}</span>
              </div>
            )}

            <Separator className="my-2" />

            <div className="flex items-center justify-between py-2 text-lg font-bold">
              <span>Total</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>

          {hasSubscription && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-amber-700">
              <HugeiconsIcon
                icon={InformationCircleIcon}
                className="mt-0.5 size-4 shrink-0"
              />
              <p className="text-sm">
                You&apos;re saving R$ {subscriptionDiscount.toFixed(2)} with
                your Premium subscription!
              </p>
            </div>
          )}
        </section>

        {/* Cancellation Policy */}
        <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-400 duration-500">
          <div className="bg-muted/50 rounded-2xl p-4">
            <h3 className="mb-2 font-medium">Cancellation Policy</h3>
            <p className="text-muted-foreground text-sm">
              Free cancellation up to 2 hours before your appointment. Late
              cancellations may incur a fee of up to 50% of the booking value.
            </p>
          </div>
        </section>
      </div>

      {/* Bottom CTA */}
      <div className="border-border bg-background/95 fixed right-0 bottom-0 left-0 border-t p-4 backdrop-blur-lg">
        <div className="mx-auto max-w-lg">
          <Button
            size="lg"
            className="w-full"
            onClick={handleConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Processing...
              </div>
            ) : (
              <>
                Confirm & Pay R$ {total.toFixed(2)}
                <HugeiconsIcon
                  icon={CheckmarkCircle01Icon}
                  className="ml-2 size-5"
                />
              </>
            )}
          </Button>
          <p className="text-muted-foreground mt-3 text-center text-xs">
            By confirming, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>

      {/* Success Modal */}
      <BookingSuccessModal
        isOpen={showSuccess}
        onClose={handleSuccessClose}
        bookingCode={bookingCode}
      />
    </div>
  );
}

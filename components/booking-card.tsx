"use client";

import {
  ArrowRight01Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Home01Icon,
  Location01Icon,
  Time02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BookingWithDetails } from "@/lib/actions";

interface BookingCardProps {
  booking: BookingWithDetails;
  variant?: "compact" | "full";
  onViewDetails?: () => void;
  onReschedule?: () => void;
  onCancel?: () => void;
  onGetDirections?: () => void;
}

const statusConfig = {
  PENDING: {
    label: "Pending",
    variant: "secondary" as const,
    icon: Time02Icon,
    color: "text-yellow-600",
  },
  CONFIRMED: {
    label: "Confirmed",
    variant: "default" as const,
    icon: CheckmarkCircle02Icon,
    color: "text-green-600",
  },
  IN_PROGRESS: {
    label: "In Progress",
    variant: "default" as const,
    icon: Clock01Icon,
    color: "text-blue-600",
  },
  COMPLETED: {
    label: "Completed",
    variant: "secondary" as const,
    icon: CheckmarkCircle02Icon,
    color: "text-muted-foreground",
  },
  CANCELLED: {
    label: "Cancelled",
    variant: "destructive" as const,
    icon: Cancel01Icon,
    color: "text-destructive",
  },
  NO_SHOW: {
    label: "No Show",
    variant: "destructive" as const,
    icon: Cancel01Icon,
    color: "text-destructive",
  },
};

export function BookingCard({
  booking,
  variant = "full",
  onViewDetails,
  onReschedule,
  // onCancel,
  onGetDirections,
}: BookingCardProps) {
  const status = statusConfig[booking.status];
  const formattedDate = new Date(booking.scheduledDate).toLocaleDateString(
    "pt-BR",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
    },
  );

  const isUpcoming =
    booking.status === "CONFIRMED" || booking.status === "PENDING";
  const barberInitials = booking.barber.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  if (variant === "compact") {
    const StatusIcon = status.icon;

    return (
      <button
        onClick={onViewDetails}
        className="border-border bg-card hover:bg-accent/50 flex w-full gap-3 rounded-2xl border p-3 text-left transition-all duration-200 active:scale-[0.98]"
      >
        <div className="flex w-3/4 min-w-0 flex-1 flex-col justify-between">
          <div className="flex items-start gap-2">
            <div className="size-10 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={booking.barbershop.bannerUrl}
                alt={booking.barbershop.name}
                className="size-full object-cover"
                width={40}
                height={40}
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold">
                {booking.barbershop.name}
              </h3>
              <p className="text-muted-foreground truncate text-xs">
                with {booking.barber.name}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <p className="text-muted-foreground truncate text-xs">
              {booking.services.map((s) => s.name).join(" + ")}
            </p>
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <Badge
              variant={status.variant}
              className="gap-1 px-2 py-0.5 text-[10px]"
            >
              <HugeiconsIcon icon={StatusIcon} className="size-3" />
              {status.label}
            </Badge>
            <span className="text-foreground text-xs font-semibold">
              R$ {booking.totalPrice.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="bg-muted flex w-1/4 shrink-0 flex-col items-center justify-center rounded-xl py-2">
          <span className="text-muted-foreground text-[10px] font-medium uppercase">
            {new Date(booking.scheduledDate).toLocaleDateString("pt-BR", {
              weekday: "short",
            })}
          </span>
          <span className="text-foreground text-xl leading-tight font-bold">
            {new Date(booking.scheduledDate).getDate()}
          </span>
          <span className="text-muted-foreground text-[10px] font-medium uppercase">
            {new Date(booking.scheduledDate).toLocaleDateString("pt-BR", {
              month: "short",
            })}
          </span>
          <div className="bg-border my-1.5 h-px w-6" />
          <span className="text-foreground text-xs font-semibold">
            {booking.scheduledTime}
          </span>
        </div>
      </button>
    );
  }

  return (
    <div className="border-border bg-card overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-md">
      <div className="flex gap-3 p-4">
        <div className="size-20 shrink-0 overflow-hidden rounded-xl md:size-24">
          <Image
            src={booking.barbershop.bannerUrl}
            alt={booking.barbershop.name}
            className="size-full object-cover"
            width={48}
            height={48}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-sm font-semibold md:text-base">
              {booking.barbershop.name}
            </h3>
            <Badge variant={status.variant} className="shrink-0 text-xs">
              {status.label}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {booking.services.map((s) => s.name).join(" + ")}
          </p>

          <div className="mt-2 flex items-center gap-2">
            <Avatar className="size-6">
              <AvatarImage src={booking.barber.imageUrl} />
              <AvatarFallback className="text-xs">
                {barberInitials}
              </AvatarFallback>
            </Avatar>
            <span className="text-muted-foreground text-xs">
              with {booking.barber.name}
            </span>
          </div>
        </div>
      </div>

      <div className="border-border bg-muted/30 flex items-center justify-between border-t px-4 py-3">
        <div className="text-muted-foreground flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <HugeiconsIcon icon={Clock01Icon} className="size-4" />
            <span>{booking.scheduledTime}</span>
          </div>
          {booking.isHomeService && (
            <div className="text-primary flex items-center gap-1.5">
              <HugeiconsIcon icon={Home01Icon} className="size-4" />
              <span className="text-xs">Home</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {booking.subscriptionDiscount > 0 && (
            <span className="text-muted-foreground text-xs line-through">
              R$ {booking.subtotal.toFixed(2)}
            </span>
          )}
          <span className="font-bold">R$ {booking.totalPrice.toFixed(2)}</span>
        </div>
      </div>

      {isUpcoming && (
        <div className="flex gap-2 p-4 pt-0">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={onReschedule}
          >
            Reschedule
          </Button>
          <Button size="sm" className="flex-1" onClick={onGetDirections}>
            <HugeiconsIcon icon={Location01Icon} className="mr-1 size-4" />
            Directions
          </Button>
        </div>
      )}

      {booking.status === "COMPLETED" && (
        <div className="px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={onViewDetails}
          >
            Leave a Review
            <HugeiconsIcon icon={ArrowRight01Icon} className="ml-1 size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

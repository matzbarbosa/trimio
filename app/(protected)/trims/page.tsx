"use client";

import {
  ArrowRight01Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Home01Icon,
  Invoice02Icon,
  Location01Icon,
  StarIcon,
  Time02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { type BookingWithDetails, getUserBookings } from "@/lib/actions";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type TabType = "upcoming" | "history";

const statusConfig = {
  PENDING: {
    label: "Pending Confirmation",
    variant: "secondary" as const,
    icon: Time02Icon,
    bgColor: "bg-yellow-500/10",
    textColor: "text-yellow-600",
  },
  CONFIRMED: {
    label: "Confirmed",
    variant: "default" as const,
    icon: CheckmarkCircle02Icon,
    bgColor: "bg-green-500/10",
    textColor: "text-green-600",
  },
  IN_PROGRESS: {
    label: "In Progress",
    variant: "default" as const,
    icon: Clock01Icon,
    bgColor: "bg-blue-500/10",
    textColor: "text-blue-600",
  },
  COMPLETED: {
    label: "Completed",
    variant: "secondary" as const,
    icon: CheckmarkCircle02Icon,
    bgColor: "bg-muted",
    textColor: "text-muted-foreground",
  },
  CANCELLED: {
    label: "Cancelled",
    variant: "destructive" as const,
    icon: Cancel01Icon,
    bgColor: "bg-destructive/10",
    textColor: "text-destructive",
  },
  NO_SHOW: {
    label: "No Show",
    variant: "destructive" as const,
    icon: Cancel01Icon,
    bgColor: "bg-destructive/10",
    textColor: "text-destructive",
  },
};

function BookingCard({ booking }: { booking: BookingWithDetails }) {
  const status = statusConfig[booking.status];
  const formattedDate = new Date(booking.scheduledDate).toLocaleDateString(
    "pt-BR",
    {
      weekday: "long",
      day: "numeric",
      month: "short",
    },
  );
  const barberInitials = booking.barber.name
    .split(" ")
    .map((n) => n[0])
    .join("");
  const isUpcoming =
    booking.status === "CONFIRMED" || booking.status === "PENDING";

  return (
    <div className="border-border bg-card overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-md">
      <div className={cn("flex items-center gap-2 px-4 py-2", status.bgColor)}>
        <HugeiconsIcon
          icon={status.icon}
          className={cn("size-4", status.textColor)}
        />
        <span className={cn("text-sm font-medium", status.textColor)}>
          {status.label}
        </span>
        {booking.isHomeService && (
          <Badge variant="outline" className="ml-auto gap-1 text-xs">
            <HugeiconsIcon icon={Home01Icon} className="size-3" />
            Home Service
          </Badge>
        )}
      </div>

      <div className="p-4">
        <div className="flex gap-3">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-xl md:size-20">
            <Image
              src={booking.barbershop.bannerUrl}
              alt={booking.barbershop.name}
              className="size-full object-cover"
              width={48}
              height={48}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="truncate text-sm font-semibold md:text-base">
              {booking.barbershop.name}
            </h3>
            <p className="text-muted-foreground text-sm">
              {booking.services.map((s) => s.name).join(" + ")}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <Avatar className="size-5">
                <AvatarImage src={booking.barber.imageUrl} />
                <AvatarFallback className="text-[10px]">
                  {barberInitials}
                </AvatarFallback>
              </Avatar>
              <span className="text-muted-foreground text-xs">
                with {booking.barber.name}
              </span>
            </div>
          </div>
        </div>

        <Separator className="my-3" />

        <div className="flex items-center justify-between">
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <div className="flex items-center gap-1.5">
              <HugeiconsIcon icon={Calendar03Icon} className="size-4" />
              <span className="capitalize">{formattedDate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <HugeiconsIcon icon={Clock01Icon} className="size-4" />
              <span>
                {booking.scheduledTime} - {booking.endTime}
              </span>
            </div>
          </div>
          <div className="text-right">
            {booking.subscriptionDiscount > 0 && (
              <span className="text-muted-foreground mr-2 text-xs line-through">
                R$ {booking.subtotal.toFixed(2)}
              </span>
            )}
            <span className="font-bold">
              R$ {booking.totalPrice.toFixed(2)}
            </span>
          </div>
        </div>

        {booking.subscriptionDiscount > 0 && (
          <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2 py-1 text-xs text-amber-600">
            <HugeiconsIcon icon={StarIcon} className="size-3" />
            <span>
              Trimio Exclusive: -R$ {booking.subscriptionDiscount.toFixed(2)}{" "}
              savings
            </span>
          </div>
        )}
      </div>

      {isUpcoming && (
        <div className="border-border flex gap-2 border-t p-4">
          <Button variant="outline" size="sm" className="flex-1">
            Reschedule
          </Button>
          <Button size="sm" className="flex-1">
            <HugeiconsIcon icon={Location01Icon} className="mr-1 size-4" />
            Directions
          </Button>
        </div>
      )}

      {booking.status === "COMPLETED" && (
        <div className="border-border flex gap-2 border-t p-4">
          <Button variant="outline" size="sm" className="flex-1">
            <HugeiconsIcon icon={Invoice02Icon} className="mr-1 size-4" />
            Receipt
          </Button>
          <Button size="sm" className="flex-1">
            <HugeiconsIcon icon={StarIcon} className="mr-1 size-4" />
            Leave Review
          </Button>
        </div>
      )}

      {booking.status === "CANCELLED" && (
        <div className="border-border border-t p-4">
          <Button variant="outline" size="sm" className="w-full">
            Book Again
            <HugeiconsIcon icon={ArrowRight01Icon} className="ml-1 size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

function TabButton({
  label,
  count,
  isActive,
  onClick,
}: {
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative flex-1 py-3 text-sm font-medium transition-colors",
        isActive
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
      <span
        className={cn(
          "ml-1.5 inline-flex size-5 items-center justify-center rounded-full text-xs",
          isActive ? "bg-primary text-primary-foreground" : "bg-muted",
        )}
      >
        {count}
      </span>
      {isActive && (
        <span className="bg-primary absolute right-0 bottom-0 left-0 h-0.5 rounded-full" />
      )}
    </button>
  );
}

export default function TrimsPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [_isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const bookingsData = await getUserBookings();
        setBookings(bookingsData);
      } catch (error) {
        console.error("Error loading bookings:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const upcomingBookings = bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING",
  );
  const historyBookings = bookings.filter(
    (b) =>
      b.status === "COMPLETED" ||
      b.status === "CANCELLED" ||
      b.status === "NO_SHOW",
  );

  const displayBookings =
    activeTab === "upcoming" ? upcomingBookings : historyBookings;

  return (
    <div className="flex flex-col">
      <div className="bg-background sticky top-[57px] z-30 px-4 md:top-[65px] md:px-6">
        <div className="border-border flex border-b">
          <TabButton
            label={t.trims.upcoming}
            count={upcomingBookings.length}
            isActive={activeTab === "upcoming"}
            onClick={() => setActiveTab("upcoming")}
          />
          <TabButton
            label={t.trims.history}
            count={historyBookings.length}
            isActive={activeTab === "history"}
            onClick={() => setActiveTab("history")}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4 md:p-6">
        {displayBookings.length === 0 ? (
          <div className="animate-in fade-in flex flex-col items-center justify-center py-16 text-center duration-300">
            <div className="bg-muted mb-4 rounded-full p-4">
              <HugeiconsIcon
                icon={Calendar03Icon}
                className="text-muted-foreground size-8"
              />
            </div>
            <h3 className="text-lg font-semibold">
              {activeTab === "upcoming"
                ? t.trims.noUpcomingAppointments
                : t.trims.noBookingHistory}
            </h3>
            <p className="text-muted-foreground mt-1 max-w-xs text-sm">
              {activeTab === "upcoming"
                ? t.trims.bookNextTrim
                : t.trims.historyDescription}
            </p>
            {activeTab === "upcoming" && (
              <Button className="mt-4" onClick={() => router.push("/search")}>
                {t.trims.findBarbershop}
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="ml-2 size-4"
                />
              </Button>
            )}
          </div>
        ) : (
          displayBookings.map((booking, index) => (
            <div
              key={booking.id}
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              style={{ animationDelay: `${index * 75}ms` }}
            >
              <BookingCard booking={booking} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

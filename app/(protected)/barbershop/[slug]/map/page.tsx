"use client";

import {
  ArrowLeft01Icon,
  Call02Icon,
  CheckmarkBadge01Icon,
  Clock01Icon,
  Copy01Icon,
  Location01Icon,
  Navigation01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { use } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { mockBarbershops } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const OPERATING_HOURS = [
  { day: "Monday", hours: "09:00 - 20:00", isToday: false },
  { day: "Tuesday", hours: "09:00 - 20:00", isToday: false },
  { day: "Wednesday", hours: "09:00 - 20:00", isToday: false },
  { day: "Thursday", hours: "09:00 - 20:00", isToday: false },
  { day: "Friday", hours: "09:00 - 20:00", isToday: false },
  { day: "Saturday", hours: "09:00 - 18:00", isToday: false },
  { day: "Sunday", hours: "Closed", isToday: false },
];

function getOperatingHoursWithToday() {
  const today = new Date().getDay();
  const dayMap = [6, 0, 1, 2, 3, 4, 5];
  return OPERATING_HOURS.map((item, index) => ({
    ...item,
    isToday: dayMap[today] === index,
  }));
}

export default function MapPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();

  const barbershop = mockBarbershops.find((b) => b.slug === slug);

  if (!barbershop) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Barbershop not found</p>
      </div>
    );
  }

  const fullAddress = `${barbershop.street}, ${barbershop.number} - ${barbershop.neighborhood}, ${barbershop.city} - ${barbershop.state}, ${barbershop.zipCode}`;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(fullAddress);
    toast.success("Address copied to clipboard");
  };

  const handleOpenMaps = () => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
    window.open(mapsUrl, "_blank");
  };

  const handleGetDirections = () => {
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`;
    window.open(directionsUrl, "_blank");
  };

  const operatingHours = getOperatingHoursWithToday();

  return (
    <div className="flex min-h-screen flex-col pb-24">
      {/* Header */}
      <header className="border-border bg-background/95 sticky top-0 z-20 border-b backdrop-blur-lg">
        <div className="flex items-center gap-4 p-4">
          <button
            onClick={() => router.back()}
            className="hover:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
          </button>
          <div className="flex-1">
            <h1 className="font-semibold">Location</h1>
            <p className="text-muted-foreground text-sm">{barbershop.name}</p>
          </div>
        </div>
      </header>

      {/* Map Placeholder */}
      <div className="bg-muted relative h-[40vh] w-full">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-slate-800 to-slate-900 text-white">
          <div className="flex size-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
            <HugeiconsIcon icon={Location01Icon} className="size-8" />
          </div>
          <div className="text-center">
            <p className="text-lg font-medium">Google Maps</p>
            <p className="text-sm text-white/60">Custom theme coming soon</p>
          </div>
          <div className="absolute right-4 bottom-4 left-4 flex justify-center">
            <Button
              onClick={handleOpenMaps}
              variant="secondary"
              className="bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
            >
              <HugeiconsIcon icon={Navigation01Icon} className="mr-2 size-4" />
              Open in Google Maps
            </Button>
          </div>
        </div>

        {/* Pin Marker */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
          <div className="animate-bounce">
            <div className="bg-primary flex size-12 items-center justify-center rounded-full shadow-lg">
              <HugeiconsIcon
                icon={Location01Icon}
                className="size-6 text-white"
              />
            </div>
            <div className="bg-primary mx-auto h-4 w-1 rounded-b-full" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-background relative -mt-6 flex-1 rounded-t-3xl">
        <div className="p-4 md:p-6">
          {/* Barbershop Info */}
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-start gap-3">
              <Image
                src={barbershop.bannerUrl}
                alt={barbershop.name}
                className="size-14 rounded-xl object-cover"
                width={56}
                height={56}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold">{barbershop.name}</h2>
                  {barbershop.isVerified && (
                    <HugeiconsIcon
                      icon={CheckmarkBadge01Icon}
                      className="size-4 text-blue-500"
                    />
                  )}
                </div>
                <p className="text-muted-foreground text-sm">
                  {barbershop.distance} away
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(`tel:${barbershop.phone}`)}
              >
                <HugeiconsIcon icon={Call02Icon} className="mr-1 size-4" />
                Call
              </Button>
            </div>
          </section>

          {/* Address */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-100 duration-500">
            <h3 className="mb-3 font-semibold">Address</h3>
            <div className="border-border bg-card rounded-2xl border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 flex size-10 shrink-0 items-center justify-center rounded-xl">
                    <HugeiconsIcon
                      icon={Location01Icon}
                      className="text-primary size-5"
                    />
                  </div>
                  <div>
                    <p className="font-medium">
                      {barbershop.street}, {barbershop.number}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {barbershop.neighborhood}, {barbershop.city} -{" "}
                      {barbershop.state}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {barbershop.zipCode}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCopyAddress}
                  className="text-muted-foreground hover:text-foreground hover:bg-accent flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors"
                >
                  <HugeiconsIcon icon={Copy01Icon} className="size-5" />
                </button>
              </div>
            </div>
          </section>

          {/* Operating Hours */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-200 duration-500">
            <h3 className="mb-3 font-semibold">Operating Hours</h3>
            <div className="border-border bg-card rounded-2xl border p-4">
              <div className="flex flex-col gap-2">
                {operatingHours.map((item) => (
                  <div
                    key={item.day}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2 transition-colors",
                      item.isToday && "bg-primary/5",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {item.isToday && (
                        <div className="bg-primary size-2 rounded-full" />
                      )}
                      <span
                        className={cn("text-sm", item.isToday && "font-medium")}
                      >
                        {item.day}
                      </span>
                      {item.isToday && (
                        <span className="text-primary text-xs font-medium">
                          (Today)
                        </span>
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-sm",
                        item.hours === "Closed"
                          ? "text-muted-foreground"
                          : item.isToday
                            ? "text-primary font-medium"
                            : "",
                      )}
                    >
                      {item.hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-300 duration-500">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                onClick={handleGetDirections}
              >
                <HugeiconsIcon
                  icon={Navigation01Icon}
                  className="text-primary size-6"
                />
                <span>Get Directions</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col gap-2 py-4"
                onClick={handleCopyAddress}
              >
                <HugeiconsIcon
                  icon={Copy01Icon}
                  className="text-primary size-6"
                />
                <span>Copy Address</span>
              </Button>
            </div>
          </section>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="animate-in slide-in-from-bottom border-border bg-background/95 fixed right-0 bottom-20 left-0 z-10 border-t p-4 backdrop-blur-lg md:bottom-24">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src={barbershop.bannerUrl}
              alt={barbershop.name}
              className="size-12 rounded-xl object-cover"
              width={48}
              height={48}
            />
            <div>
              <p className="font-semibold">{barbershop.name}</p>
              <p className="text-muted-foreground text-sm">
                {barbershop.distance} •{" "}
                {barbershop.isOpen ? "Open now" : "Closed"}
              </p>
            </div>
          </div>
          <Button size="lg" onClick={() => router.push(`/barbershop/${slug}`)}>
            <HugeiconsIcon icon={Clock01Icon} className="mr-2 size-4" />
            Book
          </Button>
        </div>
      </div>
    </div>
  );
}

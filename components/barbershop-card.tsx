"use client";

import {
  CheckmarkBadge01Icon,
  Crown03Icon,
  Home01Icon,
  Location01Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import type { BarbershopWithDetails } from "@/lib/actions";
import { cn } from "@/lib/utils";

interface BarbershopCardProps {
  barbershop: BarbershopWithDetails;
  variant?: "horizontal" | "vertical";
  onClick?: () => void;
}

export function BarbershopCard({
  barbershop,
  variant = "vertical",
  onClick,
}: BarbershopCardProps) {
  const address = `${barbershop.neighborhood}, ${barbershop.city}`;

  if (variant === "horizontal") {
    return (
      <button
        onClick={onClick}
        className="border-border bg-card flex w-full gap-3 rounded-2xl border p-3 text-left transition-all duration-300 hover:shadow-md active:scale-[0.99]"
      >
        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl md:size-24">
          <Image
            src={barbershop.bannerUrl}
            alt={barbershop.name}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
            width={48}
            height={48}
          />
          {barbershop.isPremium && (
            <div className="absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded-full bg-amber-500">
              <HugeiconsIcon icon={Crown03Icon} className="size-3 text-white" />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <h3 className="truncate text-sm font-semibold md:text-base">
                  {barbershop.name}
                </h3>
                {barbershop.isVerified && (
                  <HugeiconsIcon
                    icon={CheckmarkBadge01Icon}
                    className="size-4 shrink-0 text-blue-500"
                  />
                )}
              </div>
              <Badge
                variant={barbershop.isOpen ? "default" : "secondary"}
                className={cn(
                  "shrink-0 text-xs",
                  barbershop.isOpen && "bg-green-500 hover:bg-green-600",
                )}
              >
                {barbershop.isOpen ? "Open" : "Closed"}
              </Badge>
            </div>
            <div className="text-muted-foreground mt-1 flex items-center gap-2 text-xs md:text-sm">
              <div className="flex items-center gap-1">
                <HugeiconsIcon
                  icon={StarIcon}
                  className="size-3.5 fill-yellow-400 text-yellow-400"
                />
                <span className="text-foreground font-medium">
                  {barbershop.averageRating}
                </span>
                <span>({barbershop.totalReviews})</span>
              </div>
              <span>•</span>
              <span>{barbershop.priceRange}</span>
              {barbershop.offersHomeService && (
                <>
                  <span>•</span>
                  <div className="text-primary flex items-center gap-0.5">
                    <HugeiconsIcon icon={Home01Icon} className="size-3" />
                    <span className="text-xs">Home</span>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="text-muted-foreground flex items-center gap-1 text-xs">
            <HugeiconsIcon icon={Location01Icon} className="size-3.5" />
            <span className="truncate">
              {barbershop.distance} • {address}
            </span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="group border-border bg-card flex w-[200px] shrink-0 flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 hover:shadow-lg active:scale-[0.98] md:w-[240px]"
    >
      <div className="relative h-28 w-full overflow-hidden md:h-32">
        <Image
          src={barbershop.bannerUrl}
          alt={barbershop.name}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
          width={48}
          height={48}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          {barbershop.isPremium && (
            <div className="flex size-6 items-center justify-center rounded-full bg-amber-500 shadow-lg">
              <HugeiconsIcon
                icon={Crown03Icon}
                className="size-3.5 text-white"
              />
            </div>
          )}
          <Badge
            variant={barbershop.isOpen ? "default" : "secondary"}
            className={cn(
              "text-xs shadow-lg",
              barbershop.isOpen && "bg-green-500 hover:bg-green-600",
            )}
          >
            {barbershop.isOpen ? "Open" : "Closed"}
          </Badge>
        </div>
        {barbershop.offersHomeService && (
          <div className="bg-primary/90 text-primary-foreground absolute bottom-2 left-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium shadow-lg backdrop-blur-sm">
            <HugeiconsIcon icon={Home01Icon} className="size-3" />
            Home Service
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1.5 p-3">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate text-sm font-semibold">{barbershop.name}</h3>
          {barbershop.isVerified && (
            <HugeiconsIcon
              icon={CheckmarkBadge01Icon}
              className="size-4 shrink-0 text-blue-500"
            />
          )}
        </div>
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1">
            <HugeiconsIcon
              icon={StarIcon}
              className="size-3.5 fill-yellow-400 text-yellow-400"
            />
            <span className="text-foreground font-medium">
              {barbershop.averageRating}
            </span>
            <span>({barbershop.totalReviews})</span>
          </div>
          <span>•</span>
          <span>{barbershop.priceRange}</span>
        </div>
        <div className="text-muted-foreground flex items-center gap-1 text-xs">
          <HugeiconsIcon icon={Location01Icon} className="size-3.5" />
          <span className="truncate">{barbershop.distance}</span>
        </div>
      </div>
    </button>
  );
}

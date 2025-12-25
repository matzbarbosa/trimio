"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Call02Icon,
  CheckmarkBadge01Icon,
  Clock01Icon,
  Crown03Icon,
  FavouriteIcon,
  Home01Icon,
  InstagramIcon,
  Location01Icon,
  Navigation01Icon,
  Share01Icon,
  StarIcon,
  WhatsappIcon,
  WifiIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { use, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  type Barber,
  mockBarbershops,
  mockServices,
  type Service,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function ServiceCard({
  service,
  selected,
  onToggle,
}: {
  service: Service;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all duration-300",
        selected
          ? "border-primary bg-primary/5 ring-primary/20 ring-2"
          : "border-border bg-card hover:bg-accent/50",
      )}
    >
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="font-medium">{service.name}</h4>
          {service.isPopular && (
            <Badge variant="secondary" className="text-xs">
              Popular
            </Badge>
          )}
        </div>
        <p className="text-muted-foreground mt-1 text-sm">
          {service.description}
        </p>
        <div className="text-muted-foreground mt-2 flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1">
            <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
            {service.durationMinutes} min
          </span>
        </div>
      </div>
      <div className="ml-4 flex flex-col items-end gap-2">
        {service.promotionalPrice ? (
          <div className="text-right">
            <span className="text-muted-foreground text-sm line-through">
              R$ {service.price.toFixed(2)}
            </span>
            <p className="text-primary font-bold">
              R$ {service.promotionalPrice.toFixed(2)}
            </p>
          </div>
        ) : (
          <p className="font-bold">R$ {service.price.toFixed(2)}</p>
        )}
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
      </div>
    </button>
  );
}

function BarberCard({
  barber,
  selected,
  onSelect,
}: {
  barber: Barber;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "flex w-32 shrink-0 flex-col items-center gap-2 rounded-2xl border p-3 transition-all duration-300",
        selected
          ? "border-primary bg-primary/5 ring-primary/20 ring-2"
          : "border-border bg-card hover:bg-accent/50",
      )}
    >
      <div className="relative">
        <Image
          src={barber.imageUrl}
          alt={barber.name}
          className="size-16 rounded-full object-cover"
          width={64}
          height={64}
        />
        {selected && (
          <div className="border-background bg-primary absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full border-2">
            <svg
              className="size-3 text-white"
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
          </div>
        )}
      </div>
      <div className="text-center">
        <p className="text-sm font-medium">{barber.name.split(" ")[0]}</p>
        <div className="text-muted-foreground flex items-center justify-center gap-1 text-xs">
          <HugeiconsIcon
            icon={StarIcon}
            className="size-3 fill-yellow-400 text-yellow-400"
          />
          {barber.averageRating}
        </div>
      </div>
    </button>
  );
}

function ReviewCard({
  name,
  rating,
  date,
  comment,
  avatar,
}: {
  name: string;
  rating: number;
  date: string;
  comment: string;
  avatar: string;
}) {
  return (
    <div className="border-border bg-card rounded-2xl border p-4">
      <div className="flex items-start gap-3">
        <Image
          src={avatar}
          alt={name}
          className="size-10 rounded-full object-cover"
          width={40}
          height={40}
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">{name}</h4>
            <span className="text-muted-foreground text-xs">{date}</span>
          </div>
          <div className="mt-1 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <HugeiconsIcon
                key={i}
                icon={StarIcon}
                className={cn(
                  "size-3.5",
                  i < rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground/30",
                )}
              />
            ))}
          </div>
          <p className="text-muted-foreground mt-2 text-sm">{comment}</p>
        </div>
      </div>
    </div>
  );
}

function AmenityBadge({ name }: { name: string }) {
  return (
    <div className="border-border bg-muted/50 flex items-center gap-1.5 rounded-full border px-3 py-1.5">
      <HugeiconsIcon icon={WifiIcon} className="text-primary size-3.5" />
      <span className="text-xs font-medium">{name}</span>
    </div>
  );
}

export default function BarbershopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);

  const barbershop = mockBarbershops.find((b) => b.slug === slug);

  if (!barbershop) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Barbershop not found</p>
      </div>
    );
  }

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  const totalPrice = selectedServices.reduce((sum, id) => {
    const service = mockServices.find((s) => s.id === id);
    return sum + (service?.promotionalPrice ?? service?.price ?? 0);
  }, 0);

  const totalDuration = selectedServices.reduce((sum, id) => {
    const service = mockServices.find((s) => s.id === id);
    return sum + (service?.durationMinutes ?? 0);
  }, 0);

  const handleContinue = () => {
    const serviceIds = selectedServices.join(",");
    const barberParam = selectedBarber ? `&barber=${selectedBarber}` : "";
    router.push(
      `/barbershop/${slug}/booking?services=${serviceIds}${barberParam}`,
    );
  };

  const fullAddress = `${barbershop.street}, ${barbershop.number} - ${barbershop.neighborhood}, ${barbershop.city} - ${barbershop.state}`;

  return (
    <div className="min-h-screen pb-32">
      {/* Hero Image */}
      <div className="relative h-64 w-full md:h-80">
        <Image
          src={barbershop.bannerUrl}
          alt={barbershop.name}
          className="size-full object-cover"
          width={800}
          height={600}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

        {/* Top Navigation */}
        <div className="absolute top-0 right-0 left-0 flex items-center justify-between p-4">
          <button
            onClick={() => router.back()}
            className="flex size-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-all hover:bg-black/50"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className="flex size-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-all hover:bg-black/50"
            >
              <HugeiconsIcon
                icon={FavouriteIcon}
                className={cn(
                  "size-5",
                  isFavorite && "fill-red-500 text-red-500",
                )}
              />
            </button>
            <button className="flex size-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-all hover:bg-black/50">
              <HugeiconsIcon icon={Share01Icon} className="size-5" />
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
          {barbershop.isPremium && (
            <Badge className="bg-amber-500 hover:bg-amber-600">
              <HugeiconsIcon icon={Crown03Icon} className="mr-1 size-3" />
              Premium
            </Badge>
          )}
          <Badge
            variant={barbershop.isOpen ? "default" : "secondary"}
            className={cn(
              barbershop.isOpen && "bg-green-500 hover:bg-green-600",
            )}
          >
            {barbershop.isOpen ? "Open Now" : "Closed"}
          </Badge>
          {barbershop.offersHomeService && (
            <Badge
              variant="outline"
              className="border-white/30 bg-black/30 text-white"
            >
              <HugeiconsIcon icon={Home01Icon} className="mr-1 size-3" />
              Home Service
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="bg-background relative -mt-6 rounded-t-3xl">
        <div className="p-4 md:p-6">
          {/* Header Info */}
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold md:text-3xl">
                    {barbershop.name}
                  </h1>
                  {barbershop.isVerified && (
                    <HugeiconsIcon
                      icon={CheckmarkBadge01Icon}
                      className="size-6 text-blue-500"
                    />
                  )}
                </div>
                <p className="text-muted-foreground mt-1">
                  {barbershop.shortDescription}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={StarIcon}
                  className="size-5 fill-yellow-400 text-yellow-400"
                />
                <span className="font-semibold">
                  {barbershop.averageRating}
                </span>
                <span className="text-muted-foreground">
                  ({barbershop.totalReviews} reviews)
                </span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <span className="text-muted-foreground">
                {barbershop.priceRange}
              </span>
              <Separator orientation="vertical" className="h-4" />
              <span className="text-muted-foreground">
                {barbershop.distance}
              </span>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-100 duration-500">
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => window.open(`tel:${barbershop.phone}`)}
                className="border-border bg-card hover:bg-accent flex flex-col items-center gap-1.5 rounded-2xl border p-3 transition-all"
              >
                <HugeiconsIcon
                  icon={Call02Icon}
                  className="text-primary size-5"
                />
                <span className="text-xs">Call</span>
              </button>
              <button
                onClick={() => router.push(`/barbershop/${slug}/map`)}
                className="border-border bg-card hover:bg-accent flex flex-col items-center gap-1.5 rounded-2xl border p-3 transition-all"
              >
                <HugeiconsIcon
                  icon={Navigation01Icon}
                  className="text-primary size-5"
                />
                <span className="text-xs">Directions</span>
              </button>
              {barbershop.whatsapp && (
                <button
                  onClick={() =>
                    window.open(`https://wa.me/${barbershop.whatsapp}`)
                  }
                  className="border-border bg-card hover:bg-accent flex flex-col items-center gap-1.5 rounded-2xl border p-3 transition-all"
                >
                  <HugeiconsIcon
                    icon={WhatsappIcon}
                    className="size-5 text-green-500"
                  />
                  <span className="text-xs">WhatsApp</span>
                </button>
              )}
              {barbershop.instagram && (
                <button
                  onClick={() =>
                    window.open(`https://instagram.com/${barbershop.instagram}`)
                  }
                  className="border-border bg-card hover:bg-accent flex flex-col items-center gap-1.5 rounded-2xl border p-3 transition-all"
                >
                  <HugeiconsIcon
                    icon={InstagramIcon}
                    className="size-5 text-pink-500"
                  />
                  <span className="text-xs">Instagram</span>
                </button>
              )}
            </div>
          </section>

          {/* Location */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-150 duration-500">
            <button
              onClick={() => router.push(`/barbershop/${slug}/map`)}
              className="border-border bg-card hover:bg-accent/50 flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-all"
            >
              <div className="bg-primary/10 flex size-10 shrink-0 items-center justify-center rounded-xl">
                <HugeiconsIcon
                  icon={Location01Icon}
                  className="text-primary size-5"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">Location</p>
                <p className="text-muted-foreground truncate text-sm">
                  {fullAddress}
                </p>
              </div>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                className="text-muted-foreground size-5"
              />
            </button>
          </section>

          {/* Amenities */}
          {barbershop.amenities.length > 0 && (
            <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-200 duration-500">
              <h2 className="mb-3 text-lg font-semibold">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {barbershop.amenities.map((amenity) => (
                  <AmenityBadge key={amenity} name={amenity} />
                ))}
              </div>
            </section>
          )}

          {/* Barbers */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-250 duration-500">
            <h2 className="mb-3 text-lg font-semibold">Our Barbers</h2>
            <div className="scrollbar-hide -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
              {barbershop.barbers.map((barber) => (
                <BarberCard
                  key={barber.id}
                  barber={barber}
                  selected={selectedBarber === barber.id}
                  onSelect={() =>
                    setSelectedBarber(
                      selectedBarber === barber.id ? null : barber.id,
                    )
                  }
                />
              ))}
            </div>
          </section>

          {/* Services */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-300 duration-500">
            <h2 className="mb-3 text-lg font-semibold">Services</h2>
            <div className="flex flex-col gap-3">
              {mockServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  selected={selectedServices.includes(service.id)}
                  onToggle={() => toggleService(service.id)}
                />
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-350 duration-500">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Reviews</h2>
              <Button variant="ghost" size="sm">
                See all
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="ml-1 size-4"
                />
              </Button>
            </div>
            <div className="flex flex-col gap-3">
              <ReviewCard
                name="Carlos M."
                rating={5}
                date="2 days ago"
                comment="Excellent service! John is a master at his craft. Best haircut I've had in years."
                avatar="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop"
              />
              <ReviewCard
                name="André S."
                rating={4}
                date="1 week ago"
                comment="Great atmosphere and professional service. Will definitely come back!"
                avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
              />
            </div>
          </section>

          {/* About */}
          <section className="animate-in fade-in slide-in-from-bottom-4 mt-6 delay-400 duration-500">
            <h2 className="mb-3 text-lg font-semibold">About</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {barbershop.description}
            </p>
          </section>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      {selectedServices.length > 0 && (
        <div className="animate-in slide-in-from-bottom border-border bg-background/95 fixed right-0 bottom-[70px] left-0 border-t p-4 backdrop-blur-lg duration-300">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
            <div>
              <p className="text-muted-foreground text-sm">
                {selectedServices.length} service
                {selectedServices.length > 1 ? "s" : ""} • {totalDuration} min
              </p>
              <p className="text-xl font-bold">R$ {totalPrice.toFixed(2)}</p>
            </div>
            <Button size="lg" className="px-8" onClick={handleContinue}>
              Continue
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2 size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

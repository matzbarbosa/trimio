"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  ChairBarberIcon,
  Crown03Icon,
  Home04Icon,
  Store01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { SplashScreen } from "@/components/splash-screen";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ONBOARDING_IMAGES = [
  "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&h=600&fit=crop",
];

const ONBOARDING_ICONS = [
  ChairBarberIcon,
  Calendar03Icon,
  Home04Icon,
  Crown03Icon,
];

function OnboardingSlide({
  index,
  title,
  description,
  isActive,
}: {
  index: number;
  title: string;
  description: string;
  isActive: boolean;
}) {
  const Icon = ONBOARDING_ICONS[index];
  const image = ONBOARDING_IMAGES[index];

  return (
    <div className="relative flex h-dvh min-w-0 flex-[0_0_100%] flex-col pb-36">
      {/* Background Image */}
      <div className="relative h-[45%] w-full overflow-hidden">
        <Image
          src={image}
          alt={title}
          className={cn(
            "size-full object-cover transition-transform duration-700",
            isActive ? "scale-100" : "scale-110",
          )}
          width={800}
          height={600}
        />
        <div className="to-background absolute inset-0 bg-gradient-to-b from-black/40 via-black/20" />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="bg-foreground mb-4 flex size-14 items-center justify-center rounded-2xl">
          <HugeiconsIcon icon={Icon} className="text-background size-7" />
        </div>
        <h2 className="mb-2 text-xl font-bold">{title}</h2>
        <p className="text-muted-foreground max-w-xs text-sm">{description}</p>
      </div>
    </div>
  );
}

function UserTypeSelection({
  onSelect,
}: {
  onSelect: (type: "customer" | "barbershop") => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="animate-in fade-in flex h-dvh flex-col duration-300">
      {/* Header */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="bg-foreground mb-4 flex size-16 items-center justify-center rounded-2xl">
          <Trimio />
        </div>
        <h1 className="font-pirata text-3xl tracking-wide">
          {t.common.appName}
        </h1>
        <p className="text-muted-foreground mt-1">{t.common.tagline}</p>
      </div>

      {/* Selection */}
      <div className="flex flex-col gap-3 px-6 pb-10">
        <p className="text-muted-foreground mb-2 text-center text-sm">
          {t.onboarding.userTypeQuestion}
        </p>

        <button
          onClick={() => onSelect("customer")}
          className="group border-border bg-card active:bg-accent flex items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.98]"
        >
          <div className="bg-foreground flex size-12 shrink-0 items-center justify-center rounded-xl">
            <HugeiconsIcon
              icon={UserCircleIcon}
              className="text-background size-6"
            />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">{t.onboarding.imCustomer}</h3>
            <p className="text-muted-foreground text-xs">
              {t.onboarding.customerDescription}
            </p>
          </div>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            className="text-muted-foreground size-5"
          />
        </button>

        <button
          onClick={() => onSelect("barbershop")}
          className="group border-border bg-card active:bg-accent flex items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.98]"
        >
          <div className="bg-foreground flex size-12 shrink-0 items-center justify-center rounded-xl">
            <HugeiconsIcon
              icon={Store01Icon}
              className="text-background size-6"
            />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">{t.onboarding.imBarbershop}</h3>
            <p className="text-muted-foreground text-xs">
              {t.onboarding.barbershopDescription}
            </p>
          </div>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            className="text-muted-foreground size-5"
          />
        </button>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { t } = useTranslation();
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  const onboardingSlides = [
    {
      title: t.onboarding.slide1Title,
      description: t.onboarding.slide1Description,
    },
    {
      title: t.onboarding.slide2Title,
      description: t.onboarding.slide2Description,
    },
    {
      title: t.onboarding.slide3Title,
      description: t.onboarding.slide3Description,
    },
    {
      title: t.onboarding.slide4Title,
      description: t.onboarding.slide4Description,
    },
  ];

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCurrentSlide(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    emblaApi.on("select", onSelect);

    const rafId = requestAnimationFrame(onSelect);

    return () => {
      emblaApi.off("select", onSelect);
      cancelAnimationFrame(rafId);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/home");
    }
  }, [session, isPending, router]);

  const handleSkip = () => {
    setShowOnboarding(false);
  };

  const handleUserTypeSelect = (type: "customer" | "barbershop") => {
    router.push(`/authentication?type=${type}`);
  };

  if (isPending || session?.user) {
    return <SplashScreen />;
  }

  if (!showOnboarding) {
    return <UserTypeSelection onSelect={handleUserTypeSelect} />;
  }

  const isLastSlide = currentSlide === onboardingSlides.length - 1;

  return (
    <div className="bg-background relative h-dvh overflow-hidden">
      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="absolute top-4 right-4 z-10 rounded-full bg-black/30 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm"
      >
        {t.common.skip}
      </button>

      {/* Carousel */}
      <div className="h-full" ref={emblaRef}>
        <div className="flex h-full">
          {onboardingSlides.map((slide, index) => (
            <OnboardingSlide
              key={index}
              index={index}
              title={slide.title}
              description={slide.description}
              isActive={currentSlide === index}
            />
          ))}
        </div>
      </div>

      {/* Bottom Controls - Fixed */}
      <div className="bg-background absolute right-0 bottom-0 left-0 px-6 pt-4 pb-10">
        {/* Dots */}
        <div className="mb-4 flex justify-center gap-2">
          {onboardingSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => emblaApi?.scrollTo(index)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                currentSlide === index
                  ? "bg-foreground w-6"
                  : "bg-muted-foreground/30 w-1.5",
              )}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          {currentSlide > 0 && (
            <Button
              variant="outline"
              size="lg"
              onClick={scrollPrev}
              className="size-12 rounded-xl p-0"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
            </Button>
          )}
          <Button
            size="lg"
            className="h-12 flex-1 rounded-xl"
            onClick={isLastSlide ? handleSkip : scrollNext}
          >
            {isLastSlide ? t.common.getStarted : t.common.next}
          </Button>
        </div>
      </div>
    </div>
  );
}

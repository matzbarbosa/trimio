"use client";

import {
  ArrowRight01Icon,
  Calendar03Icon,
  ChampionIcon,
  Clock01Icon,
  Crown03Icon,
  Diamond02Icon,
  FavouriteIcon,
  Home01Icon,
  Location01Icon,
  Route02Icon,
  WavingHand01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { BarbershopCard } from "@/components/barbershop-card";
import { BookingCard } from "@/components/booking-card";
import { SectionHeader } from "@/components/section-header";
import { SubscriptionBanner } from "@/components/subscription-banner";
import { Button } from "@/components/ui/button";
import {
  type BarbershopWithDetails,
  type BookingWithDetails,
  getBarbershops,
  getServiceCategories,
  getUserBookings,
  getUserSubscriptionInfo,
  type ServiceCategoryInfo,
} from "@/lib/actions";
import { useSession } from "@/lib/auth-client";
import { useTranslation } from "@/lib/i18n";

function QuickActionButton({
  icon,
  label,
  onClick,
  highlight = false,
}: {
  icon: typeof Calendar03Icon;
  label: string;
  onClick?: () => void;
  highlight?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-2 rounded-2xl p-3 transition-all duration-300 active:scale-95 ${
        highlight
          ? "bg-primary text-primary-foreground shadow-primary/25 shadow-lg"
          : "border-border bg-card hover:bg-accent/50 border"
      }`}
    >
      <div
        className={`rounded-xl p-2.5 ${highlight ? "bg-white/20" : "bg-primary/10"}`}
      >
        <HugeiconsIcon
          icon={icon}
          className={`size-5 ${highlight ? "text-white" : "text-primary"}`}
        />
      </div>
      <span className="text-center text-xs font-medium">{label}</span>
    </button>
  );
}

function CategoryChip({
  name,
  onClick,
}: {
  name: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="border-border bg-card hover:bg-accent shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-95"
    >
      {name}
    </button>
  );
}

export default function HomePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t } = useTranslation();

  const [barbershops, setBarbershops] = useState<BarbershopWithDetails[]>([]);
  const [categories, setCategories] = useState<ServiceCategoryInfo[]>([]);
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [subscription, setSubscription] =
    useState<Awaited<ReturnType<typeof getUserSubscriptionInfo>>>(null);
  const [userCity, setUserCity] = useState<string>("Pouso Alegre");
  const [_isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [shopsData, categoriesData, bookingsData, subscriptionData] =
          await Promise.all([
            getBarbershops({ limit: 20, city: userCity }),
            getServiceCategories(),
            getUserBookings(),
            getUserSubscriptionInfo(),
          ]);
        setBarbershops(shopsData);
        setCategories(categoriesData);
        setBookings(bookingsData);
        setSubscription(subscriptionData);
      } catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [userCity]);

  const upcomingBooking = bookings.find(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING",
  );
  const nearbyShops = barbershops.slice(0, 4);
  const topRatedShops = [...barbershops].sort(
    (a, b) => b.averageRating - a.averageRating,
  );
  const premiumShops = barbershops.filter((s) => s.isPremium);

  return (
    <div className="flex flex-col gap-6 p-4 pb-8 md:p-6">
      <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">
              {t.home.welcomeBack}
            </p>
            <h1 className="flex items-center gap-2 text-2xl font-bold md:text-3xl">
              {session?.user?.name.split(" ")[0] || ""}
              {subscription && subscription.plan.slug === "club-pro" && (
                <HugeiconsIcon
                  icon={Crown03Icon}
                  className="size-5 text-amber-500 dark:text-amber-400"
                />
              )}
              {subscription && subscription.plan.slug === "club-premium" && (
                <HugeiconsIcon
                  icon={Diamond02Icon}
                  className="size-5 text-purple-500 dark:text-purple-400"
                />
              )}
              {(!subscription || subscription.plan.isFree) && (
                <HugeiconsIcon icon={WavingHand01Icon} className="size-5" />
              )}
            </h1>
            <button
              onClick={() => router.push("/profile/locations")}
              className="text-muted-foreground hover:text-foreground mt-0.5 flex items-center gap-1 text-xs transition-colors"
            >
              <HugeiconsIcon icon={Location01Icon} className="size-3" />
              <span>{userCity}</span>
            </button>
          </div>
          {subscription && subscription.plan.slug === "club-pro" && (
            <div className="flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1.5 text-amber-600 dark:text-amber-400">
              <HugeiconsIcon icon={Crown03Icon} className="size-4" />
              <span className="text-xs font-semibold">Pro</span>
            </div>
          )}
          {subscription && subscription.plan.slug === "club-premium" && (
            <div className="flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1.5 text-purple-600 dark:text-purple-400">
              <HugeiconsIcon icon={Diamond02Icon} className="size-4" />
              <span className="text-xs font-semibold">Premium</span>
            </div>
          )}
        </div>
        {/* <div className="relative">
          <HugeiconsIcon
            icon={Search02Icon}
            className="text-muted-foreground absolute top-1/2 left-4 size-5 -translate-y-1/2"
          />
          <input
            type="text"
            placeholder={t.home.searchPlaceholder}
            onClick={() => router.push("/search")}
            readOnly
            className="border-border bg-muted/50 placeholder:text-muted-foreground focus:border-primary hover:bg-muted/70 w-full cursor-pointer rounded-2xl border py-3.5 pr-4 pl-12 text-sm transition-all"
          />
        </div> */}
      </section>

      <section className="animate-in fade-in slide-in-from-bottom-4 delay-100 duration-500">
        <div className="grid grid-cols-4 gap-2">
          <QuickActionButton
            icon={Calendar03Icon}
            label={t.home.bookNow}
            onClick={() => router.push("/search")}
            highlight
          />
          <QuickActionButton
            icon={Home01Icon}
            label={t.home.atHome}
            onClick={() => router.push("/search?homeService=true")}
          />
          <QuickActionButton
            icon={FavouriteIcon}
            label={t.home.favorites}
            onClick={() => router.push("/favorites")}
          />
          <QuickActionButton
            icon={Clock01Icon}
            label={t.home.history}
            onClick={() => router.push("/trims")}
          />
        </div>
      </section>

      {upcomingBooking && (
        <section className="animate-in fade-in slide-in-from-bottom-4 delay-150 duration-500">
          <SectionHeader title={t.home.yourNextTrim} />
          <div className="mt-3">
            <BookingCard booking={upcomingBooking} variant="compact" />
          </div>
        </section>
      )}

      <section className="animate-in fade-in slide-in-from-bottom-4 delay-200 duration-500">
        <SubscriptionBanner
          subscription={subscription}
          onUpgrade={() => router.push("/subscription")}
          onManage={() => router.push("/subscription")}
        />
      </section>

      <section className="animate-in fade-in slide-in-from-bottom-4 delay-300 duration-500">
        <SectionHeader title={t.home.browseByCategory} />
        <div className="scrollbar-hide -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:-mx-6 md:px-6">
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              name={cat.name}
              onClick={() => router.push(`/search?category=${cat.slug}`)}
            />
          ))}
        </div>
      </section>

      <section className="animate-in fade-in slide-in-from-bottom-4 delay-350 duration-500">
        <SectionHeader
          title={t.home.nearbyBarbershops}
          icon={Route02Icon}
          onAction={() => router.push("/search")}
        />
        <div className="scrollbar-hide -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
          {nearbyShops.map((shop) => (
            <BarbershopCard
              key={shop.id}
              barbershop={shop}
              variant="vertical"
              onClick={() => router.push(`/barbershop/${shop.slug}`)}
            />
          ))}
        </div>
      </section>

      {premiumShops.length > 0 && (
        <section className="animate-in fade-in slide-in-from-bottom-4 delay-400 duration-500">
          <SectionHeader
            title={t.home.premiumPartners}
            icon={Crown03Icon}
            onAction={() => router.push("/search?premium=true")}
          />
          <div className="scrollbar-hide -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
            {premiumShops.map((shop) => (
              <BarbershopCard
                key={shop.id}
                barbershop={shop}
                variant="vertical"
                onClick={() => router.push(`/barbershop/${shop.slug}`)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="animate-in fade-in slide-in-from-bottom-4 delay-450 duration-500">
        <SectionHeader
          title={t.home.topRated}
          icon={ChampionIcon}
          onAction={() => router.push("/search?sort=rating")}
        />
        <div className="mt-3 flex flex-col gap-3">
          {topRatedShops.slice(0, 3).map((shop) => (
            <BarbershopCard
              key={shop.id}
              barbershop={shop}
              variant="horizontal"
              onClick={() => router.push(`/barbershop/${shop.slug}`)}
            />
          ))}
        </div>
      </section>

      {!upcomingBooking && (
        <section className="animate-in fade-in slide-in-from-bottom-4 delay-500 duration-500">
          <div className="border-border from-muted/50 to-muted/30 rounded-2xl border border-dashed bg-gradient-to-br p-6 text-center">
            <div className="bg-primary/10 mx-auto mb-3 flex size-12 items-center justify-center rounded-full">
              <HugeiconsIcon
                icon={Calendar03Icon}
                className="text-primary size-6"
              />
            </div>
            <h3 className="font-semibold">{t.home.noUpcomingAppointments}</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {t.home.bookNextTrim}
            </p>
            <Button className="mt-4" onClick={() => router.push("/search")}>
              {t.home.findBarbershop}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2 size-4" />
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

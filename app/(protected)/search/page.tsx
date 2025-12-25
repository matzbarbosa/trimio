"use client";

import {
  Cancel01Icon,
  CheckmarkBadge01Icon,
  FilterIcon,
  Home01Icon,
  Location01Icon,
  Search02Icon,
  SortingIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { BarbershopCard } from "@/components/barbershop-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  type BarbershopWithDetails,
  getBarbershops,
  getServiceCategories,
  type ServiceCategoryInfo,
} from "@/lib/actions";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function useFilters() {
  const { t } = useTranslation();
  return [
    { id: "all", label: t.common.all, icon: null },
    { id: "open", label: t.search.openNow, icon: null },
    { id: "nearby", label: t.search.nearby, icon: Location01Icon },
    { id: "top-rated", label: t.search.topRated, icon: StarIcon },
    { id: "home-service", label: t.search.homeService, icon: Home01Icon },
    { id: "verified", label: t.search.verified, icon: CheckmarkBadge01Icon },
  ];
}

function useSortOptions() {
  const { t } = useTranslation();
  return [
    { id: "distance", label: t.search.nearest },
    { id: "rating", label: t.search.topRated },
    { id: "popular", label: t.search.mostPopular },
    { id: "price-low", label: t.search.priceLowToHigh },
  ];
}

function FilterChip({
  label,
  icon,
  isActive,
  onClick,
}: {
  label: string;
  icon?: typeof Location01Icon | null;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-95",
        isActive
          ? "bg-primary text-primary-foreground shadow-primary/25 shadow-md"
          : "bg-muted text-muted-foreground hover:bg-accent",
      )}
    >
      {icon && <HugeiconsIcon icon={icon} className="size-3.5" />}
      {label}
    </button>
  );
}

function CategoryChip({
  name,
  isActive,
  onClick,
}: {
  name: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95",
        isActive
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-card text-muted-foreground hover:border-primary/50",
      )}
    >
      {name}
    </button>
  );
}

function ActiveFilterBadge({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <Badge variant="secondary" className="gap-1 pr-1">
      {label}
      <button
        onClick={onRemove}
        className="hover:bg-muted rounded-full p-0.5 transition-colors"
      >
        <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
      </button>
    </Badge>
  );
}

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const filters = useFilters();
  const sortOptions = useSortOptions();

  // Initialize state from URL parameters
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>(["all"]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("distance");
  const [barbershops, setBarbershops] = useState<BarbershopWithDetails[]>([]);
  const [categories, setCategories] = useState<ServiceCategoryInfo[]>([]);
  const [_isLoading, setIsLoading] = useState(true);
  const [userCity] = useState<string>("Pouso Alegre");

  // Parse URL parameters on mount
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    const homeServiceParam = searchParams.get("homeService");
    const premiumParam = searchParams.get("premium");
    const sortParam = searchParams.get("sort");
    const queryParam = searchParams.get("q");

    const newFilters: string[] = [];

    if (homeServiceParam === "true") {
      newFilters.push("home-service");
    }
    if (premiumParam === "true") {
      newFilters.push("verified");
    }

    setActiveFilters(newFilters.length > 0 ? newFilters : ["all"]);

    if (sortParam === "rating") {
      setSortBy("rating");
    } else if (sortParam === "popular") {
      setSortBy("popular");
    }

    if (queryParam) {
      setSearchQuery(queryParam);
    }

    // Category will be set after categories are loaded
    if (categoryParam) {
      setActiveCategory(categoryParam);
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadData() {
      try {
        const [shopsData, categoriesData] = await Promise.all([
          getBarbershops({ limit: 50, city: userCity }),
          getServiceCategories(),
        ]);
        setBarbershops(shopsData);
        setCategories(categoriesData);

        // Set category from URL after categories load
        const categoryParam = searchParams.get("category");
        if (categoryParam && categoriesData.length > 0) {
          const matchedCategory = categoriesData.find(
            (c) => c.slug === categoryParam || c.id === categoryParam,
          );
          if (matchedCategory) {
            setActiveCategory(matchedCategory.id);
          }
        }
      } catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [userCity, searchParams]);

  const toggleFilter = (filterId: string) => {
    if (filterId === "all") {
      setActiveFilters(["all"]);
    } else {
      setActiveFilters((prev) => {
        const withoutAll = prev.filter((f) => f !== "all");
        if (prev.includes(filterId)) {
          const newFilters = withoutAll.filter((f) => f !== filterId);
          return newFilters.length === 0 ? ["all"] : newFilters;
        }
        return [...withoutAll, filterId];
      });
    }
  };

  const filteredShops = barbershops
    .filter((shop) => {
      const matchesSearch =
        shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.neighborhood.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.city.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesFilters =
        activeFilters.includes("all") ||
        (activeFilters.includes("open") && shop.isOpen) ||
        (activeFilters.includes("nearby") && parseFloat(shop.distance) < 2) ||
        (activeFilters.includes("top-rated") && shop.averageRating >= 4.5) ||
        (activeFilters.includes("home-service") && shop.offersHomeService) ||
        (activeFilters.includes("verified") && shop.isVerified);

      return matchesSearch && matchesFilters;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.averageRating - a.averageRating;
        case "popular":
          return b.totalBookings - a.totalBookings;
        case "distance":
        default:
          return parseFloat(a.distance) - parseFloat(b.distance);
      }
    });

  const hasActiveFilters = !activeFilters.includes("all") || activeCategory;

  return (
    <div className="flex flex-col">
      <div className="bg-background sticky top-[57px] z-30 space-y-3 px-4 pb-3 md:top-[65px] md:px-6">
        <div className="relative">
          <HugeiconsIcon
            icon={Search02Icon}
            className="text-muted-foreground absolute top-1/2 left-4 size-5 -translate-y-1/2"
          />
          <input
            type="text"
            placeholder={t.search.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-border bg-muted/50 placeholder:text-muted-foreground focus:border-primary focus:ring-primary w-full rounded-2xl border py-3.5 pr-12 pl-12 text-sm transition-all focus:ring-1 focus:outline-none"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-1.5 -translate-y-1/2"
          >
            <HugeiconsIcon icon={FilterIcon} className="size-5" />
          </Button>
        </div>

        <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 md:-mx-6 md:px-6">
          {filters.map((filter) => (
            <FilterChip
              key={filter.id}
              label={filter.label}
              icon={filter.icon}
              isActive={activeFilters.includes(filter.id)}
              onClick={() => toggleFilter(filter.id)}
            />
          ))}
        </div>

        <div className="scrollbar-hide -mx-4 flex gap-1.5 overflow-x-auto px-4 md:-mx-6 md:px-6">
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              name={cat.name}
              isActive={activeCategory === cat.id}
              onClick={() =>
                setActiveCategory(activeCategory === cat.id ? null : cat.id)
              }
            />
          ))}
        </div>
      </div>

      <Separator />

      <div className="p-4 md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground text-sm">
              <span className="text-foreground font-semibold">
                {filteredShops.length}
              </span>{" "}
              {filteredShops.length !== 1
                ? t.search.barbershops
                : t.search.barbershop}
            </p>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground h-auto p-0 text-xs"
                onClick={() => {
                  setActiveFilters(["all"]);
                  setActiveCategory(null);
                }}
              >
                {t.common.clearAll}
              </Button>
            )}
          </div>
          <Button variant="ghost" size="sm" className="gap-1.5 text-sm">
            <HugeiconsIcon icon={SortingIcon} className="size-4" />
            {sortOptions.find((s) => s.id === sortBy)?.label}
          </Button>
        </div>

        {hasActiveFilters && (
          <div className="mb-4 flex flex-wrap gap-2">
            {activeFilters
              .filter((f) => f !== "all")
              .map((filterId) => (
                <ActiveFilterBadge
                  key={filterId}
                  label={filters.find((f) => f.id === filterId)?.label || ""}
                  onRemove={() => toggleFilter(filterId)}
                />
              ))}
            {activeCategory && (
              <ActiveFilterBadge
                label={
                  categories.find((c) => c.id === activeCategory)?.name || ""
                }
                onRemove={() => setActiveCategory(null)}
              />
            )}
          </div>
        )}

        {filteredShops.length === 0 ? (
          <div className="animate-in fade-in flex flex-col items-center justify-center py-16 text-center duration-300">
            <div className="bg-muted mb-4 rounded-full p-4">
              <HugeiconsIcon
                icon={Search02Icon}
                className="text-muted-foreground size-8"
              />
            </div>
            <h3 className="text-lg font-semibold">{t.search.noResultsFound}</h3>
            <p className="text-muted-foreground mt-1 max-w-xs text-sm">
              {t.search.noResultsDescription}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setActiveFilters(["all"]);
                setActiveCategory(null);
              }}
            >
              {t.search.clearAllFilters}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredShops.map((shop, index) => (
              <div
                key={shop.id}
                className="animate-in fade-in slide-in-from-bottom-2 duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <BarbershopCard
                  barbershop={shop}
                  variant="horizontal"
                  onClick={() => router.push(`/barbershop/${shop.slug}`)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4 p-4">
          <div className="bg-muted/50 h-12 w-full animate-pulse rounded-2xl" />
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-muted/50 h-8 w-20 animate-pulse rounded-full"
              />
            ))}
          </div>
          <div className="flex flex-col gap-3 pt-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-muted/50 h-24 animate-pulse rounded-xl"
              />
            ))}
          </div>
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}

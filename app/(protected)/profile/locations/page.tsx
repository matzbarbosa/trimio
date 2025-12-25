"use client";

import {
  Add01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  Location01Icon,
  Navigation03Icon,
  Search02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { getUserSubscriptionInfo } from "@/lib/actions";
import { cn } from "@/lib/utils";

interface SavedLocation {
  id: string;
  city: string;
  state: string;
  isDefault: boolean;
}

const availableCities = [
  { city: "Pouso Alegre", state: "MG" },
  { city: "São Paulo", state: "SP" },
  { city: "Rio de Janeiro", state: "RJ" },
  { city: "Belo Horizonte", state: "MG" },
  { city: "Campinas", state: "SP" },
  { city: "Curitiba", state: "PR" },
  { city: "Porto Alegre", state: "RS" },
  { city: "Salvador", state: "BA" },
  { city: "Fortaleza", state: "CE" },
  { city: "Brasília", state: "DF" },
];

export default function LocationsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([
    { id: "1", city: "Pouso Alegre", state: "MG", isDefault: true },
  ]);
  const [currentCity, setCurrentCity] = useState("Pouso Alegre");
  const [isSearching, setIsSearching] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [_isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadSubscription() {
      try {
        const subscription = await getUserSubscriptionInfo();
        setIsPremium(subscription ? !subscription.plan.isFree : false);
      } catch (error) {
        console.error("Error loading subscription:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadSubscription();
  }, []);

  const filteredCities = availableCities.filter(
    (loc) =>
      loc.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.state.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const maxLocations = isPremium ? 5 : 1;
  const canAddMore = savedLocations.length < maxLocations;

  const handleAddLocation = (city: string, state: string) => {
    if (!canAddMore) return;

    const exists = savedLocations.some((l) => l.city === city);
    if (exists) return;

    const newLocation: SavedLocation = {
      id: Date.now().toString(),
      city,
      state,
      isDefault: savedLocations.length === 0,
    };

    setSavedLocations([...savedLocations, newLocation]);
    setSearchQuery("");
    setIsSearching(false);
  };

  const handleRemoveLocation = (id: string) => {
    const location = savedLocations.find((l) => l.id === id);
    if (location?.isDefault && savedLocations.length > 1) {
      const remaining = savedLocations.filter((l) => l.id !== id);
      remaining[0].isDefault = true;
      setSavedLocations(remaining);
    } else {
      setSavedLocations(savedLocations.filter((l) => l.id !== id));
    }
  };

  const handleSetDefault = (id: string) => {
    setSavedLocations(
      savedLocations.map((l) => ({
        ...l,
        isDefault: l.id === id,
      })),
    );
  };

  return (
    <div className="flex flex-col gap-6 p-4 pb-8 md:p-6">
      <div>
        <h1 className="text-2xl font-bold">Localizações</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Gerencie suas localizações para ver barbearias próximas
        </p>
      </div>

      <div className="border-border bg-card rounded-2xl border p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-blue-500/10">
            <HugeiconsIcon
              icon={Navigation03Icon}
              className="size-5 text-blue-600"
            />
          </div>
          <div className="flex-1">
            <p className="text-muted-foreground text-xs">Localização atual</p>
            <p className="font-semibold">{currentCity}, MG</p>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Localizações salvas</h2>
          <span className="text-muted-foreground text-xs">
            {savedLocations.length}/{maxLocations}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {savedLocations.map((location) => (
            <div
              key={location.id}
              className={cn(
                "border-border bg-card flex items-center gap-3 rounded-xl border p-3",
                location.isDefault && "border-primary/30 bg-primary/5",
              )}
            >
              <div
                className={cn(
                  "flex size-10 items-center justify-center rounded-full",
                  location.isDefault ? "bg-primary/10" : "bg-muted",
                )}
              >
                <HugeiconsIcon
                  icon={Location01Icon}
                  className={cn(
                    "size-5",
                    location.isDefault
                      ? "text-primary"
                      : "text-muted-foreground",
                  )}
                />
              </div>
              <div className="flex-1">
                <p className="font-medium">{location.city}</p>
                <p className="text-muted-foreground text-xs">
                  {location.state}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {!location.isDefault && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => handleSetDefault(location.id)}
                  >
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      className="size-4"
                    />
                  </Button>
                )}
                {location.isDefault && (
                  <span className="text-primary bg-primary/10 rounded-full px-2 py-0.5 text-xs font-medium">
                    Padrão
                  </span>
                )}
                {savedLocations.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-red-500 hover:text-red-600"
                    onClick={() => handleRemoveLocation(location.id)}
                  >
                    <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {isSearching ? (
        <div className="border-border bg-card rounded-2xl border p-4">
          <div className="relative mb-3">
            <HugeiconsIcon
              icon={Search02Icon}
              className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
            />
            <input
              type="text"
              placeholder="Buscar cidade..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="border-border bg-muted/50 placeholder:text-muted-foreground focus:border-primary w-full rounded-xl border py-2.5 pr-4 pl-10 text-sm transition-colors focus:outline-none"
            />
          </div>

          <div className="max-h-48 overflow-y-auto">
            {filteredCities.length === 0 ? (
              <p className="text-muted-foreground py-4 text-center text-sm">
                Nenhuma cidade encontrada
              </p>
            ) : (
              <div className="flex flex-col gap-1">
                {filteredCities.map((loc) => {
                  const isSaved = savedLocations.some(
                    (l) => l.city === loc.city,
                  );
                  return (
                    <button
                      key={`${loc.city}-${loc.state}`}
                      onClick={() =>
                        !isSaved && handleAddLocation(loc.city, loc.state)
                      }
                      disabled={isSaved}
                      className={cn(
                        "flex items-center gap-3 rounded-lg p-2 text-left transition-colors",
                        isSaved
                          ? "cursor-not-allowed opacity-50"
                          : "hover:bg-muted",
                      )}
                    >
                      <HugeiconsIcon
                        icon={Location01Icon}
                        className="text-muted-foreground size-4"
                      />
                      <span className="text-sm">
                        {loc.city}, {loc.state}
                      </span>
                      {isSaved && (
                        <span className="text-muted-foreground ml-auto text-xs">
                          Salva
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full"
            onClick={() => {
              setIsSearching(false);
              setSearchQuery("");
            }}
          >
            Cancelar
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setIsSearching(true)}
          disabled={!canAddMore}
        >
          <HugeiconsIcon icon={Add01Icon} className="mr-2 size-4" />
          Adicionar localização
        </Button>
      )}

      {!isPremium && savedLocations.length >= maxLocations && (
        <div className="border-border rounded-2xl border bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-orange-500/10 p-4">
          <p className="text-sm font-medium">Quer salvar mais localizações?</p>
          <p className="text-muted-foreground mt-1 text-xs">
            Assine o Trimio Club Pro ou Premium para salvar até 5 localizações.
          </p>
          <Button
            size="sm"
            className="mt-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600"
            onClick={() => router.push("/subscription")}
          >
            Ver planos
          </Button>
        </div>
      )}
    </div>
  );
}

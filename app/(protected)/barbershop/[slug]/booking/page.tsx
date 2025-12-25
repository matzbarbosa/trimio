"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { type Barber, mockBarbershops, mockServices } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
];

const UNAVAILABLE_SLOTS = ["10:00", "14:30", "16:00"];

function StepIndicator({
  currentStep,
  steps,
}: {
  currentStep: number;
  steps: string[];
}) {
  return (
    <div className="flex items-center justify-center gap-2">
      {steps.map((step, index) => (
        <div key={step} className="flex items-center gap-2">
          <div
            className={cn(
              "flex size-8 items-center justify-center rounded-full text-sm font-medium transition-all",
              index < currentStep
                ? "bg-primary text-primary-foreground"
                : index === currentStep
                  ? "bg-primary text-primary-foreground ring-primary/30 ring-4"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {index < currentStep ? (
              <HugeiconsIcon icon={CheckmarkCircle01Icon} className="size-5" />
            ) : (
              index + 1
            )}
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "h-0.5 w-8 transition-all",
                index < currentStep ? "bg-primary" : "bg-muted",
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function BarberSelectionCard({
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
        "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-300",
        selected
          ? "border-primary bg-primary/5 ring-primary/20 ring-2"
          : "border-border bg-card hover:bg-accent/50",
      )}
    >
      <div className="relative">
        <Image
          src={barber.imageUrl}
          alt={barber.name}
          className="size-14 rounded-full object-cover"
          width={56}
          height={56}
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
      <div className="flex-1">
        <h4 className="font-medium">{barber.name}</h4>
        <p className="text-muted-foreground text-sm">
          {barber.specialties.slice(0, 2).join(" • ")}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          {barber.yearsOfExperience} years experience
        </p>
      </div>
    </button>
  );
}

function TimeSlotButton({
  time,
  selected,
  unavailable,
  onSelect,
}: {
  time: string;
  selected: boolean;
  unavailable: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      disabled={unavailable}
      className={cn(
        "rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-200",
        selected
          ? "border-primary bg-primary text-primary-foreground"
          : unavailable
            ? "border-border bg-muted/50 text-muted-foreground cursor-not-allowed opacity-50"
            : "border-border bg-card hover:border-primary hover:bg-primary/5",
      )}
    >
      {time}
    </button>
  );
}

// function ServiceSummaryCard({ service }: { service: Service }) {
//   return (
//     <div className="flex items-center justify-between py-2">
//       <div>
//         <p className="font-medium">{service.name}</p>
//         <p className="text-muted-foreground text-sm">
//           {service.durationMinutes} min
//         </p>
//       </div>
//       <p className="font-medium">
//         R$ {(service.promotionalPrice ?? service.price).toFixed(2)}
//       </p>
//     </div>
//   );
// }

export default function BookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const serviceIds = searchParams.get("services")?.split(",") || [];
  const initialBarber = searchParams.get("barber");

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(
    initialBarber,
  );
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const barbershop = mockBarbershops.find((b) => b.slug === slug);
  const selectedServices = mockServices.filter((s) =>
    serviceIds.includes(s.id),
  );

  const steps = ["Barber", "Date", "Time"];

  const totalPrice = useMemo(
    () =>
      selectedServices.reduce(
        (sum, s) => sum + (s.promotionalPrice ?? s.price),
        0,
      ),
    [selectedServices],
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0),
    [selectedServices],
  );

  if (!barbershop) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Barbershop not found</p>
      </div>
    );
  }

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return selectedBarber !== null;
      case 1:
        return selectedDate !== undefined;
      case 2:
        return selectedTime !== null;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      const dateStr = selectedDate?.toISOString().split("T")[0];
      router.push(
        `/barbershop/${slug}/booking/confirm?services=${serviceIds.join(",")}&barber=${selectedBarber}&date=${dateStr}&time=${selectedTime}`,
      );
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    } else {
      router.back();
    }
  };

  const selectedBarberData = barbershop.barbers.find(
    (b) => b.id === selectedBarber,
  );

  const formatSelectedDate = () => {
    if (!selectedDate) return "";
    return selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-border bg-background/95 sticky top-0 z-10 border-b backdrop-blur-lg">
        <div className="flex items-center gap-4 p-4">
          <button
            onClick={handleBack}
            className="hover:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
          </button>
          <div className="flex-1">
            <h1 className="font-semibold">Book Appointment</h1>
            <p className="text-muted-foreground text-sm">{barbershop.name}</p>
          </div>
        </div>
        <div className="px-4 pb-4">
          <StepIndicator currentStep={currentStep} steps={steps} />
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 p-4 pb-32">
        {/* Step 0: Barber Selection */}
        {currentStep === 0 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="mb-2 text-xl font-bold">Choose your barber</h2>
            <p className="text-muted-foreground mb-6">
              Select the professional you prefer
            </p>
            <div className="flex flex-col gap-3">
              {barbershop.barbers.map((barber) => (
                <BarberSelectionCard
                  key={barber.id}
                  barber={barber}
                  selected={selectedBarber === barber.id}
                  onSelect={() => setSelectedBarber(barber.id)}
                />
              ))}
              <button
                onClick={() => setSelectedBarber("any")}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-300",
                  selectedBarber === "any"
                    ? "border-primary bg-primary/5 ring-primary/20 ring-2"
                    : "border-border bg-card hover:bg-accent/50",
                )}
              >
                <div className="bg-muted flex size-14 items-center justify-center rounded-full">
                  <HugeiconsIcon
                    icon={UserIcon}
                    className="text-muted-foreground size-6"
                  />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">No preference</h4>
                  <p className="text-muted-foreground text-sm">
                    Any available barber
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Date Selection */}
        {currentStep === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="mb-2 text-xl font-bold">Select a date</h2>
            <p className="text-muted-foreground mb-6">
              Choose your preferred appointment date
            </p>
            <div className="border-border bg-card flex justify-center rounded-2xl border p-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={(date) => date < new Date() || date.getDay() === 0}
                className="rounded-xl"
              />
            </div>
            {selectedDate && (
              <div className="bg-primary/5 border-primary/20 mt-4 flex items-center gap-3 rounded-2xl border p-4">
                <HugeiconsIcon
                  icon={Calendar03Icon}
                  className="text-primary size-5"
                />
                <p className="font-medium">{formatSelectedDate()}</p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Time Selection */}
        {currentStep === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="mb-2 text-xl font-bold">Select a time</h2>
            <p className="text-muted-foreground mb-6">
              Available slots for {formatSelectedDate()}
            </p>

            <div className="mb-6">
              <h3 className="text-muted-foreground mb-3 text-sm font-medium">
                Morning
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {TIME_SLOTS.filter((t) => parseInt(t.split(":")[0]) < 12).map(
                  (time) => (
                    <TimeSlotButton
                      key={time}
                      time={time}
                      selected={selectedTime === time}
                      unavailable={UNAVAILABLE_SLOTS.includes(time)}
                      onSelect={() => setSelectedTime(time)}
                    />
                  ),
                )}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-muted-foreground mb-3 text-sm font-medium">
                Afternoon
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {TIME_SLOTS.filter(
                  (t) =>
                    parseInt(t.split(":")[0]) >= 12 &&
                    parseInt(t.split(":")[0]) < 18,
                ).map((time) => (
                  <TimeSlotButton
                    key={time}
                    time={time}
                    selected={selectedTime === time}
                    unavailable={UNAVAILABLE_SLOTS.includes(time)}
                    onSelect={() => setSelectedTime(time)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-muted-foreground mb-3 text-sm font-medium">
                Evening
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {TIME_SLOTS.filter((t) => parseInt(t.split(":")[0]) >= 18).map(
                  (time) => (
                    <TimeSlotButton
                      key={time}
                      time={time}
                      selected={selectedTime === time}
                      unavailable={UNAVAILABLE_SLOTS.includes(time)}
                      onSelect={() => setSelectedTime(time)}
                    />
                  ),
                )}
              </div>
            </div>

            {selectedTime && (
              <div className="bg-primary/5 border-primary/20 mt-6 flex items-center gap-3 rounded-2xl border p-4">
                <HugeiconsIcon
                  icon={Clock01Icon}
                  className="text-primary size-5"
                />
                <div>
                  <p className="font-medium">
                    {formatSelectedDate()} at {selectedTime}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Duration: ~{totalDuration} minutes
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Summary & CTA */}
      <div className="border-border bg-background/95 fixed right-0 bottom-[70px] left-0 border-t p-4 backdrop-blur-lg">
        <div className="mx-auto max-w-lg">
          {/* Summary */}
          <div className="bg-muted/50 mb-4 rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-muted-foreground text-sm">
                {selectedServices.length} service
                {selectedServices.length > 1 ? "s" : ""}
              </span>
              <span className="text-muted-foreground text-sm">
                ~{totalDuration} min
              </span>
            </div>
            {selectedBarberData && (
              <div className="mb-2 flex items-center gap-2">
                <Image
                  src={selectedBarberData.imageUrl}
                  alt={selectedBarberData.name}
                  className="size-6 rounded-full object-cover"
                  width={24}
                  height={24}
                />
                <span className="text-sm">{selectedBarberData.name}</span>
              </div>
            )}
            {selectedDate && selectedTime && (
              <div className="flex items-center gap-2 text-sm">
                <HugeiconsIcon
                  icon={Calendar03Icon}
                  className="text-primary size-4"
                />
                <span>
                  {selectedDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  at {selectedTime}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-muted-foreground text-sm">Total</p>
              <p className="text-2xl font-bold">R$ {totalPrice.toFixed(2)}</p>
            </div>
            <Button
              size="lg"
              className="px-8"
              disabled={!canProceed()}
              onClick={handleNext}
            >
              {currentStep === steps.length - 1 ? "Review Booking" : "Continue"}
              <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2 size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  Clock01Icon,
  Home01Icon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useId } from "react";

import { Button } from "@/components/ui/button";

export default function PendingApprovalPage() {
  const router = useRouter();
  const id = useId();
  const referenceCode = id.replace(/:/g, "").substring(0, 8).toUpperCase();

  return (
    <div className="bg-background flex h-dvh flex-col">
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="bg-foreground/10 mb-6 flex size-20 items-center justify-center rounded-full">
          <HugeiconsIcon
            icon={Clock01Icon}
            className="text-foreground size-10"
          />
        </div>

        <h1 className="text-2xl font-bold">Waiting for Approval</h1>

        <p className="text-muted-foreground mt-3 max-w-sm text-sm leading-relaxed">
          Thank you for registering your barbershop! Our team will review your
          application and get back to you within 24-48 hours.
        </p>

        <div className="bg-muted/50 mt-8 w-full max-w-sm rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="bg-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
              <HugeiconsIcon
                icon={Mail01Icon}
                className="text-background size-5"
              />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium">Check your email</p>
              <p className="text-muted-foreground text-xs">
                You&apos;ll receive a confirmation email when approved
              </p>
            </div>
          </div>
        </div>

        <div className="text-muted-foreground mt-6 text-xs">
          <p>Application submitted successfully</p>
          <p className="mt-1">Ref: #{referenceCode}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 px-6 pb-10">
        <Button
          size="lg"
          className="h-12 rounded-xl"
          onClick={() => router.push("/")}
        >
          <HugeiconsIcon icon={Home01Icon} className="mr-2 size-5" />
          Back to Home
        </Button>

        <p className="text-muted-foreground text-center text-xs">
          Questions? Contact us at{" "}
          <button className="text-foreground font-medium">
            support@trimio.com
          </button>
        </p>
      </div>
    </div>
  );
}

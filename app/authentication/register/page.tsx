"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  LockPasswordIcon,
  Mail01Icon,
  SmartPhone01Icon,
  UserCircleIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { sendVerificationCode } from "@/lib/actions/verification";
import { signUp } from "@/lib/auth-client";

const customerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Please enter a valid email address"),
    phone: z.string().min(10, "Please enter a valid phone number"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type CustomerFormData = z.infer<typeof customerSchema>;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userType = searchParams.get("type") || "customer";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<"form" | "confirmation-method">("form");
  const [formData, setFormData] = useState<CustomerFormData | null>(null);

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: CustomerFormData) => {
    if (userType === "customer") {
      setFormData(data);
      setStep("confirmation-method");
    } else {
      router.push(
        `/authentication/register/barbershop?email=${encodeURIComponent(data.email)}&name=${encodeURIComponent(data.name)}&phone=${encodeURIComponent(data.phone)}`,
      );
    }
  };

  const handleConfirmationMethod = async (method: "email" | "phone") => {
    if (!formData) return;

    setIsLoading(true);
    try {
      // First, create the user account
      const result = await signUp.email({
        email: formData.email,
        password: formData.password,
        name: formData.name,
      });

      if (result.error) {
        toast.error(result.error.message || "Registration failed");
        return;
      }

      // Send verification code using server action
      const verifyResult = await sendVerificationCode({
        method,
        email: method === "email" ? formData.email : undefined,
        phone: method === "phone" ? formData.phone : undefined,
        name: formData.name,
      });

      if (verifyResult?.serverError) {
        toast.error("Falha ao enviar código", {
          description: verifyResult.serverError,
        });
        return;
      }

      if (verifyResult?.validationErrors) {
        const errorMessage = Object.values(verifyResult.validationErrors)
          .flat()
          .join(", ");
        toast.error("Erro de validação", {
          description: errorMessage,
        });
        return;
      }

      router.push(
        `/authentication/verify?method=${method}&${method === "email" ? `email=${encodeURIComponent(formData.email)}` : `phone=${encodeURIComponent(formData.phone)}`}`,
      );
    } catch (_error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userType === "barbershop") {
      router.push("/authentication/register/barbershop");
    }
  }, [userType, router]);

  if (userType === "barbershop") {
    return null;
  }

  if (step === "confirmation-method") {
    return (
      <div className="bg-background flex h-dvh flex-col">
        <header className="flex items-center p-4">
          <button
            onClick={() => setStep("form")}
            className="active:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
          </button>
        </header>

        <div className="flex flex-1 flex-col px-6">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="bg-foreground mb-3 flex size-14 items-center justify-center rounded-2xl">
              <HugeiconsIcon
                icon={SmartPhone01Icon}
                className="text-background size-7"
              />
            </div>
            <h1 className="text-xl font-bold">Verify Your Account</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Choose how you&apos;d like to receive your verification code
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-3">
            <button
              onClick={() => handleConfirmationMethod("email")}
              disabled={isLoading}
              className="border-border bg-card active:bg-accent flex items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.98] disabled:opacity-50"
            >
              <div className="bg-foreground flex size-12 shrink-0 items-center justify-center rounded-xl">
                <HugeiconsIcon
                  icon={Mail01Icon}
                  className="text-background size-6"
                />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Email</h3>
                <p className="text-muted-foreground text-xs">
                  Send code to {formData?.email}
                </p>
              </div>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                className="text-muted-foreground size-5"
              />
            </button>

            <button
              onClick={() => handleConfirmationMethod("phone")}
              disabled={isLoading}
              className="border-border bg-card active:bg-accent flex items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.98] disabled:opacity-50"
            >
              <div className="bg-foreground flex size-12 shrink-0 items-center justify-center rounded-xl">
                <HugeiconsIcon
                  icon={SmartPhone01Icon}
                  className="text-background size-6"
                />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Phone</h3>
                <p className="text-muted-foreground text-xs">
                  Send code to {formData?.phone}
                </p>
              </div>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                className="text-muted-foreground size-5"
              />
            </button>
          </div>
        </div>

        <div className="px-6 pt-4 pb-10">
          <p className="text-muted-foreground text-center text-xs">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background flex h-dvh flex-col overflow-hidden">
      <header className="flex items-center p-4">
        <button
          onClick={() => router.push("/")}
          className="active:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
        </button>
      </header>

      <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-6">
        <div className="mb-4 flex flex-col items-center text-center">
          <div className="bg-foreground mb-3 flex size-14 items-center justify-center rounded-2xl">
            <HugeiconsIcon
              icon={UserCircleIcon}
              className="text-background size-7"
            />
          </div>
          <h1 className="text-xl font-bold">Create Account</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Sign up as a customer
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-3"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Full Name</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <HugeiconsIcon
                        icon={UserCircleIcon}
                        className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                      />
                      <Input
                        placeholder="John Doe"
                        className="h-11 rounded-xl pl-10 text-sm"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <HugeiconsIcon
                        icon={Mail01Icon}
                        className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                      />
                      <Input
                        type="email"
                        placeholder="john@example.com"
                        className="h-11 rounded-xl pl-10 text-sm"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Phone</FormLabel>
                  <FormControl>
                    <PhoneInput
                      defaultCountry="BR"
                      placeholder="(11) 99999-9999"
                      className="h-11 text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <HugeiconsIcon
                        icon={LockPasswordIcon}
                        className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                      />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="h-11 rounded-xl pr-10 pl-10 text-sm"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                      >
                        <HugeiconsIcon
                          icon={showPassword ? ViewOffIcon : ViewIcon}
                          className="size-4"
                        />
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Confirm Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <HugeiconsIcon
                        icon={LockPasswordIcon}
                        className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                      />
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="h-11 rounded-xl pr-10 pl-10 text-sm"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                      >
                        <HugeiconsIcon
                          icon={showConfirmPassword ? ViewOffIcon : ViewIcon}
                          className="size-4"
                        />
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              size="lg"
              className="mt-2 h-12 rounded-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                "Continue"
              )}
            </Button>
          </form>
        </Form>

        <p className="text-muted-foreground mt-4 text-center text-xs">
          Already have an account?{" "}
          <button
            className="text-foreground font-medium"
            onClick={() => router.push("/authentication?type=customer")}
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-background flex h-dvh items-center justify-center">
          <div className="border-foreground size-8 animate-spin rounded-full border-4 border-t-transparent" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}

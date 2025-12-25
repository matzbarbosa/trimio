"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft01Icon,
  BuildingIcon,
  LockPasswordIcon,
  Mail01Icon,
  Store01Icon,
  UserCircleIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { signUp } from "@/lib/auth-client";

const barbershopSchema = z
  .object({
    ownerName: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Please enter a valid email address"),
    phone: z.string().min(10, "Please enter a valid phone number"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    shopName: z.string().min(2, "Shop name must be at least 2 characters"),
    cnpj: z.string().optional(),
    description: z.string().optional(),
    street: z.string().min(3, "Please enter a valid street"),
    number: z.string().min(1, "Please enter a valid number"),
    neighborhood: z.string().min(2, "Please enter a valid neighborhood"),
    city: z.string().min(2, "Please enter a valid city"),
    state: z.string().min(2, "Please enter a valid state"),
    zipCode: z.string().min(8, "Please enter a valid ZIP code"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type BarbershopFormData = z.infer<typeof barbershopSchema>;

export default function BarbershopRegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const form = useForm<BarbershopFormData>({
    resolver: zodResolver(barbershopSchema),
    defaultValues: {
      ownerName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      shopName: "",
      cnpj: "",
      description: "",
      street: "",
      number: "",
      neighborhood: "",
      city: "",
      state: "",
      zipCode: "",
    },
  });

  const onSubmit = async (data: BarbershopFormData) => {
    setIsLoading(true);
    try {
      const result = await signUp.email({
        email: data.email,
        password: data.password,
        name: data.ownerName,
      });

      if (result.error) {
        toast.error(result.error.message || "Registration failed");
        return;
      }

      // TODO: Save barbershop data to database
      router.push("/authentication/register/barbershop/pending");
    } catch (_error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = async () => {
    if (step === 1) {
      const valid = await form.trigger([
        "ownerName",
        "email",
        "phone",
        "password",
        "confirmPassword",
      ]);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await form.trigger(["shopName", "cnpj", "description"]);
      if (valid) setStep(3);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep((step - 1) as 1 | 2);
  };

  return (
    <div className="bg-background flex h-dvh flex-col overflow-hidden">
      <header className="flex items-center justify-between p-4">
        <button
          onClick={() => (step > 1 ? prevStep() : router.push("/"))}
          className="active:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
        </button>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 w-6 rounded-full transition-colors ${
                s <= step ? "bg-foreground" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <div className="w-10" />
      </header>

      <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-6">
        <div className="mb-4 flex flex-col items-center text-center">
          <div className="bg-foreground mb-3 flex size-14 items-center justify-center rounded-2xl">
            <HugeiconsIcon
              icon={Store01Icon}
              className="text-background size-7"
            />
          </div>
          <h1 className="text-xl font-bold">
            {step === 1 && "Owner Information"}
            {step === 2 && "Business Details"}
            {step === 3 && "Business Address"}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {step === 1 && "Tell us about yourself"}
            {step === 2 && "Tell us about your barbershop"}
            {step === 3 && "Where is your barbershop located?"}
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-3"
          >
            {step === 1 && (
              <>
                <FormField
                  control={form.control}
                  name="ownerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Your Name</FormLabel>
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
                            placeholder="john@barbershop.com"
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
                      <FormLabel className="text-xs">
                        Confirm Password
                      </FormLabel>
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
                              icon={
                                showConfirmPassword ? ViewOffIcon : ViewIcon
                              }
                              className="size-4"
                            />
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            {step === 2 && (
              <>
                <FormField
                  control={form.control}
                  name="shopName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Barbershop Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <HugeiconsIcon
                            icon={Store01Icon}
                            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                          />
                          <Input
                            placeholder="Classic Barber Shop"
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
                  name="cnpj"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">CNPJ (Optional)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <HugeiconsIcon
                            icon={BuildingIcon}
                            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                          />
                          <Input
                            placeholder="00.000.000/0000-00"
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
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">
                        Description (Optional)
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us about your barbershop..."
                          className="min-h-[80px] resize-none rounded-xl text-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            {step === 3 && (
              <>
                <FormField
                  control={form.control}
                  name="zipCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">ZIP Code</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="00000-000"
                          className="h-11 rounded-xl text-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3">
                  <FormField
                    control={form.control}
                    name="street"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel className="text-xs">Street</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Main Street"
                            className="h-11 rounded-xl text-sm"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="number"
                    render={({ field }) => (
                      <FormItem className="w-24">
                        <FormLabel className="text-xs">Number</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="123"
                            className="h-11 rounded-xl text-sm"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="neighborhood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Neighborhood</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Downtown"
                          className="h-11 rounded-xl text-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel className="text-xs">City</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="São Paulo"
                            className="h-11 rounded-xl text-sm"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem className="w-24">
                        <FormLabel className="text-xs">State</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="SP"
                            className="h-11 rounded-xl text-sm"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}

            <Button
              type={step === 3 ? "submit" : "button"}
              size="lg"
              className="mt-2 h-12 rounded-xl"
              onClick={step === 3 ? undefined : nextStep}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : step === 3 ? (
                "Submit for Approval"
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
            onClick={() => router.push("/authentication?type=barbershop")}
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}

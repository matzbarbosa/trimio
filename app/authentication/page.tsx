"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft01Icon,
  GoogleIcon,
  LockPasswordIcon,
  Mail01Icon,
  SmartPhone01Icon,
  Store01Icon,
  UserCircleIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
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
import { Separator } from "@/components/ui/separator";
import { signIn } from "@/lib/auth-client";

const emailLoginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const phoneLoginSchema = z.object({
  phone: z.string().min(10, "Please enter a valid phone number"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type EmailLoginFormData = z.infer<typeof emailLoginSchema>;
type PhoneLoginFormData = z.infer<typeof phoneLoginSchema>;

function AuthenticationPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userType = searchParams.get("type") || "customer";

  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(false);

  const emailForm = useForm<EmailLoginFormData>({
    resolver: zodResolver(emailLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const phoneForm = useForm<PhoneLoginFormData>({
    resolver: zodResolver(phoneLoginSchema),
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  const onEmailLogin = async (data: EmailLoginFormData) => {
    setIsLoading(true);
    try {
      const result = await signIn.email({
        email: data.email,
        password: data.password,
      });

      if (result.error) {
        toast.error(result.error.message || "Invalid credentials");
        return;
      }

      toast.success("Welcome back!");
      router.push("/home");
    } catch (_error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onPhoneLogin = async (_data: PhoneLoginFormData) => {
    setIsLoading(true);
    try {
      // For now, we'll use email login with phone as username
      // This would need a custom implementation in better-auth
      toast.error("Phone login coming soon. Please use email for now.");
    } catch (_error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSocialLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/home",
        errorCallbackURL: "/authentication?error=google",
      });
    } catch (error) {
      console.error("Google login error:", error);
      toast.error("Failed to sign in with Google");
      setSocialLoading(false);
    }
  };

  const handleRegister = () => {
    router.push(`/authentication/register?type=${userType}`);
  };

  const isCustomer = userType === "customer";

  return (
    <div className="bg-background flex h-dvh flex-col">
      {/* Header */}
      <header className="flex items-center p-4">
        <button
          onClick={() => router.push("/")}
          className="active:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
        </button>
      </header>

      {/* Content */}
      <div className="flex flex-1 flex-col px-6">
        {/* Logo & Title */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="bg-foreground mb-3 flex size-14 items-center justify-center rounded-2xl">
            <HugeiconsIcon
              icon={isCustomer ? UserCircleIcon : Store01Icon}
              className="text-background size-7"
            />
          </div>
          <h1 className="text-xl font-bold">Welcome Back</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Sign in to continue as {isCustomer ? "customer" : "barbershop"}
          </p>
        </div>

        {/* Google Login */}
        <Button
          variant="outline"
          size="lg"
          className="mb-4 h-12 w-full rounded-xl"
          onClick={handleGoogleLogin}
          disabled={socialLoading}
        >
          {socialLoading ? (
            <div className="border-foreground size-5 animate-spin rounded-full border-2 border-t-transparent" />
          ) : (
            <HugeiconsIcon icon={GoogleIcon} className="mr-2 size-5" />
          )}
          Continue with Google
        </Button>

        {/* Divider */}
        <div className="mb-4 flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-muted-foreground text-xs">or sign in with</span>
          <Separator className="flex-1" />
        </div>

        {/* Login Method Toggle */}
        <div className="bg-muted mb-4 flex rounded-xl p-1">
          <button
            type="button"
            onClick={() => setLoginMethod("email")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors ${
              loginMethod === "email"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            <HugeiconsIcon icon={Mail01Icon} className="size-4" />
            Email
          </button>
          <button
            type="button"
            onClick={() => setLoginMethod("phone")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors ${
              loginMethod === "phone"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            <HugeiconsIcon icon={SmartPhone01Icon} className="size-4" />
            Phone
          </button>
        </div>

        {/* Email Login Form */}
        {loginMethod === "email" ? (
          <Form {...emailForm}>
            <form
              onSubmit={emailForm.handleSubmit(onEmailLogin)}
              className="flex flex-col gap-3"
            >
              <FormField
                control={emailForm.control}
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
                control={emailForm.control}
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

              <button
                type="button"
                className="text-muted-foreground self-end text-xs"
                onClick={() => router.push("/authentication/forgot-password")}
              >
                Forgot password?
              </button>

              <Button
                type="submit"
                size="lg"
                className="mt-2 h-12 rounded-xl"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </Form>
        ) : (
          <Form {...phoneForm}>
            <form
              onSubmit={phoneForm.handleSubmit(onPhoneLogin)}
              className="flex flex-col gap-3"
            >
              <FormField
                control={phoneForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Phone Number</FormLabel>
                    <FormControl>
                      <PhoneInput
                        defaultCountry="BR"
                        placeholder="(11) 99999-9999"
                        className="h-11"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={phoneForm.control}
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

              <button
                type="button"
                className="text-muted-foreground self-end text-xs"
                onClick={() => router.push("/authentication/forgot-password")}
              >
                Forgot password?
              </button>

              <Button
                type="submit"
                size="lg"
                className="mt-2 h-12 rounded-xl"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </Form>
        )}
      </div>

      {/* Bottom */}
      <div className="px-6 pt-4 pb-10">
        <p className="text-muted-foreground mb-4 text-center text-xs">
          Don&apos;t have an account?
        </p>
        <Button
          variant="outline"
          size="lg"
          className="h-12 w-full rounded-xl"
          onClick={handleRegister}
        >
          Create Account
        </Button>
      </div>
    </div>
  );
}

export default function AuthenticationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="animate-pulse">Loading...</div>
        </div>
      }
    >
      <AuthenticationPageContent />
    </Suspense>
  );
}

"use client";

import {
  ArrowLeft01Icon,
  Mail01Icon,
  RefreshIcon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  checkVerificationCode,
  sendVerificationCode,
} from "@/lib/actions/verification";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const method = searchParams.get("method") || "email";
  const email = searchParams.get("email") || "";
  const phone = searchParams.get("phone") || "";

  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      toast.error("Código inválido", {
        description: "Por favor, insira um código de 6 dígitos.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await checkVerificationCode({
        method: method as "email" | "phone",
        email: method === "email" ? email : undefined,
        phone: method === "phone" ? phone : undefined,
        otp,
      });

      if (result?.serverError) {
        toast.error("Código inválido", {
          description: result.serverError,
        });
        return;
      }

      if (result?.validationErrors) {
        const errorMessage = Object.values(result.validationErrors)
          .flat()
          .join(", ");
        toast.error("Erro de validação", {
          description: errorMessage,
        });
        return;
      }

      if (result?.data?.success) {
        toast.success("Conta verificada!", {
          description: "Sua conta foi verificada com sucesso.",
        });
        router.push("/home");
      }
    } catch (_error) {
      toast.error("Algo deu errado", {
        description: "Tente novamente mais tarde.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setCanResend(false);
    setResendTimer(60);

    try {
      const result = await sendVerificationCode({
        method: method as "email" | "phone",
        email: method === "email" ? email : undefined,
        phone: method === "phone" ? phone : undefined,
      });

      if (result?.serverError) {
        toast.error("Falha ao enviar código", {
          description: result.serverError,
        });
        setCanResend(true);
        return;
      }

      if (result?.data?.success) {
        toast.success("Código enviado!", {
          description: result.data.message,
        });
      }
    } catch (_error) {
      toast.error("Falha ao reenviar código", {
        description: "Tente novamente mais tarde.",
      });
      setCanResend(true);
    }
  };

  const isEmail = method === "email";
  const _destination = isEmail ? email : phone;
  const maskedDestination = isEmail
    ? email.replace(/(.{2})(.*)(@.*)/, "$1***$3")
    : phone.replace(/(.{4})(.*)(.{2})/, "$1****$3");

  return (
    <div className="bg-background flex h-dvh flex-col">
      <header className="flex items-center p-4">
        <button
          onClick={() => router.push("/")}
          className="active:bg-accent flex size-10 items-center justify-center rounded-full transition-colors"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
        </button>
      </header>

      <div className="flex flex-1 flex-col items-center px-6">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="bg-foreground mb-3 flex size-14 items-center justify-center rounded-2xl">
            <HugeiconsIcon
              icon={isEmail ? Mail01Icon : SmartPhone01Icon}
              className="text-background size-7"
            />
          </div>
          <h1 className="text-xl font-bold">Enter Verification Code</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            We sent a 6-digit code to
          </p>
          <p className="text-foreground mt-1 text-sm font-medium">
            {maskedDestination}
          </p>
        </div>

        <div className="mb-8">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={setOtp}
            onComplete={handleVerify}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} className="size-12 rounded-xl text-lg" />
              <InputOTPSlot index={1} className="size-12 rounded-xl text-lg" />
              <InputOTPSlot index={2} className="size-12 rounded-xl text-lg" />
              <InputOTPSlot index={3} className="size-12 rounded-xl text-lg" />
              <InputOTPSlot index={4} className="size-12 rounded-xl text-lg" />
              <InputOTPSlot index={5} className="size-12 rounded-xl text-lg" />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          size="lg"
          className="h-12 w-full max-w-xs rounded-xl"
          onClick={handleVerify}
          disabled={isLoading || otp.length !== 6}
        >
          {isLoading ? (
            <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            "Verify"
          )}
        </Button>

        <div className="mt-6 flex flex-col items-center gap-2">
          <p className="text-muted-foreground text-sm">
            Didn&apos;t receive the code?
          </p>
          {canResend ? (
            <button
              onClick={handleResend}
              className="text-foreground flex items-center gap-1 text-sm font-medium"
            >
              <HugeiconsIcon icon={RefreshIcon} className="size-4" />
              Resend Code
            </button>
          ) : (
            <p className="text-muted-foreground text-sm">
              Resend in {resendTimer}s
            </p>
          )}
        </div>
      </div>

      <div className="px-6 pt-4 pb-10">
        <button
          onClick={() => router.back()}
          className="text-muted-foreground w-full text-center text-sm"
        >
          Use a different {isEmail ? "email" : "phone number"}
        </button>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-background flex h-dvh items-center justify-center">
          <div className="border-foreground size-8 animate-spin rounded-full border-4 border-t-transparent" />
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}

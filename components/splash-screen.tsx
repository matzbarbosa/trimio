"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { TrimioLogo } from "@/components/logo/trimio";
import { useAuth } from "@/components/providers/auth-provider";

interface SplashScreenProps {
  minDuration?: number;
}

export function SplashScreen({ minDuration = 4000 }: SplashScreenProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [showContent, setShowContent] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  const handleComplete = useCallback(() => {
    setIsVisible(false);
    if (isAuthenticated) {
      router.replace("/home");
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    const contentTimer = setTimeout(() => setShowContent(true), 200);
    const minTimeTimer = setTimeout(() => setMinTimeElapsed(true), minDuration);

    return () => {
      clearTimeout(contentTimer);
      clearTimeout(minTimeTimer);
    };
  }, [minDuration]);

  useEffect(() => {
    if (minTimeElapsed && !isLoading) {
      const exitTimer = setTimeout(handleComplete, 600);
      return () => clearTimeout(exitTimer);
    }
  }, [minTimeElapsed, isLoading, handleComplete]);

  if (!isVisible) return null;

  return (
    <div
      className={`bg-background fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        minTimeElapsed && !isLoading ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        {/* Logo with simple bring-in animation */}
        <div
          className={`transition-all duration-700 ease-out ${
            showContent
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
        >
          <TrimioLogo width={80} height={100} />
        </div>

        {/* App name with letter-by-letter animation */}
        <div className="flex items-center overflow-hidden">
          {"Trimio".split("").map((letter, index) => (
            <span
              key={index}
              className={`text-foreground font-pirata text-6xl font-bold tracking-wide transition-all duration-500 ${
                showContent
                  ? "translate-y-0 opacity-100"
                  : "translate-y-8 opacity-0"
              }`}
              style={{
                transitionDelay: `${300 + index * 80}ms`,
              }}
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Slogan - smaller than app name */}
        <p
          className={`text-muted-foreground text-center text-sm font-light tracking-widest transition-all duration-500 ${
            showContent ? "opacity-100" : "opacity-0"
          }`}
          style={{ transitionDelay: "900ms" }}
        >
          Your cut, your time.
        </p>

        {/* Loading indicator - 3 phasing dots */}
        {isLoading && (
          <div className="mt-6 flex items-center gap-1.5">
            <div
              className="bg-foreground size-2 rounded-full"
              style={{
                animation: "dotPhase 1.4s ease-in-out infinite",
              }}
            />
            <div
              className="bg-foreground size-2 rounded-full"
              style={{
                animation: "dotPhase 1.4s ease-in-out infinite",
                animationDelay: "0.2s",
              }}
            />
            <div
              className="bg-foreground size-2 rounded-full"
              style={{
                animation: "dotPhase 1.4s ease-in-out infinite",
                animationDelay: "0.4s",
              }}
            />
          </div>
        )}
      </div>

      <style>{`
        @keyframes dotPhase {
          0%, 80%, 100% {
            opacity: 0.3;
            transform: scale(0.8);
          }
          40% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}

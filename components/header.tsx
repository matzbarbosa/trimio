"use client";

import {
  ChatSpark01Icon,
  Notification01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

import { Button } from "./ui/button";

interface HeaderProps {
  title?: string;
  showLogo?: boolean;
  showNotification?: boolean;
  showAiChat?: boolean;
  notificationCount?: number;
}

const Header = ({
  title,
  showLogo = true,
  showNotification = true,
  showAiChat = true,
  notificationCount = 2,
}: HeaderProps) => {
  const router = useRouter();

  return (
    <header className="bg-background/80 sticky top-0 z-40 flex items-center justify-between px-4 py-3 pt-[calc(env(safe-area-inset-top)+12px)] backdrop-blur-lg md:px-6 md:py-4">
      <div className="flex items-center gap-3">
        {showLogo ? (
          <h1 className="font-pirata text-3xl select-none md:text-3xl">
            Trimio
          </h1>
        ) : (
          <h1 className="text-lg font-semibold select-none md:text-xl">
            {title}
          </h1>
        )}
      </div>
      <div className="flex items-center gap-3">
        {showNotification && (
          <Button
            variant="ghost"
            size="icon-lg"
            className="relative"
            onClick={() => router.push("/notifications")}
          >
            <HugeiconsIcon
              icon={Notification01Icon}
              strokeWidth={1.5}
              className="size-6 select-none md:size-6"
            />
            {notificationCount > 0 && (
              <span
                className={cn(
                  "bg-primary text-primary-foreground absolute flex items-center justify-center rounded-full text-[10px] font-bold",
                  notificationCount > 9
                    ? "top-0.5 right-0.5 h-[18px] min-w-[18px] px-1"
                    : "top-1 right-1 size-4",
                )}
              >
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </Button>
        )}
        {showAiChat && (
          <Button
            variant="ghost"
            size="icon-lg"
            onClick={() => router.push("/chat")}
            className="group relative"
          >
            <HugeiconsIcon
              icon={ChatSpark01Icon}
              strokeWidth={1.5}
              className="size-6 transition-transform duration-200 select-none group-hover:scale-110 md:size-6"
            />
            {/* <span className="bg-primary absolute -top-0.5 -right-0.5 flex h-2 w-2 items-center justify-center rounded-full">
              <span className="bg-primary absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
            </span> */}
          </Button>
        )}
      </div>
    </header>
  );
};

export default Header;

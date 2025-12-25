"use client";

import {
  // Crown03Icon,
  Home01Icon,
  ScissorIcon,
  Search02Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { usePathname, useRouter } from "next/navigation";

// import { useEffect, useState } from "react";
// import { getUserSubscriptionInfo } from "@/lib/actions";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function useNavItems() {
  const { t } = useTranslation();
  return [
    { icon: Home01Icon, label: t.nav.home, href: "/home" },
    { icon: Search02Icon, label: t.nav.search, href: "/search" },
    { icon: ScissorIcon, label: t.nav.trims, href: "/trims" },
    { icon: UserCircleIcon, label: t.nav.profile, href: "/profile" },
  ];
}

const BottomNav = () => {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = useNavItems();

  // const [subscription, setSubscription] =
  //   useState<Awaited<ReturnType<typeof getUserSubscriptionInfo>>>(null);

  const isActive = (href: string) => pathname === href;

  // useEffect(() => {
  //   async function loadData() {
  //     try {
  //       const [subscriptionData] = await Promise.all([
  //         getUserSubscriptionInfo(),
  //       ]);
  //       setSubscription(subscriptionData);
  //     } catch (error) {
  //       console.error("Error loading data:", error);
  //     }
  //   }
  //   loadData();
  // }, []);

  return (
    <nav className="border-border bg-background/80 fixed right-0 bottom-0 left-0 z-50 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-lg">
      <div className="flex w-full items-center justify-around px-2 py-1.5 md:px-6">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={cn(
                "relative flex min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl px-4 py-2 transition-all duration-300 md:min-w-[80px] md:px-5",
                "active:scale-95",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && <span className="absolute inset-0 rounded-2xl" />}
              <HugeiconsIcon
                icon={item.icon}
                strokeWidth={active ? 2 : 1.5}
                className={cn(
                  "relative size-6 transition-transform duration-300 select-none",
                  active && "scale-110",
                )}
              />
              {/* {subscription &&
                !subscription.plan.isFree &&
                item.href === "/profile" && (
                  <HugeiconsIcon
                    icon={Crown03Icon}
                    strokeWidth={active ? 2 : 1.5}
                    className="absolute top-0 left-1/2 size-3 -translate-x-1/2 text-amber-600 select-none"
                  />
                )} */}
              <span
                className={cn(
                  "relative text-xs transition-all duration-300 select-none",
                  active ? "font-semibold" : "font-medium",
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;

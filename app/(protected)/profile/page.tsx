"use client";

import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  CreditCardIcon,
  Crown03Icon,
  Diamond02Icon,
  FavouriteIcon,
  GiftIcon,
  HelpCircleIcon,
  LanguageSkillIcon,
  Location01Icon,
  Logout01Icon,
  Moon02Icon,
  Notification01Icon,
  ScissorIcon,
  Settings01Icon,
  Share01Icon,
  Shield01Icon,
  StarIcon,
  UserCircleIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useUserSubscription } from "@/hooks/use-user-subscription";
import { signOut, useSession } from "@/lib/auth-client";
import { type Language, useI18n } from "@/lib/i18n";
import { mockUser } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface MenuItemProps {
  icon: typeof UserCircleIcon;
  label: string;
  value?: string;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive";
  onClick?: () => void;
  variant?: "default" | "destructive";
}

function MenuItem({
  icon,
  label,
  value,
  badge,
  badgeVariant = "secondary",
  onClick,
  variant = "default",
}: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="active:bg-accent/50 flex w-full items-center justify-between py-3.5 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex size-9 items-center justify-center rounded-xl",
            variant === "destructive" ? "bg-destructive/10" : "bg-muted",
          )}
        >
          <HugeiconsIcon
            icon={icon}
            className={cn(
              "size-5",
              variant === "destructive"
                ? "text-destructive"
                : "text-foreground",
            )}
          />
        </div>
        <span
          className={cn(
            "text-sm font-medium",
            variant === "destructive" && "text-destructive",
          )}
        >
          {label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {badge && (
          <Badge variant={badgeVariant} className="text-xs">
            {badge}
          </Badge>
        )}
        {value && (
          <span className="text-muted-foreground text-sm">{value}</span>
        )}
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          className="text-muted-foreground size-4"
        />
      </div>
    </button>
  );
}

function StatCard({
  icon,
  value,
  label,
  highlight = false,
}: {
  icon: typeof ScissorIcon;
  value: string | number;
  label: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center gap-1 rounded-2xl border p-4 transition-all duration-300",
        highlight
          ? "border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-500/5"
          : "border-border bg-card",
      )}
    >
      <HugeiconsIcon
        icon={icon}
        className={cn("size-5", highlight ? "text-amber-500" : "text-primary")}
      />
      <span className="text-lg font-bold">{value}</span>
      <span className="text-muted-foreground text-xs">{label}</span>
    </div>
  );
}

function SubscriptionCard({
  onClick,
  subscription,
  isSubscribed,
}: {
  onClick: () => void;
  subscription: ReturnType<typeof useUserSubscription>["subscription"];
  isSubscribed: boolean;
}) {
  const isPro = subscription?.plan?.slug === "club-pro";
  const isPremium = subscription?.plan?.slug === "club-premium";

  const planStyles = {
    pro: {
      gradient: "from-zinc-800 via-zinc-700 to-zinc-800",
      iconBg: "bg-gradient-to-br from-amber-500 to-orange-500",
      icon: Crown03Icon,
      badgeClass: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
    },
    premium: {
      gradient: "from-purple-500 via-violet-500 to-purple-600",
      iconBg: "bg-gradient-to-br from-purple-500 to-violet-600",
      icon: Diamond02Icon,
      badgeClass: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
    },
  };

  const style = isPremium ? planStyles.premium : planStyles.pro;
  const PlanIcon = style.icon;

  if (!isSubscribed) {
    return (
      <button
        onClick={onClick}
        className="border-border from-primary/5 to-primary/10 flex w-full items-center gap-4 rounded-2xl border bg-gradient-to-br p-4 text-left transition-all duration-300 hover:shadow-md active:scale-[0.99]"
      >
        <div className="bg-primary/10 flex size-12 items-center justify-center rounded-xl">
          <HugeiconsIcon icon={Crown03Icon} className="text-primary size-6" />
        </div>
        <div className="flex-1">
          <p className="font-semibold">Join Trimio Exclusive</p>
          <p className="text-muted-foreground text-sm">
            Pay R$ 4,90/month, save up to R$ 10
          </p>
        </div>
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          className="text-muted-foreground size-5"
        />
      </button>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-gradient-to-br p-px",
        style.gradient,
      )}
    >
      <button
        onClick={onClick}
        className="bg-card hover:bg-card/90 flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-all duration-300 active:scale-[0.99]"
      >
        <div
          className={cn(
            "flex size-12 items-center justify-center rounded-xl",
            style.iconBg,
          )}
        >
          <HugeiconsIcon icon={PlanIcon} className="size-6 text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold">{subscription?.plan?.name}</p>
            <Badge className={style.badgeClass}>Active</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {subscription?.plan?.serviceDiscount}% off • R${" "}
            {subscription?.totalSavings?.toFixed(2)} saved
          </p>
        </div>
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          className="text-muted-foreground size-5"
        />
      </button>
    </div>
  );
}

function WalletCard() {
  return (
    <div className="border-border flex w-full items-center gap-4 rounded-2xl border bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-4 text-left transition-all duration-300 hover:shadow-md">
      <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/20">
        <HugeiconsIcon
          icon={Wallet01Icon}
          className="size-6 text-emerald-600"
        />
      </div>
      <div className="flex-1">
        <p className="text-muted-foreground text-sm">Wallet Balance</p>
        <p className="text-xl font-bold">
          R$ {mockUser.walletBalance.toFixed(2)}
        </p>
      </div>
      <Button variant="outline" size="sm">
        Add Funds
      </Button>
    </div>
  );
}

function ReferralCard() {
  return (
    <div className="border-border rounded-2xl border bg-gradient-to-br from-violet-500/10 to-violet-500/5 p-4">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-violet-500/20">
          <HugeiconsIcon icon={GiftIcon} className="size-5 text-violet-600" />
        </div>
        <div className="flex-1">
          <p className="font-semibold">Invite Friends</p>
          <p className="text-muted-foreground text-sm">
            Earn R$20 for each friend
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="bg-muted flex-1 rounded-xl px-3 py-2">
          <p className="text-muted-foreground text-xs">Your code</p>
          <p className="font-mono font-bold">{mockUser.referralCode}</p>
        </div>
        <Button size="sm" variant="outline">
          <HugeiconsIcon icon={Share01Icon} className="mr-1 size-4" />
          Share
        </Button>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { subscription, isSubscribed } = useUserSubscription();
  const { t, language, setLanguage, languages } = useI18n();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showLanguageDialog, setShowLanguageDialog] = useState(false);

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("");

  const unreadNotifications = 2;

  const handleLogOut = async () => {
    await signOut({ fetchOptions: { onSuccess: () => router.push("/") } });
  };

  return (
    <div className="flex flex-col pb-8">
      <div className="animate-in fade-in slide-in-from-bottom-4 flex flex-col items-center px-4 py-6 duration-500 md:px-6">
        <div className="relative">
          <Avatar className="border-background size-24 border-4 shadow-lg md:size-28">
            <AvatarImage
              src={session?.user?.image || ""}
              alt={session?.user?.name || ""}
            />
            <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
          </Avatar>
          {isSubscribed && (
            <div className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg">
              <HugeiconsIcon icon={Crown03Icon} className="size-4 text-white" />
            </div>
          )}
        </div>
        <h1 className="mt-4 text-xl font-bold md:text-2xl">
          {session?.user?.name}
        </h1>
        <p className="text-muted-foreground text-sm">{session?.user?.email}</p>
        {/* {session?.user?.bio && (
          <p className="text-muted-foreground mt-1 text-center text-sm">
            {session?.user?.bio}
          </p>
        )} */}
        <p className="text-muted-foreground mt-1 text-xs">
          Member since{" "}
          {session?.user?.createdAt
            ? format(new Date(session.user.createdAt as string | Date), "PP")
            : ""}
        </p>
        <Button variant="outline" size="sm" className="mt-4">
          {t.profile.editProfile}
        </Button>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 flex gap-3 px-4 delay-100 duration-500 md:px-6">
        <StatCard
          icon={ScissorIcon}
          value={mockUser.totalTrims}
          label={t.profile.totalTrims}
        />
        <StatCard
          icon={FavouriteIcon}
          value={mockUser.favoriteShops}
          label={t.profile.favorites}
        />
        <StatCard
          icon={StarIcon}
          value={`R$ ${subscription?.totalSavings?.toFixed(0) || 0}`}
          label={t.profile.savings}
          highlight={isSubscribed}
        />
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 mt-6 space-y-3 px-4 delay-150 duration-500 md:px-6">
        <SubscriptionCard
          onClick={() => router.push("/profile/subscription")}
          subscription={subscription}
          isSubscribed={isSubscribed}
        />
        <WalletCard />
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 mt-6 px-4 delay-200 duration-500 md:px-6">
        <ReferralCard />
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 mt-6 px-4 delay-250 duration-500 md:px-6">
        <h2 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
          {t.profile.account}
        </h2>
        <div className="border-border bg-card rounded-2xl border px-4">
          <MenuItem
            icon={UserCircleIcon}
            label={t.profile.personalInformation}
            onClick={() => router.push("/profile/personal")}
          />
          <Separator />
          <MenuItem
            icon={CreditCardIcon}
            label={t.profile.paymentMethods}
            value={`${mockUser.paymentMethods.length} ${t.profile.nSaved}`}
            onClick={() => router.push("/profile/payments")}
          />
          <Separator />
          <MenuItem
            icon={Location01Icon}
            label={t.profile.savedAddresses}
            value={`${mockUser.addresses.length} ${t.profile.nSaved}`}
            onClick={() => router.push("/profile/addresses")}
          />
        </div>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 mt-6 px-4 delay-300 duration-500 md:px-6">
        <h2 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
          {t.profile.preferences}
        </h2>
        <div className="border-border bg-card rounded-2xl border px-4">
          <MenuItem
            icon={Notification01Icon}
            label={t.profile.notifications}
            badge={
              unreadNotifications > 0 ? `${unreadNotifications} new` : undefined
            }
            badgeVariant="destructive"
            onClick={() => router.push("/notifications")}
          />
          <Separator />
          <MenuItem
            icon={Moon02Icon}
            label={t.profile.appearance}
            value={t.profile.system}
            onClick={() => router.push("/profile/appearance")}
          />
          <Separator />
          <MenuItem
            icon={LanguageSkillIcon}
            label={t.profile.language}
            value={`${languages[language].flag} ${languages[language].nativeName}`}
            onClick={() => setShowLanguageDialog(true)}
          />
          <Separator />
          <MenuItem
            icon={Shield01Icon}
            label={t.profile.privacySecurity}
            onClick={() => router.push("/profile/privacy")}
          />
        </div>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 mt-6 px-4 delay-350 duration-500 md:px-6">
        <h2 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
          {t.profile.support}
        </h2>
        <div className="border-border bg-card rounded-2xl border px-4">
          <MenuItem
            icon={HelpCircleIcon}
            label={t.profile.helpSupport}
            onClick={() => router.push("/support")}
          />
          <Separator />
          <MenuItem
            icon={Settings01Icon}
            label={t.profile.appSettings}
            onClick={() => router.push("/settings")}
          />
        </div>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 mt-6 px-4 delay-400 duration-500 md:px-6">
        <div className="border-border bg-card rounded-2xl border px-4">
          <MenuItem
            icon={Logout01Icon}
            label={t.profile.logOut}
            variant="destructive"
            onClick={() => setShowLogoutDialog(true)}
          />
        </div>
      </div>

      <p className="text-muted-foreground mt-6 text-center text-xs">
        {t.profile.version}
      </p>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.profile.logOutTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.profile.logOutDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleLogOut}
            >
              {t.profile.logOut}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showLanguageDialog} onOpenChange={setShowLanguageDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t.profile.languageTitle}</DialogTitle>
            <DialogDescription>
              {t.profile.languageDescription}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-col gap-1">
            {(Object.keys(languages) as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => {
                  setLanguage(lang);
                  setShowLanguageDialog(false);
                }}
                className={cn(
                  "flex items-center justify-between rounded-xl px-4 py-3 text-left transition-colors",
                  language === lang
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted",
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{languages[lang].flag}</span>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {languages[lang].nativeName}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {languages[lang].name}
                    </span>
                  </div>
                </div>
                {language === lang && (
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    className="text-primary size-5"
                  />
                )}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

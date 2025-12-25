"use client";

import {
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Crown03Icon,
  Delete02Icon,
  Notification01Icon,
  StarIcon,
  Tag01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  deleteNotification,
  getUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type NotificationWithDetails,
} from "@/lib/actions";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const notificationIcons = {
  BOOKING_REMINDER: Calendar03Icon,
  BOOKING_CONFIRMED: CheckmarkCircle02Icon,
  BOOKING_CANCELLED: Calendar03Icon,
  PROMOTION: Tag01Icon,
  SUBSCRIPTION: Crown03Icon,
  REVIEW_REQUEST: StarIcon,
  GENERAL: Notification01Icon,
};

const notificationColors = {
  BOOKING_REMINDER: "bg-blue-500/10 text-blue-600",
  BOOKING_CONFIRMED: "bg-green-500/10 text-green-600",
  BOOKING_CANCELLED: "bg-red-500/10 text-red-600",
  PROMOTION: "bg-amber-500/10 text-amber-600",
  SUBSCRIPTION: "bg-purple-500/10 text-purple-600",
  REVIEW_REQUEST: "bg-yellow-500/10 text-yellow-600",
  GENERAL: "bg-zinc-500/10 text-zinc-600",
};

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Agora";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}min`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
  return date.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
}

function NotificationCard({
  notification,
  onMarkAsRead,
  onDelete,
  onClick,
}: {
  notification: NotificationWithDetails;
  onMarkAsRead: () => void;
  onDelete: () => void;
  onClick: () => void;
}) {
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const Icon = notificationIcons[notification.type] || Notification01Icon;
  const colorClass =
    notificationColors[notification.type] || notificationColors.GENERAL;

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging) return;
      const currentX = e.touches[0].clientX;
      const diff = startXRef.current - currentX;
      const newTranslateX = Math.max(0, Math.min(diff, 140));
      setTranslateX(newTranslateX);
    },
    [isDragging],
  );

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    if (translateX > 70) {
      setTranslateX(140);
    } else {
      setTranslateX(0);
    }
  }, [translateX]);

  const resetSwipe = useCallback(() => {
    setTranslateX(0);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div className="absolute inset-y-0 right-0 flex">
        <button
          onClick={() => {
            onMarkAsRead();
            resetSwipe();
          }}
          className="flex w-[70px] items-center justify-center bg-blue-500 text-white transition-colors hover:bg-blue-600"
        >
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5" />
        </button>
        <button
          onClick={() => {
            onDelete();
            resetSwipe();
          }}
          className="flex w-[70px] items-center justify-center bg-red-500 text-white transition-colors hover:bg-red-600"
        >
          <HugeiconsIcon icon={Delete02Icon} className="size-5" />
        </button>
      </div>

      <div
        ref={cardRef}
        onClick={translateX === 0 ? onClick : resetSwipe}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "border-border bg-card relative flex cursor-pointer gap-3 border p-4 transition-all duration-200",
          !notification.isRead && "bg-primary/5 border-primary/20",
          isDragging ? "" : "transition-transform duration-200",
        )}
        style={{ transform: `translateX(-${translateX}px)` }}
      >
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            colorClass,
          )}
        >
          <HugeiconsIcon icon={Icon} className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                "text-sm font-semibold",
                !notification.isRead && "text-foreground",
              )}
            >
              {notification.title}
            </h3>
            <span className="text-muted-foreground shrink-0 text-xs">
              {formatTimeAgo(notification.createdAt)}
            </span>
          </div>
          <p className="text-muted-foreground mt-0.5 line-clamp-2 text-sm">
            {notification.body}
          </p>
        </div>

        {!notification.isRead && (
          <div className="bg-primary absolute top-4 right-4 size-2 rounded-full" />
        )}
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<NotificationWithDetails[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadNotifications() {
      try {
        const data = await getUserNotifications();
        setNotifications(data);
      } catch (error) {
        console.error("Error loading notifications:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    const success = await markNotificationAsRead(id);
    if (success) {
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id
            ? { ...n, isRead: true, readAt: new Date().toISOString() }
            : n,
        ),
      );
    }
  };

  const handleDelete = async (id: string) => {
    const success = await deleteNotification(id);
    if (success) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }
  };

  const handleMarkAllAsRead = async () => {
    const success = await markAllNotificationsAsRead();
    if (success) {
      setNotifications((prev) =>
        prev.map((n) => ({
          ...n,
          isRead: true,
          readAt: new Date().toISOString(),
        })),
      );
    }
  };

  const handleNotificationClick = (notification: NotificationWithDetails) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }

    if (notification.data?.actionUrl) {
      router.push(notification.data.actionUrl);
    } else if (notification.data?.bookingId) {
      router.push(`/booking/${notification.data.bookingId}`);
    } else if (notification.type === "SUBSCRIPTION") {
      router.push("/subscription");
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="flex flex-col gap-4 p-4 pb-8 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t.notifications.title}</h1>
        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleMarkAllAsRead}
            className="text-xs"
          >
            {t.notifications.markAllRead}
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="border-border bg-muted/50 animate-pulse rounded-xl border p-4"
            >
              <div className="flex gap-3">
                <div className="bg-muted size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="bg-muted h-4 w-3/4 rounded" />
                  <div className="bg-muted h-3 w-full rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="bg-muted mb-4 rounded-full p-4">
            <HugeiconsIcon
              icon={Notification01Icon}
              className="text-muted-foreground size-8"
            />
          </div>
          <h3 className="text-lg font-semibold">
            {t.notifications.noNotifications}
          </h3>
          <p className="text-muted-foreground mt-1 max-w-xs text-sm">
            Suas notificações de agendamentos, promoções e atualizações
            aparecerão aqui.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {notifications.map((notification, index) => (
            <div
              key={notification.id}
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <NotificationCard
                notification={notification}
                onMarkAsRead={() => handleMarkAsRead(notification.id)}
                onDelete={() => handleDelete(notification.id)}
                onClick={() => handleNotificationClick(notification)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

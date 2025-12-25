"use server";

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface NotificationWithDetails {
  id: string;
  type:
    | "BOOKING_REMINDER"
    | "BOOKING_CONFIRMED"
    | "BOOKING_CANCELLED"
    | "PROMOTION"
    | "SUBSCRIPTION"
    | "REVIEW_REQUEST"
    | "GENERAL";
  title: string;
  body: string;
  data: {
    bookingId?: string;
    barbershopId?: string;
    subscriptionId?: string;
    actionUrl?: string;
  } | null;
  imageUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export async function getUserNotifications(): Promise<
  NotificationWithDetails[]
> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return [];
  }

  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return notifications.map((notification) => ({
    id: notification.id,
    type: notification.type as NotificationWithDetails["type"],
    title: notification.title,
    body: notification.body,
    data: notification.data as NotificationWithDetails["data"],
    imageUrl: notification.imageUrl,
    isRead: notification.isRead,
    readAt: notification.readAt?.toISOString() || null,
    createdAt: notification.createdAt.toISOString(),
  }));
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<boolean> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return false;
  }

  try {
    await prisma.notification.update({
      where: {
        id: notificationId,
        userId: session.user.id,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function markAllNotificationsAsRead(): Promise<boolean> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return false;
  }

  try {
    await prisma.notification.updateMany({
      where: {
        userId: session.user.id,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function deleteNotification(
  notificationId: string,
): Promise<boolean> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return false;
  }

  try {
    await prisma.notification.delete({
      where: {
        id: notificationId,
        userId: session.user.id,
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function getUnreadNotificationCount(): Promise<number> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return 0;
  }

  return prisma.notification.count({
    where: {
      userId: session.user.id,
      isRead: false,
    },
  });
}

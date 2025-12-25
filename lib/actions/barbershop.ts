"use server";

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface BarbershopWithDetails {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  logoUrl: string;
  bannerUrl: string;
  phone: string;
  whatsapp: string | null;
  instagram: string | null;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number | null;
  longitude: number | null;
  isVerified: boolean;
  isPremium: boolean;
  offersHomeService: boolean;
  homeServiceFee: number | null;
  averageRating: number;
  totalReviews: number;
  totalBookings: number;
  distance: string;
  isOpen: boolean;
  priceRange: string;
  amenities: string[];
  barbers: BarberInfo[];
}

export interface BarberInfo {
  id: string;
  name: string;
  imageUrl: string;
  bio: string | null;
  specialties: string[];
  yearsOfExperience: number;
  averageRating: number;
  totalReviews: number;
}

export interface BookingWithDetails {
  id: string;
  bookingCode: string;
  barberShopId: string;
  barbershop: BarbershopWithDetails;
  barber: BarberInfo;
  services: { id: string; name: string; price: number; duration: number }[];
  scheduledDate: string;
  scheduledTime: string;
  endTime: string;
  totalDuration: number;
  isHomeService: boolean;
  status:
    | "PENDING"
    | "CONFIRMED"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED"
    | "NO_SHOW";
  subtotal: number;
  discountAmount: number;
  homeServiceFee: number;
  totalPrice: number;
  subscriptionDiscount: number;
  customerNotes: string | null;
}

export interface ServiceCategoryInfo {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  imageUrl: string | null;
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function isShopOpen(): boolean {
  const now = new Date();
  const hour = now.getHours();
  const day = now.getDay();
  if (day === 0) return hour >= 10 && hour < 16;
  return hour >= 9 && hour < 20;
}

function getPriceRange(avgPrice: number): string {
  if (avgPrice < 40) return "$";
  if (avgPrice < 70) return "$$";
  return "$$$";
}

export async function getBarbershops(options?: {
  limit?: number;
  city?: string;
  premium?: boolean;
  sortBy?: "rating" | "distance" | "popular";
  userLat?: number;
  userLon?: number;
}): Promise<BarbershopWithDetails[]> {
  const {
    limit = 50,
    city,
    premium,
    sortBy = "rating",
    userLat = -22.23,
    userLon = -45.93,
  } = options || {};

  const where: Record<string, unknown> = {
    status: "ACTIVE",
  };

  if (city) {
    where.city = city;
  }

  if (premium !== undefined) {
    where.isPremium = premium;
  }

  const barbershops = await prisma.barberShop.findMany({
    where,
    include: {
      barbers: {
        where: { isActive: true },
        include: {
          user: {
            select: { name: true, image: true },
          },
        },
      },
      amenities: {
        include: { amenity: true },
      },
      services: {
        where: { isActive: true },
        select: { price: true },
      },
    },
    take: limit,
  });

  const result: BarbershopWithDetails[] = barbershops.map((shop) => {
    const lat = shop.latitude ? Number(shop.latitude) : userLat;
    const lon = shop.longitude ? Number(shop.longitude) : userLon;
    const distance = calculateDistance(userLat, userLon, lat, lon);

    const avgPrice =
      shop.services.length > 0
        ? shop.services.reduce((sum, s) => sum + Number(s.price), 0) /
          shop.services.length
        : 50;

    return {
      id: shop.id,
      name: shop.name,
      slug: shop.slug,
      description: shop.description,
      shortDescription: shop.shortDescription,
      logoUrl:
        shop.logoUrl ||
        `https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=100&h=100&fit=crop`,
      bannerUrl:
        shop.bannerUrl ||
        `https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&h=400&fit=crop`,
      phone: shop.phone,
      whatsapp: shop.whatsapp,
      instagram: shop.instagram,
      street: shop.street,
      number: shop.number,
      neighborhood: shop.neighborhood,
      city: shop.city,
      state: shop.state,
      zipCode: shop.zipCode,
      latitude: lat,
      longitude: lon,
      isVerified: shop.isVerified,
      isPremium: shop.isPremium,
      offersHomeService: shop.offersHomeService,
      homeServiceFee: shop.homeServiceFee ? Number(shop.homeServiceFee) : null,
      averageRating: Number(shop.averageRating),
      totalReviews: shop.totalReviews,
      totalBookings: shop.totalBookings,
      distance: `${distance.toFixed(1)} km`,
      isOpen: isShopOpen(),
      priceRange: getPriceRange(avgPrice),
      amenities: shop.amenities.map((a) => a.amenity.name),
      barbers: shop.barbers.map((b) => ({
        id: b.id,
        name: b.user.name,
        imageUrl:
          b.imageUrl ||
          b.user.image ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${b.id}`,
        bio: b.bio,
        specialties: b.specialties,
        yearsOfExperience: b.yearsOfExperience,
        averageRating: Number(b.averageRating),
        totalReviews: b.totalReviews,
      })),
    };
  });

  if (sortBy === "rating") {
    result.sort((a, b) => b.averageRating - a.averageRating);
  } else if (sortBy === "distance") {
    result.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
  } else if (sortBy === "popular") {
    result.sort((a, b) => b.totalBookings - a.totalBookings);
  }

  return result;
}

export async function getServiceCategories(): Promise<ServiceCategoryInfo[]> {
  const categories = await prisma.serviceCategory.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    icon: cat.icon,
    imageUrl: cat.imageUrl,
  }));
}

export async function getUserBookings(): Promise<BookingWithDetails[]> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return [];
  }

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: {
      barberShop: {
        include: {
          barbers: {
            where: { isActive: true },
            include: {
              user: { select: { name: true, image: true } },
            },
          },
          amenities: { include: { amenity: true } },
          services: { where: { isActive: true }, select: { price: true } },
        },
      },
      barber: {
        include: {
          user: { select: { name: true, image: true } },
        },
      },
      services: {
        include: { service: true },
      },
    },
    orderBy: { scheduledDate: "desc" },
  });

  return bookings.map((booking) => {
    const shop = booking.barberShop;
    const avgPrice =
      shop.services.length > 0
        ? shop.services.reduce((sum, s) => sum + Number(s.price), 0) /
          shop.services.length
        : 50;

    return {
      id: booking.id,
      bookingCode: booking.bookingCode,
      barberShopId: booking.barberShopId,
      barbershop: {
        id: shop.id,
        name: shop.name,
        slug: shop.slug,
        description: shop.description,
        shortDescription: shop.shortDescription,
        logoUrl:
          shop.logoUrl ||
          `https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=100&h=100&fit=crop`,
        bannerUrl:
          shop.bannerUrl ||
          `https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&h=400&fit=crop`,
        phone: shop.phone,
        whatsapp: shop.whatsapp,
        instagram: shop.instagram,
        street: shop.street,
        number: shop.number,
        neighborhood: shop.neighborhood,
        city: shop.city,
        state: shop.state,
        zipCode: shop.zipCode,
        latitude: shop.latitude ? Number(shop.latitude) : null,
        longitude: shop.longitude ? Number(shop.longitude) : null,
        isVerified: shop.isVerified,
        isPremium: shop.isPremium,
        offersHomeService: shop.offersHomeService,
        homeServiceFee: shop.homeServiceFee
          ? Number(shop.homeServiceFee)
          : null,
        averageRating: Number(shop.averageRating),
        totalReviews: shop.totalReviews,
        totalBookings: shop.totalBookings,
        distance: "0 km",
        isOpen: isShopOpen(),
        priceRange: getPriceRange(avgPrice),
        amenities: shop.amenities.map((a) => a.amenity.name),
        barbers: shop.barbers.map((b) => ({
          id: b.id,
          name: b.user.name,
          imageUrl:
            b.imageUrl ||
            b.user.image ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${b.id}`,
          bio: b.bio,
          specialties: b.specialties,
          yearsOfExperience: b.yearsOfExperience,
          averageRating: Number(b.averageRating),
          totalReviews: b.totalReviews,
        })),
      },
      barber: {
        id: booking.barber.id,
        name: booking.barber.user.name,
        imageUrl:
          booking.barber.imageUrl ||
          booking.barber.user.image ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.barber.id}`,
        bio: booking.barber.bio,
        specialties: booking.barber.specialties,
        yearsOfExperience: booking.barber.yearsOfExperience,
        averageRating: Number(booking.barber.averageRating),
        totalReviews: booking.barber.totalReviews,
      },
      services: booking.services.map((s) => ({
        id: s.serviceId,
        name: s.service.name,
        price: Number(s.price),
        duration: s.duration,
      })),
      scheduledDate: booking.scheduledDate.toISOString().split("T")[0],
      scheduledTime: booking.scheduledTime,
      endTime: booking.endTime,
      totalDuration: booking.totalDuration,
      isHomeService: booking.isHomeService,
      status: booking.status as BookingWithDetails["status"],
      subtotal: Number(booking.subtotal),
      discountAmount: Number(booking.discountAmount),
      homeServiceFee: Number(booking.homeServiceFee),
      totalPrice: Number(booking.totalPrice),
      subscriptionDiscount: Number(booking.subscriptionDiscount),
      customerNotes: booking.customerNotes,
    };
  });
}

export async function getUserSubscriptionInfo() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return null;
  }

  const subscription = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
    include: { plan: true },
  });

  if (!subscription) {
    return null;
  }

  return {
    id: subscription.id,
    plan: {
      id: subscription.plan.id,
      name: subscription.plan.name,
      slug: subscription.plan.slug,
      description: subscription.plan.description,
      features: subscription.plan.features,
      price: Number(subscription.plan.price),
      originalPrice: subscription.plan.originalPrice
        ? Number(subscription.plan.originalPrice)
        : undefined,
      interval: subscription.plan.interval,
      serviceDiscount: subscription.plan.serviceDiscount,
      maxMonthlyDiscount: Number(subscription.plan.maxMonthlyDiscount),
      homeServiceDiscount: subscription.plan.homeServiceDiscount,
      priorityBooking: subscription.plan.priorityBooking,
      freeHomeService: subscription.plan.freeHomeService,
      monthlyCredits: Number(subscription.plan.monthlyCredits),
      isPopular: subscription.plan.isPopular,
      isFree: subscription.plan.isFree,
    },
    status: subscription.status,
    currentPeriodStart: subscription.currentPeriodStart.toISOString(),
    currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
    totalSavings: Number(subscription.totalSavings),
    monthlyDiscountUsed: Number(subscription.monthlyDiscountUsed),
    bookingsWithDiscount: subscription.bookingsWithDiscount,
  };
}

export async function getUserWalletBalance(): Promise<number> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return 0;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { walletBalance: true },
  });

  return user ? Number(user.walletBalance) : 0;
}

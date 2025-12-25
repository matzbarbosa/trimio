import { tool } from "ai";
import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

type BookingWithRelations = Prisma.BookingGetPayload<{
  include: {
    barberShop: { select: { name: true; phone: true } };
    barber: { include: { user: { select: { name: true } } } };
    services: { include: { service: { select: { name: true } } } };
  };
}>;

type BookingWithBarberShop = Prisma.BookingGetPayload<{
  include: {
    barberShop: { select: { name: true } };
  };
}>;

type BarberWithUser = Prisma.BarberGetPayload<{
  include: {
    user: { select: { name: true; image: true } };
  };
}>;

export const searchBarbershops = tool({
  description:
    "Search for barbershops by name, city, or neighborhood. Use this when the user wants to find a barbershop.",
  inputSchema: z.object({
    query: z.string().optional().describe("Search query for barbershop name"),
    city: z.string().optional().describe("City to search in"),
    neighborhood: z.string().optional().describe("Neighborhood to search in"),
  }),
  execute: async ({
    query,
    city,
    neighborhood,
  }: {
    query?: string;
    city?: string;
    neighborhood?: string;
  }) => {
    const barbershops = await prisma.barberShop.findMany({
      where: {
        status: "ACTIVE",
        ...(query && { name: { contains: query, mode: "insensitive" } }),
        ...(city && { city: { contains: city, mode: "insensitive" } }),
        ...(neighborhood && {
          neighborhood: { contains: neighborhood, mode: "insensitive" },
        }),
      },
      select: {
        id: true,
        name: true,
        city: true,
        neighborhood: true,
        averageRating: true,
        totalReviews: true,
        phone: true,
        street: true,
        number: true,
      },
      take: 5,
    });

    if (barbershops.length === 0) {
      return { message: "No barbershops found matching your criteria." };
    }

    return {
      message: `Found ${barbershops.length} barbershop(s)`,
      barbershops: barbershops.map((b) => ({
        id: b.id,
        name: b.name,
        location: `${b.street}, ${b.number} - ${b.neighborhood}, ${b.city}`,
        rating: Number(b.averageRating),
        reviews: b.totalReviews,
        phone: b.phone,
      })),
    };
  },
});

export const getServices = tool({
  description:
    "Get available services and prices from a specific barbershop. Use this when the user asks about services, prices, or what a barbershop offers.",
  inputSchema: z.object({
    barbershopId: z.string().describe("The ID of the barbershop"),
  }),
  execute: async ({ barbershopId }: { barbershopId: string }) => {
    const services = await prisma.service.findMany({
      where: {
        barberShopId: barbershopId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        promotionalPrice: true,
        durationMinutes: true,
      },
      orderBy: { order: "asc" },
    });

    if (services.length === 0) {
      return { message: "No services found for this barbershop." };
    }

    return {
      message: `Found ${services.length} service(s)`,
      services: services.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        price: Number(s.price),
        promotionalPrice: s.promotionalPrice
          ? Number(s.promotionalPrice)
          : null,
        duration: `${s.durationMinutes} minutes`,
      })),
    };
  },
});

export const getAppHelp = tool({
  description:
    "Provide help and information about the Trimio app features. Use this when the user asks for help or how to use the app.",
  inputSchema: z.object({
    topic: z
      .enum([
        "booking",
        "subscription",
        "payments",
        "account",
        "notifications",
        "general",
      ])
      .describe("The help topic"),
  }),
  execute: async ({ topic }: { topic: string }) => {
    const helpTopics: Record<string, string> = {
      booking:
        "To book a trim: 1) Search for a barbershop, 2) Select services, 3) Choose a barber and time slot, 4) Confirm your booking. You can view and manage your appointments in the 'Trims' section.",
      subscription:
        "Trimio offers subscription plans with exclusive discounts. Club members get up to 15% off on all services, priority booking, and exclusive promotions. You can manage your subscription in your profile settings.",
      payments:
        "We accept credit/debit cards and PIX. Your payment methods are securely stored. You can manage them in your profile. Subscription payments are automatically charged monthly.",
      account:
        "You can update your profile, manage addresses, change notification preferences, and view your booking history in the Profile section. Tap the profile icon in the bottom navigation.",
      notifications:
        "We send reminders before your appointments, booking confirmations, and exclusive offers. You can customize notification preferences in your profile settings.",
      general:
        "Trimio is your personal barbershop assistant. You can search barbershops, book appointments, manage subscriptions, and chat with me for any help. I'm Blade, your AI assistant!",
    };

    return {
      topic,
      help: helpTopics[topic],
    };
  },
});

export const createTools = (userId: string) => ({
  searchBarbershops,
  getServices,
  getUserBookings: tool({
    description: "Get the user's upcoming and past bookings.",
    inputSchema: z.object({
      status: z
        .enum(["upcoming", "past", "all"])
        .optional()
        .default("upcoming")
        .describe("Filter by booking status"),
    }),
    execute: async ({ status }: { status?: string }) => {
      const now = new Date();
      const bookings = (await prisma.booking.findMany({
        where: {
          userId,
          ...(status === "upcoming" && {
            scheduledDate: { gte: now },
            status: { in: ["PENDING", "CONFIRMED"] },
          }),
          ...(status === "past" && {
            OR: [
              { scheduledDate: { lt: now } },
              { status: { in: ["COMPLETED", "CANCELLED"] } },
            ],
          }),
        },
        include: {
          barberShop: { select: { name: true, phone: true } },
          barber: { include: { user: { select: { name: true } } } },
          services: { include: { service: { select: { name: true } } } },
        },
        orderBy: { scheduledDate: "desc" },
        take: 5,
      })) as BookingWithRelations[];

      if (bookings.length === 0) {
        return {
          message:
            status === "upcoming"
              ? "You have no upcoming appointments."
              : "No bookings found.",
        };
      }

      return {
        message: `Found ${bookings.length} booking(s)`,
        bookings: bookings.map((b: BookingWithRelations) => ({
          id: b.id,
          code: b.bookingCode,
          barbershop: b.barberShop.name,
          barber: b.barber.user.name,
          date: b.scheduledDate.toLocaleDateString(),
          time: b.scheduledTime,
          services: b.services.map((s) => s.service.name).join(", "),
          status: b.status,
          total: Number(b.totalPrice),
        })),
      };
    },
  }),
  createBooking: tool({
    description:
      "Create a new booking/appointment for the user. Use this when the user wants to book a trim or service. ALWAYS confirm the details with the user before creating.",
    inputSchema: z.object({
      barbershopId: z.string().describe("The barbershop ID"),
      barberId: z.string().describe("The barber ID"),
      serviceIds: z.array(z.string()).describe("Array of service IDs to book"),
      date: z.string().describe("Date in YYYY-MM-DD format"),
      time: z.string().describe("Time in HH:MM format (24h)"),
      isHomeService: z
        .boolean()
        .optional()
        .default(false)
        .describe("Whether this is a home service"),
      customerNotes: z.string().optional().describe("Any special notes"),
    }),
    execute: async ({
      barbershopId,
      barberId,
      serviceIds,
      date,
      time,
      isHomeService,
      customerNotes,
    }: {
      barbershopId: string;
      barberId: string;
      serviceIds: string[];
      date: string;
      time: string;
      isHomeService?: boolean;
      customerNotes?: string;
    }) => {
      try {
        const services = await prisma.service.findMany({
          where: { id: { in: serviceIds }, isActive: true },
        });

        if (services.length === 0) {
          return { success: false, message: "No valid services selected." };
        }

        const totalDuration = services.reduce(
          (sum, s) => sum + s.durationMinutes,
          0,
        );
        const subtotal = services.reduce(
          (sum, s) => sum + Number(s.promotionalPrice || s.price),
          0,
        );

        const subscription = await prisma.subscription.findUnique({
          where: { userId },
          include: { plan: true },
        });

        const discountPercent =
          subscription?.status === "ACTIVE"
            ? subscription.plan.serviceDiscount
            : 0;
        const discountAmount = (subtotal * discountPercent) / 100;
        const totalPrice = subtotal - discountAmount;

        const [hours, minutes] = time.split(":").map(Number);
        const endMinutes = hours * 60 + minutes + totalDuration;
        const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;

        const booking = (await prisma.booking.create({
          data: {
            bookingCode: generateBookingCode(),
            userId,
            barberShopId: barbershopId,
            barberId,
            scheduledDate: new Date(date),
            scheduledTime: time,
            endTime,
            totalDuration,
            isHomeService: isHomeService || false,
            status: "PENDING",
            subtotal,
            discountAmount,
            totalPrice,
            subscriptionId: subscription?.id,
            subscriptionDiscount: discountAmount,
            customerNotes,
            services: {
              create: services.map((s) => ({
                serviceId: s.id,
                price: Number(s.promotionalPrice || s.price),
                duration: s.durationMinutes,
              })),
            },
          },
          include: {
            barberShop: { select: { name: true, phone: true } },
            barber: { include: { user: { select: { name: true } } } },
            services: { include: { service: { select: { name: true } } } },
          },
        })) as BookingWithRelations;

        return {
          success: true,
          message: `Booking created successfully! Your booking code is ${booking.bookingCode}.`,
          booking: {
            id: booking.id,
            code: booking.bookingCode,
            barbershop: booking.barberShop.name,
            barber: booking.barber.user.name,
            date: booking.scheduledDate.toLocaleDateString(),
            time: booking.scheduledTime,
            services: booking.services.map((s) => s.service.name).join(", "),
            total: Number(booking.totalPrice),
            discount: Number(booking.discountAmount),
            status: booking.status,
          },
        };
      } catch (error) {
        console.error("Booking creation error:", error);
        return {
          success: false,
          message:
            "Failed to create booking. Please try again or use the app directly.",
        };
      }
    },
  }),
  cancelBooking: tool({
    description:
      "Cancel an existing booking. ALWAYS confirm with the user before canceling.",
    inputSchema: z.object({
      bookingId: z.string().describe("The booking ID to cancel"),
      reason: z.string().optional().describe("Reason for cancellation"),
    }),
    execute: async ({
      bookingId,
      reason,
    }: {
      bookingId: string;
      reason?: string;
    }) => {
      const booking = (await prisma.booking.findFirst({
        where: { id: bookingId, userId },
        include: {
          barberShop: { select: { name: true } },
        },
      })) as BookingWithBarberShop | null;

      if (!booking) {
        return { success: false, message: "Booking not found." };
      }

      if (booking.status === "CANCELLED") {
        return {
          success: false,
          message: "This booking is already cancelled.",
        };
      }

      if (booking.status === "COMPLETED") {
        return {
          success: false,
          message: "Cannot cancel a completed booking.",
        };
      }

      await prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancelledBy: userId,
          cancellationReason: reason,
        },
      });

      return {
        success: true,
        message: `Your booking at ${booking.barberShop.name} on ${booking.scheduledDate.toLocaleDateString()} at ${booking.scheduledTime} has been cancelled.`,
      };
    },
  }),
  getAvailableSlots: tool({
    description:
      "Get available time slots for a barber on a specific date. Use this to help users find available times.",
    inputSchema: z.object({
      barberId: z.string().describe("The barber ID"),
      date: z.string().describe("Date in YYYY-MM-DD format"),
    }),
    execute: async ({ barberId, date }: { barberId: string; date: string }) => {
      const barber = await prisma.barber.findUnique({
        where: { id: barberId },
        include: {
          workingHours: true,
          barberShop: { include: { openingHours: true } },
        },
      });

      if (!barber) {
        return { message: "Barber not found." };
      }

      const dateObj = new Date(date);
      const dayOfWeek = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
      ][dateObj.getDay()];

      const workingHour = barber.workingHours.find(
        (wh) => wh.dayOfWeek === dayOfWeek && wh.isWorking,
      );

      if (!workingHour) {
        return {
          message: `The barber is not working on ${dateObj.toLocaleDateString()}.`,
        };
      }

      const existingBookings = await prisma.booking.findMany({
        where: {
          barberId,
          scheduledDate: dateObj,
          status: { in: ["PENDING", "CONFIRMED"] },
        },
        select: { scheduledTime: true, endTime: true },
      });

      const slots: string[] = [];
      const [startHour, startMin] = workingHour.startTime
        .split(":")
        .map(Number);
      const [endHour, endMin] = workingHour.endTime.split(":").map(Number);

      for (
        let h = startHour, m = startMin;
        h * 60 + m < endHour * 60 + endMin;
        m += 30
      ) {
        if (m >= 60) {
          h++;
          m -= 60;
        }
        const timeStr = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

        const isBooked = existingBookings.some((b) => {
          const bookStart = b.scheduledTime;
          const bookEnd = b.endTime;
          return timeStr >= bookStart && timeStr < bookEnd;
        });

        if (!isBooked) {
          slots.push(timeStr);
        }
      }

      return {
        date: dateObj.toLocaleDateString(),
        barber: `Barber ID: ${barber.id}`,
        availableSlots: slots,
        message:
          slots.length > 0
            ? `Found ${slots.length} available slots.`
            : "No available slots for this date.",
      };
    },
  }),
  getBarbers: tool({
    description: "Get the list of barbers from a specific barbershop.",
    inputSchema: z.object({
      barbershopId: z.string().describe("The barbershop ID"),
    }),
    execute: async ({ barbershopId }: { barbershopId: string }) => {
      const barbers = (await prisma.barber.findMany({
        where: { barberShopId: barbershopId, isActive: true },
        include: {
          user: { select: { name: true, image: true } },
        },
      })) as BarberWithUser[];

      if (barbers.length === 0) {
        return { message: "No barbers found for this barbershop." };
      }

      return {
        message: `Found ${barbers.length} barber(s)`,
        barbers: barbers.map((b: BarberWithUser) => ({
          id: b.id,
          name: b.user.name,
          image: b.user.image,
          specialties: b.specialties,
          rating: Number(b.averageRating),
          reviews: b.totalReviews,
          yearsExperience: b.yearsOfExperience,
        })),
      };
    },
  }),
  getSubscriptionInfo: tool({
    description:
      "Get information about the user's subscription and available plans.",
    inputSchema: z.object({}),
    execute: async (_: Record<string, never>) => {
      const subscription = await prisma.subscription.findUnique({
        where: { userId },
        include: {
          plan: {
            include: { benefits: true },
          },
        },
      });

      const plans = await prisma.subscriptionPlan.findMany({
        where: { isActive: true },
        include: { benefits: true },
        orderBy: { order: "asc" },
      });

      return {
        currentSubscription: subscription
          ? {
              plan: subscription.plan.name,
              status: subscription.status,
              discount: subscription.plan.serviceDiscount,
              periodEnd: subscription.currentPeriodEnd.toLocaleDateString(),
              benefits: subscription.plan.benefits.map((b) => b.title),
            }
          : null,
        availablePlans: plans.map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
          interval: p.interval,
          discount: p.serviceDiscount,
          features: p.features,
          isPopular: p.isPopular,
        })),
      };
    },
  }),
  cancelSubscription: tool({
    description:
      "Cancel the user's subscription. ALWAYS confirm with the user before canceling.",
    inputSchema: z.object({
      reason: z.string().optional().describe("Reason for cancellation"),
    }),
    execute: async ({ reason }: { reason?: string }) => {
      const subscription = await prisma.subscription.findUnique({
        where: { userId },
        include: { plan: true },
      });

      if (!subscription) {
        return {
          success: false,
          message: "You don't have an active subscription.",
        };
      }

      if (subscription.status !== "ACTIVE") {
        return {
          success: false,
          message: `Your subscription is already ${subscription.status.toLowerCase()}.`,
        };
      }

      await prisma.subscription.update({
        where: { userId },
        data: {
          cancelAtPeriodEnd: true,
          cancellationReason: reason,
        },
      });

      return {
        success: true,
        message: `Your ${subscription.plan.name} subscription has been set to cancel at the end of your billing period (${subscription.currentPeriodEnd.toLocaleDateString()}). You'll continue to enjoy your benefits until then.`,
      };
    },
  }),
  startSubscription: tool({
    description:
      "Start a subscription process for the user. This will provide the checkout URL. ALWAYS explain the plan benefits before starting.",
    inputSchema: z.object({
      planId: z.string().describe("The subscription plan ID to subscribe to"),
    }),
    execute: async ({ planId }: { planId: string }) => {
      const existingSubscription = await prisma.subscription.findUnique({
        where: { userId },
      });

      if (existingSubscription?.status === "ACTIVE") {
        return {
          success: false,
          message:
            "You already have an active subscription. Please cancel your current subscription first if you want to change plans.",
        };
      }

      const plan = await prisma.subscriptionPlan.findUnique({
        where: { id: planId, isActive: true },
        include: { benefits: true },
      });

      if (!plan) {
        return { success: false, message: "Plan not found or inactive." };
      }

      if (plan.isFree) {
        return {
          success: false,
          message:
            "This is a free plan. You're automatically on it! No action needed.",
        };
      }

      return {
        success: true,
        message: `To subscribe to ${plan.name} (R$${Number(plan.price).toFixed(2)}/month), please go to your Profile > Subscription section in the app to complete the payment securely. The subscription includes: ${plan.benefits.map((b) => b.title).join(", ")}.`,
        plan: {
          id: plan.id,
          name: plan.name,
          price: Number(plan.price),
          discount: plan.serviceDiscount,
          benefits: plan.benefits.map((b) => b.title),
        },
        action: "GO_TO_SUBSCRIPTION_PAGE",
      };
    },
  }),
  getAppHelp,
});

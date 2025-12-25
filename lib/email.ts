import { Resend } from "resend";

import {
  bookingConfirmationEmailTemplate,
  bookingReminderEmailTemplate,
} from "./emails/booking-email";
import {
  subscriptionCancelledEmailTemplate,
  subscriptionEmailTemplate,
} from "./emails/subscription-email";
import { verificationEmailTemplate } from "./emails/verification-email";
import { welcomeEmailTemplate } from "./emails/welcome-email";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || "Trimio <onboarding@resend.dev>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://trimio.com";

// ==========================================
// VERIFICATION EMAILS
// ==========================================

interface SendOTPEmailParams {
  to: string;
  otp: string;
  name?: string;
  type?: "email" | "phone";
}

export async function sendOTPEmail({
  to,
  otp,
  name,
  type = "email",
}: SendOTPEmailParams) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Your Trimio verification code: ${otp}`,
      html: verificationEmailTemplate({ name, otp, type }),
    });

    if (error) {
      console.error("Failed to send email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email service error:", error);
    return { success: false, error };
  }
}

// ==========================================
// WELCOME EMAIL
// ==========================================

export async function sendWelcomeEmail({
  to,
  name,
}: {
  to: string;
  name: string;
}) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: "Welcome to Trimio! ",
      html: welcomeEmailTemplate({ name, appUrl: APP_URL }),
    });

    if (error) {
      console.error("Failed to send welcome email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email service error:", error);
    return { success: false, error };
  }
}

// ==========================================
// SUBSCRIPTION EMAILS
// ==========================================

interface SendSubscriptionEmailParams {
  to: string;
  name: string;
  planName: string;
  planPrice: string;
  planInterval: "monthly" | "quarterly" | "semi_annual" | "annual";
  benefits: string[];
  nextBillingDate: string;
}

export async function sendSubscriptionEmail({
  to,
  name,
  planName,
  planPrice,
  planInterval,
  benefits,
  nextBillingDate,
}: SendSubscriptionEmailParams) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Welcome to Trimio Exclusive! `,
      html: subscriptionEmailTemplate({
        name,
        planName,
        planPrice,
        planInterval,
        benefits,
        nextBillingDate,
        appUrl: APP_URL,
      }),
    });

    if (error) {
      console.error("Failed to send subscription email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email service error:", error);
    return { success: false, error };
  }
}

export async function sendSubscriptionCancelledEmail({
  to,
  name,
  planName,
  endDate,
}: {
  to: string;
  name: string;
  planName: string;
  endDate: string;
}) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: "Your Trimio subscription has been cancelled",
      html: subscriptionCancelledEmailTemplate({
        name,
        planName,
        endDate,
        appUrl: APP_URL,
      }),
    });

    if (error) {
      console.error("Failed to send cancellation email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email service error:", error);
    return { success: false, error };
  }
}

// ==========================================
// BOOKING EMAILS
// ==========================================

interface SendBookingConfirmationParams {
  to: string;
  name: string;
  barbershopName: string;
  barbershopAddress: string;
  barberName: string;
  serviceName: string;
  date: string;
  time: string;
  price: string;
  bookingId: string;
}

export async function sendBookingConfirmationEmail({
  to,
  name,
  barbershopName,
  barbershopAddress,
  barberName,
  serviceName,
  date,
  time,
  price,
  bookingId,
}: SendBookingConfirmationParams) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Booking confirmed at ${barbershopName} `,
      html: bookingConfirmationEmailTemplate({
        name,
        barbershopName,
        barbershopAddress,
        barberName,
        serviceName,
        date,
        time,
        price,
        bookingId,
        appUrl: APP_URL,
      }),
    });

    if (error) {
      console.error("Failed to send booking confirmation:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email service error:", error);
    return { success: false, error };
  }
}

export async function sendBookingReminderEmail({
  to,
  name,
  barbershopName,
  date,
  time,
}: {
  to: string;
  name: string;
  barbershopName: string;
  date: string;
  time: string;
}) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Reminder: Appointment at ${barbershopName} in 1 hour `,
      html: bookingReminderEmailTemplate({
        name,
        barbershopName,
        date,
        time,
        appUrl: APP_URL,
      }),
    });

    if (error) {
      console.error("Failed to send reminder email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email service error:", error);
    return { success: false, error };
  }
}

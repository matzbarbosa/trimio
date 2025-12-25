"use server";

import { actionClient, ActionError, ERROR_MESSAGES } from "@/lib/action-client";
import { sendOTPEmail } from "@/lib/email";
import {
  generateOTP,
  markEmailVerified,
  markPhoneVerified,
  storeOTP,
  verifyOTP,
} from "@/lib/otp";
import { sendOTPSMS } from "@/lib/sms";
import {
  checkVerificationSchema,
  sendVerificationSchema,
} from "@/lib/validations/verification";

// ==========================================
// SEND VERIFICATION CODE (Public)
// ==========================================

export const sendVerificationCode = actionClient
  .schema(sendVerificationSchema)
  .action(async ({ parsedInput }) => {
    const { method, email, phone, name } = parsedInput;

    const identifier = method === "email" ? email! : phone!;
    const otp = generateOTP();

    // Store OTP in database
    try {
      await storeOTP(identifier, otp, method);
    } catch (error) {
      console.error("Error storing OTP:", error);
      throw new ActionError(ERROR_MESSAGES.OTP_SEND_FAILED, "OTP_STORE_FAILED");
    }

    // Send OTP via email or SMS
    if (method === "email") {
      try {
        const result = await sendOTPEmail({ to: email!, otp, name });
        if (!result.success) {
          throw new Error("Email send failed");
        }
      } catch (error) {
        console.error("Error sending OTP email:", error);
        throw new ActionError(ERROR_MESSAGES.EMAIL_SEND_FAILED, "EMAIL_FAILED");
      }
    } else {
      try {
        const result = await sendOTPSMS({ to: phone!, otp });
        // Allow dev mode to pass through
        if (!result.success && !("dev" in result)) {
          throw new Error("SMS send failed");
        }
      } catch (error) {
        console.error("Error sending OTP SMS:", error);
        throw new ActionError(ERROR_MESSAGES.SMS_SEND_FAILED, "SMS_FAILED");
      }
    }

    return {
      success: true,
      message:
        method === "email"
          ? "Código enviado para seu e-mail"
          : "Código enviado para seu telefone",
    };
  });

// ==========================================
// CHECK VERIFICATION CODE (Public)
// ==========================================

export const checkVerificationCode = actionClient
  .schema(checkVerificationSchema)
  .action(async ({ parsedInput }) => {
    const { method, email, phone, otp } = parsedInput;

    const identifier = method === "email" ? email! : phone!;

    // Verify OTP
    let isValid: boolean;
    try {
      isValid = await verifyOTP(identifier, otp);
    } catch (error) {
      console.error("Error verifying OTP:", error);
      throw new ActionError(ERROR_MESSAGES.OTP_INVALID, "OTP_VERIFY_FAILED");
    }

    if (!isValid) {
      throw new ActionError(ERROR_MESSAGES.OTP_INVALID, "OTP_INVALID");
    }

    // Mark as verified in database
    try {
      if (method === "email") {
        await markEmailVerified(email!);
      } else {
        await markPhoneVerified(phone!);
      }
    } catch (error) {
      console.error("Error marking as verified:", error);
      // Don't throw here - verification was successful
    }

    return {
      success: true,
      verified: true,
      message:
        method === "email"
          ? "E-mail verificado com sucesso!"
          : "Telefone verificado com sucesso!",
    };
  });

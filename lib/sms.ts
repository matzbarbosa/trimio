import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN,
);

interface SendOTPSMSParams {
  to: string;
  otp: string;
}

export async function sendOTPSMS({ to, otp }: SendOTPSMSParams) {
  // Check if Twilio is configured
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.warn("Twilio not configured. SMS not sent.");
    // Return success for development without Twilio
    if (process.env.NODE_ENV === "development") {
      console.log(`[DEV] SMS OTP for ${to}: ${otp}`);
      return { success: true, dev: true };
    }
    return { success: false, error: "SMS service not configured" };
  }

  try {
    const message = await client.messages.create({
      body: `Your Trimio verification code is: ${otp}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
    });

    return { success: true, sid: message.sid };
  } catch (error) {
    console.error("SMS service error:", error);
    return { success: false, error };
  }
}

// Alternative: Use Twilio Verify API (recommended for production)
// This handles OTP generation and verification for you
export async function sendVerifyOTP(to: string) {
  if (!process.env.TWILIO_VERIFY_SERVICE_SID) {
    console.warn("Twilio Verify not configured");
    return { success: false, error: "Verify service not configured" };
  }

  try {
    const verification = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({ to, channel: "sms" });

    return { success: true, status: verification.status };
  } catch (error) {
    console.error("Twilio Verify error:", error);
    return { success: false, error };
  }
}

export async function checkVerifyOTP(to: string, code: string) {
  if (!process.env.TWILIO_VERIFY_SERVICE_SID) {
    return { success: false, error: "Verify service not configured" };
  }

  try {
    const verificationCheck = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to, code });

    return {
      success: verificationCheck.status === "approved",
      status: verificationCheck.status,
    };
  } catch (error) {
    console.error("Twilio Verify check error:", error);
    return { success: false, error };
  }
}

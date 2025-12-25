import { NextRequest, NextResponse } from "next/server";

import { sendOTPEmail } from "@/lib/email";
import { generateOTP, storeOTP } from "@/lib/otp";
import { sendOTPSMS } from "@/lib/sms";

export async function POST(request: NextRequest) {
  try {
    const { method, email, phone, name } = await request.json();

    if (
      !method ||
      (method === "email" && !email) ||
      (method === "phone" && !phone)
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const identifier = method === "email" ? email : phone;
    const otp = generateOTP();

    // Store OTP in database
    await storeOTP(identifier, otp, method);

    // Send OTP via email or SMS
    if (method === "email") {
      const result = await sendOTPEmail({ to: email, otp, name });
      if (!result.success) {
        return NextResponse.json(
          { error: "Failed to send email" },
          { status: 500 },
        );
      }
    } else {
      const result = await sendOTPSMS({ to: phone, otp });
      if (!result.success && !("dev" in result)) {
        return NextResponse.json(
          { error: "Failed to send SMS" },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Send verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

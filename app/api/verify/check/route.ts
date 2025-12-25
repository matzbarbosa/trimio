import { NextRequest, NextResponse } from "next/server";

import { markEmailVerified, markPhoneVerified,verifyOTP } from "@/lib/otp";

export async function POST(request: NextRequest) {
  try {
    const { method, email, phone, otp } = await request.json();

    if (
      !method ||
      !otp ||
      (method === "email" && !email) ||
      (method === "phone" && !phone)
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const identifier = method === "email" ? email : phone;

    // Verify OTP
    const isValid = await verifyOTP(identifier, otp);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid or expired code" },
        { status: 400 },
      );
    }

    // Mark as verified in database
    if (method === "email") {
      await markEmailVerified(email);
    } else {
      await markPhoneVerified(phone);
    }

    return NextResponse.json({ success: true, verified: true });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

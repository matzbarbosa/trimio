import { prisma } from "./prisma";

// Generate a 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Store OTP in database
export async function storeOTP(
  identifier: string,
  otp: string,
  _type: "email" | "phone",
) {
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Delete any existing OTP for this identifier
  await prisma.verification.deleteMany({
    where: { identifier },
  });

  // Create new OTP record
  await prisma.verification.create({
    data: {
      id: crypto.randomUUID(),
      identifier,
      value: otp,
      expiresAt,
    },
  });

  return { otp, expiresAt };
}

// Verify OTP
export async function verifyOTP(
  identifier: string,
  otp: string,
): Promise<boolean> {
  const record = await prisma.verification.findFirst({
    where: {
      identifier,
      value: otp,
      expiresAt: {
        gt: new Date(),
      },
    },
  });

  if (!record) {
    return false;
  }

  // Delete the OTP after successful verification
  await prisma.verification.delete({
    where: { id: record.id },
  });

  return true;
}

// Mark email as verified
export async function markEmailVerified(email: string) {
  await prisma.user.updateMany({
    where: { email },
    data: { emailVerified: true },
  });
}

// Mark phone as verified
export async function markPhoneVerified(phone: string) {
  await prisma.user.updateMany({
    where: { phone },
    data: { phoneVerified: true },
  });
}

import { baseTemplate } from "./base-template";

interface VerificationEmailProps {
  name?: string;
  otp: string;
  type: "email" | "phone";
}

export function verificationEmailTemplate({
  name,
  otp,
  type,
}: VerificationEmailProps): string {
  const greeting = name ? `Hey ${name},` : "Hey there,";
  const verifyingWhat = type === "email" ? "email address" : "phone number";

  const content = `
    <div style="text-align: center;">
      <h1 style="font-size: 24px; font-weight: 700; color: #000; margin-bottom: 8px;">
        Verify Your ${type === "email" ? "Email" : "Phone"}
      </h1>
      <p style="font-size: 15px; color: #666; margin-bottom: 32px; line-height: 1.6;">
        ${greeting} use the code below to verify your ${verifyingWhat} and complete your registration.
      </p>
      
      <!-- OTP Code Box -->
      <div style="background: linear-gradient(135deg, #000 0%, #333 100%); border-radius: 16px; padding: 32px; margin-bottom: 32px;">
        <p style="font-size: 12px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px;">
          Verification Code
        </p>
        <div style="font-size: 40px; font-weight: 700; color: #fff; letter-spacing: 12px; font-family: 'SF Mono', 'Roboto Mono', monospace;">
          ${otp}
        </div>
      </div>
      
      <!-- Timer Warning -->
      <div style="background: #fef3c7; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
        <p style="font-size: 13px; color: #92400e; margin: 0;">
          ⏱️ This code expires in <strong>10 minutes</strong>
        </p>
      </div>
      
      <!-- Security Notice -->
      <div style="background: #f5f5f5; border-radius: 12px; padding: 20px; text-align: left;">
        <p style="font-size: 13px; color: #666; margin: 0; line-height: 1.6;">
          <strong style="color: #000;">🔒 Security Tip:</strong><br>
          Never share this code with anyone. Trimio will never ask for your verification code via phone or message.
        </p>
      </div>
    </div>
    
    <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #eee; text-align: center;">
      <p style="font-size: 13px; color: #999; margin: 0;">
        Didn't request this code? You can safely ignore this email.
      </p>
    </div>
  `;

  return baseTemplate({
    content,
    previewText: `Your Trimio verification code is ${otp}`,
  });
}

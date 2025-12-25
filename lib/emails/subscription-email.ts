import { baseTemplate } from "./base-template";

interface SubscriptionEmailProps {
  name: string;
  planName: string;
  planPrice: string;
  planInterval: "monthly" | "quarterly" | "semi_annual" | "annual";
  benefits: string[];
  nextBillingDate: string;
  appUrl?: string;
}

export function subscriptionEmailTemplate({
  name,
  planName,
  planPrice,
  planInterval,
  benefits,
  nextBillingDate,
  appUrl = "https://trimio.com",
}: SubscriptionEmailProps): string {
  const intervalLabel = {
    monthly: "month",
    quarterly: "quarter",
    semi_annual: "6 months",
    annual: "year",
  }[planInterval];

  const benefitsList = benefits
    .map(
      (benefit) => `
      <div style="display: flex; align-items: flex-start; margin-bottom: 12px;">
        <div style="width: 24px; height: 24px; background: #000; border-radius: 50%; flex-shrink: 0; margin-right: 12px; text-align: center; line-height: 24px;">
          <span style="color: #fff; font-size: 12px;">✓</span>
        </div>
        <p style="font-size: 14px; color: #333; margin: 0; padding-top: 2px;">${benefit}</p>
      </div>
    `,
    )
    .join("");

  const content = `
    <div style="text-align: center;">
      <!-- Success Badge -->
      <div style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 50px; padding: 8px 20px; margin-bottom: 24px;">
        <span style="font-size: 12px; color: #fff; text-transform: uppercase; letter-spacing: 1px;">✨ Subscription Active</span>
      </div>
      
      <h1 style="font-size: 28px; font-weight: 700; color: #000; margin-bottom: 8px;">
        Welcome to Trimio Exclusive!
      </h1>
      <p style="font-size: 16px; color: #666; margin-bottom: 32px; line-height: 1.6;">
        Hey ${name}, you're now a premium member with access to exclusive benefits.
      </p>
      
      <!-- Plan Card -->
      <div style="background: linear-gradient(135deg, #000 0%, #1a1a1a 50%, #333 100%); border-radius: 24px; padding: 32px; margin-bottom: 32px; position: relative; overflow: hidden;">
        <div style="position: absolute; top: -20px; right: -20px; width: 100px; height: 100px; background: rgba(255,255,255,0.05); border-radius: 50%;"></div>
        <div style="position: absolute; bottom: -30px; left: -30px; width: 80px; height: 80px; background: rgba(255,255,255,0.03); border-radius: 50%;"></div>
        
        <div style="position: relative; z-index: 1;">
          <div style="display: inline-block; background: rgba(255,255,255,0.1); border-radius: 8px; padding: 4px 12px; margin-bottom: 16px;">
            <span style="font-size: 11px; color: rgba(255,255,255,0.8); text-transform: uppercase; letter-spacing: 1px;">Your Plan</span>
          </div>
          
          <h2 style="font-size: 24px; font-weight: 700; color: #fff; margin: 0 0 8px;">
            ${planName}
          </h2>
          
          <div style="margin-bottom: 20px;">
            <span style="font-size: 36px; font-weight: 700; color: #fff;">${planPrice}</span>
            <span style="font-size: 14px; color: rgba(255,255,255,0.6);">/${intervalLabel}</span>
          </div>
          
          <div style="background: rgba(255,255,255,0.1); border-radius: 12px; padding: 12px 16px;">
            <p style="font-size: 12px; color: rgba(255,255,255,0.7); margin: 0;">
              Next billing: <strong style="color: #fff;">${nextBillingDate}</strong>
            </p>
          </div>
        </div>
      </div>
      
      <!-- Benefits Section -->
      <div style="text-align: left; margin-bottom: 32px;">
        <h3 style="font-size: 14px; color: #999; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; text-align: center;">
          Your Premium Benefits
        </h3>
        
        <div style="background: #f9f9f9; border-radius: 16px; padding: 24px;">
          ${benefitsList}
        </div>
      </div>
      
      <!-- Quick Stats -->
      <div style="display: table; width: 100%; margin-bottom: 32px;">
        <div style="display: table-cell; width: 33.33%; padding: 0 4px;">
          <div style="background: #fff; border: 1px solid #eee; border-radius: 12px; padding: 16px; text-align: center;">
            <div style="font-size: 24px; font-weight: 700; color: #000;">15%</div>
            <div style="font-size: 11px; color: #999;">Off all bookings</div>
          </div>
        </div>
        <div style="display: table-cell; width: 33.33%; padding: 0 4px;">
          <div style="background: #fff; border: 1px solid #eee; border-radius: 12px; padding: 16px; text-align: center;">
            <div style="font-size: 24px; font-weight: 700; color: #000;">∞</div>
            <div style="font-size: 11px; color: #999;">Priority booking</div>
          </div>
        </div>
        <div style="display: table-cell; width: 33.33%; padding: 0 4px;">
          <div style="background: #fff; border: 1px solid #eee; border-radius: 12px; padding: 16px; text-align: center;">
            <div style="font-size: 24px; font-weight: 700; color: #000;">24/7</div>
            <div style="font-size: 11px; color: #999;">VIP support</div>
          </div>
        </div>
      </div>
      
      <!-- CTA Button -->
      <a href="${appUrl}" style="display: inline-block; background: #000; color: #fff; text-decoration: none; padding: 16px 48px; border-radius: 14px; font-weight: 600; font-size: 15px;">
        Start Booking →
      </a>
    </div>
    
    <!-- Receipt Info -->
    <div style="margin-top: 40px; padding: 20px; background: #f9f9f9; border-radius: 12px;">
      <p style="font-size: 12px; color: #666; margin: 0; text-align: center;">
        A receipt has been sent to your email. You can manage your subscription anytime in the app settings.
      </p>
    </div>
  `;

  return baseTemplate({
    content,
    previewText: `Welcome to Trimio Exclusive, ${name}! Your ${planName} subscription is now active.`,
  });
}

// Cancellation email
export function subscriptionCancelledEmailTemplate({
  name,
  planName,
  endDate,
  appUrl = "https://trimio.com",
}: {
  name: string;
  planName: string;
  endDate: string;
  appUrl?: string;
}): string {
  const content = `
    <div style="text-align: center;">
      <h1 style="font-size: 24px; font-weight: 700; color: #000; margin-bottom: 8px;">
        We're sad to see you go 😢
      </h1>
      <p style="font-size: 15px; color: #666; margin-bottom: 32px; line-height: 1.6;">
        Hey ${name}, your ${planName} subscription has been cancelled.
      </p>
      
      <div style="background: #fef3c7; border-radius: 16px; padding: 24px; margin-bottom: 32px;">
        <p style="font-size: 14px; color: #92400e; margin: 0;">
          ⚠️ Your benefits remain active until <strong>${endDate}</strong>
        </p>
      </div>
      
      <p style="font-size: 14px; color: #666; margin-bottom: 24px;">
        Changed your mind? You can resubscribe anytime to get your premium benefits back.
      </p>
      
      <a href="${appUrl}" style="display: inline-block; background: #000; color: #fff; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 14px;">
        Resubscribe
      </a>
    </div>
  `;

  return baseTemplate({
    content,
    previewText: `Your Trimio ${planName} subscription has been cancelled.`,
  });
}

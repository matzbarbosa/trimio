import { baseTemplate } from "./base-template";

interface WelcomeEmailProps {
  name: string;
  appUrl?: string;
}

export function welcomeEmailTemplate({
  name,
  appUrl = "https://trimio.com",
}: WelcomeEmailProps): string {
  const content = `
    <div style="text-align: center;">
      <!-- Welcome Badge -->
      <div style="display: inline-block; background: linear-gradient(135deg, #000 0%, #333 100%); border-radius: 50px; padding: 8px 20px; margin-bottom: 24px;">
        <span style="font-size: 12px; color: #fff; text-transform: uppercase; letter-spacing: 1px;">Welcome to the family</span>
      </div>
      
      <h1 style="font-size: 28px; font-weight: 700; color: #000; margin-bottom: 8px;">
        Hey ${name}! 👋
      </h1>
      <p style="font-size: 16px; color: #666; margin-bottom: 32px; line-height: 1.6;">
        Welcome to Trimio — your new go-to for booking the best barbershops.
      </p>
      
      <!-- Hero Image Placeholder -->
      <div style="background: linear-gradient(135deg, #1a1a1a 0%, #333 100%); border-radius: 20px; padding: 40px 24px; margin-bottom: 32px; position: relative; overflow: hidden;">
        <div style="position: absolute; top: 0; right: 0; width: 120px; height: 120px; background: rgba(255,255,255,0.05); border-radius: 0 0 0 120px;"></div>
        <p style="font-size: 40px; margin-bottom: 16px;">✂️</p>
        <h2 style="font-size: 20px; font-weight: 600; color: #fff; margin-bottom: 8px;">
          Your Perfect Cut Awaits
        </h2>
        <p style="font-size: 14px; color: rgba(255,255,255,0.7); margin: 0;">
          Discover top-rated barbershops near you
        </p>
      </div>
      
      <!-- Features Grid -->
      <div style="margin-bottom: 32px;">
        <h3 style="font-size: 14px; color: #999; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px;">
          What you can do
        </h3>
        
        <div style="display: table; width: 100%; margin-bottom: 12px;">
          <div style="display: table-cell; width: 50%; padding-right: 6px; vertical-align: top;">
            <div style="background: #f9f9f9; border-radius: 16px; padding: 20px; text-align: center;">
              <div style="font-size: 24px; margin-bottom: 8px;">📍</div>
              <p style="font-size: 13px; font-weight: 600; color: #000; margin: 0 0 4px;">Find Nearby</p>
              <p style="font-size: 11px; color: #999; margin: 0;">Discover barbershops</p>
            </div>
          </div>
          <div style="display: table-cell; width: 50%; padding-left: 6px; vertical-align: top;">
            <div style="background: #f9f9f9; border-radius: 16px; padding: 20px; text-align: center;">
              <div style="font-size: 24px; margin-bottom: 8px;">📅</div>
              <p style="font-size: 13px; font-weight: 600; color: #000; margin: 0 0 4px;">Book Instantly</p>
              <p style="font-size: 11px; color: #999; margin: 0;">Schedule in seconds</p>
            </div>
          </div>
        </div>
        
        <div style="display: table; width: 100%;">
          <div style="display: table-cell; width: 50%; padding-right: 6px; vertical-align: top;">
            <div style="background: #f9f9f9; border-radius: 16px; padding: 20px; text-align: center;">
              <div style="font-size: 24px; margin-bottom: 8px;">⭐</div>
              <p style="font-size: 13px; font-weight: 600; color: #000; margin: 0 0 4px;">Read Reviews</p>
              <p style="font-size: 11px; color: #999; margin: 0;">Real customer feedback</p>
            </div>
          </div>
          <div style="display: table-cell; width: 50%; padding-left: 6px; vertical-align: top;">
            <div style="background: #f9f9f9; border-radius: 16px; padding: 20px; text-align: center;">
              <div style="font-size: 24px; margin-bottom: 8px;">💳</div>
              <p style="font-size: 13px; font-weight: 600; color: #000; margin: 0 0 4px;">Pay Easy</p>
              <p style="font-size: 11px; color: #999; margin: 0;">Secure payments</p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- CTA Button -->
      <a href="${appUrl}" style="display: inline-block; background: #000; color: #fff; text-decoration: none; padding: 16px 48px; border-radius: 14px; font-weight: 600; font-size: 15px; transition: background 0.2s;">
        Start Exploring →
      </a>
      
      <p style="font-size: 12px; color: #999; margin-top: 16px;">
        Or open the Trimio app on your phone
      </p>
    </div>
    
    <!-- Help Section -->
    <div style="margin-top: 40px; padding: 24px; background: #f9f9f9; border-radius: 16px; text-align: center;">
      <p style="font-size: 14px; font-weight: 600; color: #000; margin: 0 0 8px;">
        Need help getting started?
      </p>
      <p style="font-size: 13px; color: #666; margin: 0;">
        Our support team is here for you at <a href="mailto:support@trimio.com" style="color: #000; text-decoration: none; font-weight: 500;">support@trimio.com</a>
      </p>
    </div>
  `;

  return baseTemplate({
    content,
    previewText: `Welcome to Trimio, ${name}! Your barbershop booking journey starts now.`,
  });
}

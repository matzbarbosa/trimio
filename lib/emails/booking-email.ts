import { baseTemplate } from "./base-template";

interface BookingConfirmationEmailProps {
  name: string;
  barbershopName: string;
  barbershopAddress: string;
  barberName: string;
  serviceName: string;
  date: string;
  time: string;
  price: string;
  bookingId: string;
  appUrl?: string;
}

export function bookingConfirmationEmailTemplate({
  name,
  barbershopName,
  barbershopAddress,
  barberName,
  serviceName,
  date,
  time,
  price,
  bookingId,
  appUrl = "https://trimio.com",
}: BookingConfirmationEmailProps): string {
  const content = `
    <div style="text-align: center;">
      <!-- Success Icon -->
      <div style="width: 64px; height: 64px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 50%; margin: 0 auto 24px; display: flex; align-items: center; justify-content: center;">
        <span style="font-size: 32px; line-height: 64px;">✓</span>
      </div>
      
      <h1 style="font-size: 24px; font-weight: 700; color: #000; margin-bottom: 8px;">
        Booking Confirmed!
      </h1>
      <p style="font-size: 15px; color: #666; margin-bottom: 32px;">
        Hey ${name}, your appointment is all set.
      </p>
      
      <!-- Booking Card -->
      <div style="background: #000; border-radius: 20px; padding: 28px; margin-bottom: 24px; text-align: left;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
          <div>
            <p style="font-size: 11px; color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 1px; margin: 0 0 4px;">Barbershop</p>
            <p style="font-size: 18px; font-weight: 600; color: #fff; margin: 0;">${barbershopName}</p>
          </div>
          <div style="background: rgba(255,255,255,0.1); border-radius: 8px; padding: 8px 12px;">
            <p style="font-size: 11px; color: rgba(255,255,255,0.7); margin: 0;">ID: ${bookingId.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
        
        <div style="background: rgba(255,255,255,0.05); border-radius: 12px; padding: 16px; margin-bottom: 16px;">
          <div style="display: table; width: 100%;">
            <div style="display: table-cell; width: 50%; padding-right: 8px; border-right: 1px solid rgba(255,255,255,0.1);">
              <p style="font-size: 11px; color: rgba(255,255,255,0.5); margin: 0 0 4px;">📅 Date</p>
              <p style="font-size: 14px; font-weight: 600; color: #fff; margin: 0;">${date}</p>
            </div>
            <div style="display: table-cell; width: 50%; padding-left: 16px;">
              <p style="font-size: 11px; color: rgba(255,255,255,0.5); margin: 0 0 4px;">🕐 Time</p>
              <p style="font-size: 14px; font-weight: 600; color: #fff; margin: 0;">${time}</p>
            </div>
          </div>
        </div>
        
        <div style="display: table; width: 100%; margin-bottom: 16px;">
          <div style="display: table-cell; width: 50%;">
            <p style="font-size: 11px; color: rgba(255,255,255,0.5); margin: 0 0 4px;">Service</p>
            <p style="font-size: 14px; color: #fff; margin: 0;">${serviceName}</p>
          </div>
          <div style="display: table-cell; width: 50%;">
            <p style="font-size: 11px; color: rgba(255,255,255,0.5); margin: 0 0 4px;">Barber</p>
            <p style="font-size: 14px; color: #fff; margin: 0;">${barberName}</p>
          </div>
        </div>
        
        <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 16px; display: flex; justify-content: space-between; align-items: center;">
          <p style="font-size: 12px; color: rgba(255,255,255,0.5); margin: 0;">Total</p>
          <p style="font-size: 20px; font-weight: 700; color: #fff; margin: 0;">${price}</p>
        </div>
      </div>
      
      <!-- Location -->
      <div style="background: #f5f5f5; border-radius: 16px; padding: 20px; margin-bottom: 32px; text-align: left;">
        <p style="font-size: 12px; color: #999; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px;">📍 Location</p>
        <p style="font-size: 14px; color: #333; margin: 0 0 12px;">${barbershopAddress}</p>
        <a href="https://maps.google.com/?q=${encodeURIComponent(barbershopAddress)}" style="display: inline-block; background: #fff; border: 1px solid #ddd; color: #000; text-decoration: none; padding: 10px 20px; border-radius: 10px; font-size: 13px; font-weight: 500;">
          Get Directions →
        </a>
      </div>
      
      <!-- Actions -->
      <div style="display: table; width: 100%; margin-bottom: 16px;">
        <div style="display: table-cell; width: 50%; padding-right: 6px;">
          <a href="${appUrl}/bookings/${bookingId}" style="display: block; background: #000; color: #fff; text-decoration: none; padding: 14px; border-radius: 12px; font-weight: 600; font-size: 14px; text-align: center;">
            View Booking
          </a>
        </div>
        <div style="display: table-cell; width: 50%; padding-left: 6px;">
          <a href="${appUrl}/bookings/${bookingId}/reschedule" style="display: block; background: #f5f5f5; color: #000; text-decoration: none; padding: 14px; border-radius: 12px; font-weight: 500; font-size: 14px; text-align: center;">
            Reschedule
          </a>
        </div>
      </div>
    </div>
    
    <!-- Reminder -->
    <div style="margin-top: 32px; padding: 16px; background: #fef3c7; border-radius: 12px; text-align: center;">
      <p style="font-size: 13px; color: #92400e; margin: 0;">
        💡 We'll send you a reminder 1 hour before your appointment
      </p>
    </div>
  `;

  return baseTemplate({
    content,
    previewText: `Your appointment at ${barbershopName} is confirmed for ${date} at ${time}`,
  });
}

// Booking reminder email
export function bookingReminderEmailTemplate({
  name,
  barbershopName,
  date,
  time,
  appUrl = "https://trimio.com",
}: {
  name: string;
  barbershopName: string;
  date: string;
  time: string;
  appUrl?: string;
}): string {
  const content = `
    <div style="text-align: center;">
      <div style="font-size: 48px; margin-bottom: 16px;">⏰</div>
      
      <h1 style="font-size: 24px; font-weight: 700; color: #000; margin-bottom: 8px;">
        Reminder: Your appointment is coming up!
      </h1>
      <p style="font-size: 15px; color: #666; margin-bottom: 32px;">
        Hey ${name}, don't forget your appointment today.
      </p>
      
      <div style="background: #000; border-radius: 16px; padding: 24px; margin-bottom: 24px;">
        <p style="font-size: 18px; font-weight: 600; color: #fff; margin: 0 0 8px;">${barbershopName}</p>
        <p style="font-size: 14px; color: rgba(255,255,255,0.7); margin: 0;">
          ${date} at ${time}
        </p>
      </div>
      
      <a href="${appUrl}" style="display: inline-block; background: #000; color: #fff; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; font-size: 14px;">
        View Details
      </a>
    </div>
  `;

  return baseTemplate({
    content,
    previewText: `Reminder: Your appointment at ${barbershopName} is in 1 hour`,
  });
}

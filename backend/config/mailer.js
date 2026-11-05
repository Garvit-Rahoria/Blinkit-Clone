import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

export async function sendMail({ to, subject, html }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER or EMAIL_PASS missing in backend/.env");
  }
  return await transporter.sendMail({
    from: `"Blinkit" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
}

/**
 * Send official Blinkit verification OTP email with clear purpose and security badges
 */
export async function sendOtpEmail(to, code, name = "Customer", purpose = "Account Login") {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 20px; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.08); border: 1px solid #e5e7eb;">
        
        <!-- Blinkit Official Brand Header -->
        <div style="background: linear-gradient(135deg, #0c831f 0%, #096317 100%); padding: 28px 24px; text-align: center;">
          <h1 style="color: #facc15; margin: 0; font-size: 32px; font-weight: 900; letter-spacing: -1px; text-shadow: 0 2px 4px rgba(0,0,0,0.15);">
            blink<span style="color: #ffffff;">it</span>
          </h1>
          <p style="color: #bbf7d0; margin: 6px 0 0 0; font-size: 13px; font-weight: 600; letter-spacing: 0.2px;">
            India's Last Minute App · 10-Minute Delivery
          </p>
        </div>

        <!-- Content Body -->
        <div style="padding: 32px 28px; text-align: center;">
          
          <!-- Purpose Badge -->
          <div style="display: inline-block; background-color: #fef3c7; border: 1px solid #fde047; padding: 6px 16px; border-radius: 9999px; margin-bottom: 20px;">
            <span style="color: #854d0e; font-size: 12px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase;">
              🎯 Purpose: ${purpose}
            </span>
          </div>

          <h2 style="color: #111827; font-size: 22px; font-weight: 800; margin: 0 0 10px 0; letter-spacing: -0.3px;">
            Verification Code
          </h2>
          
          <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0;">
            Hello <strong style="color: #111827;">${name}</strong>,<br>
            Use the official one-time verification code below to complete your <strong style="color: #0c831f;">${purpose}</strong> on Blinkit.
          </p>

          <!-- OTP Display Box -->
          <div style="background: #f0fdf4; border: 2px dashed #16a34a; border-radius: 16px; padding: 20px 24px; margin: 0 auto 24px auto; display: inline-block; min-width: 220px;">
            <div style="font-size: 40px; font-weight: 900; letter-spacing: 10px; color: #15803d; font-family: 'Courier New', Courier, monospace; text-indent: 10px;">
              ${code}
            </div>
            <div style="color: #166534; font-size: 11px; font-weight: 700; margin-top: 6px; letter-spacing: 0.5px; text-transform: uppercase;">
              ⏱️ Valid for 10 minutes only
            </div>
          </div>

          <!-- Security Notice -->
          <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 12px; padding: 14px 16px; text-align: left; margin-bottom: 20px;">
            <p style="color: #92400e; font-size: 12px; line-height: 1.5; margin: 0;">
              🔒 <strong>Security Advice:</strong> Blinkit never calls or asks for your OTP over phone or chat. Please do not share this code with anyone, including delivery partners or customer care executives.
            </p>
          </div>

          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            If you did not request this verification for <strong>${purpose}</strong>, you can safely ignore this email.
          </p>

        </div>

        <!-- Footer -->
        <div style="background-color: #f9fafb; border-top: 1px solid #f3f4f6; padding: 20px 24px; text-align: center;">
          <p style="color: #6b7280; font-size: 12px; font-weight: 600; margin: 0 0 4px 0;">
            Blinkit Commerce Private Limited
          </p>
          <p style="color: #9ca3af; font-size: 11px; margin: 0;">
            Everything delivered in 10 minutes · Safe, Verified & Secure
          </p>
        </div>

      </div>
    </body>
    </html>
  `;

  return await sendMail({
    to,
    subject: `🔐 ${code} is your Blinkit OTP for ${purpose}`,
    html,
  });
}

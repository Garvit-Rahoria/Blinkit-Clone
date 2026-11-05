/**
 * Production Carrier SMS Delivery Gateway for Blinkit
 * Supports:
 * 1. Twilio Verify Service (Official Carrier SMS OTP - works seamlessly on Trial & Paid accounts)
 * 2. Twilio Programmable Messaging (Global carrier SMS)
 * 3. Fast2SMS (Indian carrier OTP delivery)
 * 4. 2Factor.in (Indian carrier OTP delivery)
 */

export async function sendSmsOtp(phone, code, purpose = "Account Verification") {
  const cleanPhone = phone.replace(/[^0-9]/g, "").trim();

  // 1. Twilio Verify Service (Official Carrier SMS OTP - sends official 'Blinkit' branded code)
  if (
    process.env.TWILIO_VERIFY_SERVICE_SID &&
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN
  ) {
    try {
      const auth = Buffer.from(
        `${process.env.TWILIO_ACCOUNT_SID.trim()}:${process.env.TWILIO_AUTH_TOKEN.trim()}`
      ).toString("base64");

      const response = await fetch(
        `https://verify.twilio.com/v2/Services/${process.env.TWILIO_VERIFY_SERVICE_SID.trim()}/Verifications`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            To: cleanPhone.startsWith("+") ? cleanPhone : `+91${cleanPhone}`,
            Channel: "sms",
          }).toString(),
        }
      );

      const data = await response.json();
      if (data.sid && (data.status === "pending" || data.status === "approved")) {
        console.log(`[Twilio Verify] Carrier OTP dispatched to +91 ${cleanPhone} for [${purpose}]. SID: ${data.sid}`);
        return { success: true, provider: "twilio-verify", sid: data.sid };
      }

      console.warn(`[Twilio Verify Warning]:`, data.message || data);
    } catch (err) {
      console.error(`[Twilio Verify Network Error]:`, err.message);
    }
  }

  // 2. Fast2SMS (India OTP Route & Quick Route)
  if (process.env.FAST2SMS_API_KEY) {
    try {
      // Primary: Route 'otp'
      const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: process.env.FAST2SMS_API_KEY.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          route: "otp",
          variables_values: code,
          numbers: cleanPhone,
        }),
      });
      const data = await response.json();
      if (data.return) {
        console.log(`[Fast2SMS] Carrier SMS delivered to +91 ${cleanPhone}. Request ID:`, data.request_id);
        return { success: true, provider: "fast2sms", data };
      }

      // Fallback: Route 'q' (Quick SMS with Blinkit branding & Purpose)
      console.warn(`[Fast2SMS OTP Route Warning]: ${data.message}, trying quick route fallback...`);
      const fallbackRes = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: process.env.FAST2SMS_API_KEY.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          route: "q",
          message: `[Blinkit] Your OTP for ${purpose} is ${code}. Valid for 10 minutes. Please do not share this OTP with anyone. - Team Blinkit`,
          language: "english",
          numbers: cleanPhone,
        }),
      });
      const fallbackData = await fallbackRes.json();
      if (fallbackData.return) {
        console.log(`[Fast2SMS Quick Route] Carrier SMS delivered to +91 ${cleanPhone}. Request ID:`, fallbackData.request_id);
        return { success: true, provider: "fast2sms-quick", data: fallbackData };
      }

      console.warn(`[Fast2SMS Error]`, fallbackData.message || data.message);
    } catch (err) {
      console.error(`[Fast2SMS Network Error]:`, err.message);
    }
  }

  // 3. Twilio Programmable Messages API
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  ) {
    try {
      const auth = Buffer.from(
        `${process.env.TWILIO_ACCOUNT_SID.trim()}:${process.env.TWILIO_AUTH_TOKEN.trim()}`
      ).toString("base64");

      const body = new URLSearchParams({
        To: cleanPhone.startsWith("+") ? cleanPhone : `+91${cleanPhone}`,
        From: process.env.TWILIO_PHONE_NUMBER.trim(),
        Body: `[Blinkit] Your OTP for ${purpose} is ${code}. Valid for 10 minutes. Please do not share this OTP with anyone. - Team Blinkit`,
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID.trim()}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
        }
      );
      const data = await response.json();
      if (data.sid) {
        console.log(`[Twilio Messages] Carrier SMS delivered to +91 ${cleanPhone}. SID:`, data.sid);
        return { success: true, provider: "twilio", sid: data.sid };
      }
      console.warn(`[Twilio Messages Error]`, data.message);
    } catch (err) {
      console.error(`[Twilio Messages Failed]:`, err.message);
    }
  }

  // 4. 2Factor.in Gateway
  if (process.env.TWOFACTOR_API_KEY) {
    try {
      const url = `https://2factor.in/v3/${process.env.TWOFACTOR_API_KEY.trim()}/SMS/+91${cleanPhone}/${code}/OTP1`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.Status === "Success") {
        console.log(`[2Factor] Carrier SMS delivered to +91 ${cleanPhone}. Session:`, data.Details);
        return { success: true, provider: "2factor", session: data.Details };
      }
      console.warn(`[2Factor Error]`, data.Details);
    } catch (err) {
      console.error(`[2Factor Failed]:`, err.message);
    }
  }

  return { success: false, fallback: true, code };
}

/**
 * Verify Twilio OTP code against Twilio Verify API
 */
export async function checkTwilioVerify(phone, code) {
  const cleanPhone = phone.replace(/[^0-9]/g, "").trim();
  const cleanCode = code.toString().trim();

  if (
    process.env.TWILIO_VERIFY_SERVICE_SID &&
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN
  ) {
    try {
      const auth = Buffer.from(
        `${process.env.TWILIO_ACCOUNT_SID.trim()}:${process.env.TWILIO_AUTH_TOKEN.trim()}`
      ).toString("base64");

      const response = await fetch(
        `https://verify.twilio.com/v2/Services/${process.env.TWILIO_VERIFY_SERVICE_SID.trim()}/VerificationCheck`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            To: cleanPhone.startsWith("+") ? cleanPhone : `+91${cleanPhone}`,
            Code: cleanCode,
          }).toString(),
        }
      );

      const data = await response.json();
      if (data.status === "approved" && data.valid === true) {
        console.log(`[Twilio Verify Check] Code successfully approved for +91 ${cleanPhone}`);
        return { success: true, provider: "twilio-verify" };
      }
      return { success: false, provider: "twilio-verify", message: data.message };
    } catch (err) {
      console.error("[Twilio Verify Check Error]:", err.message);
      return { success: false, error: err.message };
    }
  }

  return { success: false, fallback: true };
}

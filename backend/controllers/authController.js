import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Otp from "../models/Otp.js";
import { sendMail, sendOtpEmail } from "../config/mailer.js";
import { sendSmsOtp, checkTwilioVerify } from "../config/sms.js";

const tokenFor = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || "default_secret_key", { expiresIn: "7d" });

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generateOtpCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ---------------------------------------------------------------------
// 1. MOBILE PHONE OTP FLOW (Real Carrier SMS Delivery)
// ---------------------------------------------------------------------

export async function sendPhoneOtp(req, res, next) {
  try {
    const { phone } = req.body || {};
    const cleanPhone = (phone || "").toString().replace(/[^0-9]/g, "").trim();

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({ message: "Please provide a valid 10-digit Indian mobile number" });
    }

    const existingUser = await User.findOne({ phone: cleanPhone });
    if (existingUser?.isBlocked) {
      return res.status(403).json({
        message: "Your account has been suspended by an administrator. Please contact support.",
      });
    }

    const code = generateOtpCode();
    await Otp.findOneAndUpdate(
      { identifier: cleanPhone },
      {
        code,
        type: "phone",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
      { upsert: true, new: true }
    );

    // Dispatch real SMS to the carrier with explicit Blinkit purpose
    const purpose = existingUser ? "Account Login" : "Customer Registration";
    const smsResult = await sendSmsOtp(cleanPhone, code, purpose);

    if (!smsResult?.success) {
      if (smsResult?.fallback) {
        return res.status(503).json({
          message:
            "SMS Gateway is not configured. Please add FAST2SMS_API_KEY or TWILIO_ACCOUNT_SID in backend/.env to deliver carrier SMS, or login via Email OTP.",
        });
      }
      return res.status(500).json({
        message: "Failed to deliver SMS to mobile carrier. Please check your phone number or try Email OTP.",
      });
    }

    res.json({
      success: true,
      phone: cleanPhone,
      isExistingUser: Boolean(existingUser),
      message: `OTP sent successfully to +91 ${cleanPhone}. Please check your SMS.`,
      smsDelivered: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyPhoneOtp(req, res, next) {
  try {
    const { phone, otp, name } = req.body || {};
    const cleanPhone = (phone || "").toString().replace(/[^0-9]/g, "").trim();
    const cleanOtp = (otp || "").toString().trim();

    if (!cleanPhone || !cleanOtp) {
      return res.status(400).json({ message: "Phone number and 6-digit OTP code are required" });
    }

    let verified = false;

    // Check Twilio Verify API if configured
    const twilioCheck = await checkTwilioVerify(cleanPhone, cleanOtp);
    if (twilioCheck?.success) {
      verified = true;
    }

    // Check MongoDB Otp store (for Fast2SMS / Email OTP / DB generated codes)
    if (!verified) {
      const record = await Otp.findOne({ identifier: cleanPhone, code: cleanOtp });
      if (record && record.expiresAt >= new Date()) {
        verified = true;
        await Otp.deleteOne({ _id: record._id });
      }
    }

    if (!verified) {
      return res.status(400).json({ message: "Invalid or expired OTP code. Please enter the correct code or request a new one." });
    }

    let user = await User.findOne({ phone: cleanPhone });

    if (user) {
      if (user.isBlocked) {
        return res.status(403).json({
          message: "Your account has been suspended by an administrator.",
        });
      }
      user.isVerified = true;
      if (name?.trim() && (!user.name || user.name.startsWith("Customer "))) {
        user.name = name.trim();
      }
      await user.save();
    } else {
      // Auto-register new mobile user
      user = await User.create({
        name: name?.trim() || `Customer ${cleanPhone.slice(-4)}`,
        phone: cleanPhone,
        email: `${cleanPhone}@blinkit.user`,
        isVerified: true,
        role: "user",
      });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token: tokenFor(user._id),
      message: "Phone number verified successfully!",
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------
// 2. EMAIL & PASSWORD + REAL EMAIL OTP DELIVERY
// ---------------------------------------------------------------------

export async function loginEmailRequest(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Your account has been suspended by an administrator. Please contact support.",
      });
    }

    const code = generateOtpCode();
    await Otp.findOneAndUpdate(
      { identifier: normalizedEmail },
      {
        code,
        type: "email",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      { upsert: true, new: true }
    );

    // Send real email to user's inbox
    try {
      await sendOtpEmail(user.email, code, user.name || "Customer", "Account Login");
      console.log(`[Email Dispatched] OTP sent to real inbox: ${user.email}`);
    } catch (mailErr) {
      console.error("[Email Dispatch Error]:", mailErr.message);
      return res.status(500).json({
        message: "Failed to send verification email. Please check your email address or SMTP configuration.",
      });
    }

    res.json({
      success: true,
      email: user.email,
      name: user.name,
      message: `A 6-digit verification code has been sent to your inbox: ${user.email}`,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmailOtp(req, res, next) {
  try {
    const { email, otp } = req.body || {};
    const normalizedEmail = (email || "").toLowerCase().trim();
    const cleanOtp = (otp || "").toString().trim();

    if (!normalizedEmail || !cleanOtp) {
      return res.status(400).json({ message: "Email address and 6-digit OTP code are required" });
    }

    const record = await Otp.findOne({ identifier: normalizedEmail, code: cleanOtp });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP code. Please check your email inbox or request a new one." });
    }

    await Otp.deleteOne({ _id: record._id });

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: "User account not found" });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Your account has been suspended by an administrator.",
      });
    }

    user.isVerified = true;
    await user.save();

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token: tokenFor(user._id),
      message: "Email verified successfully!",
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------
// 3. REGISTRATION WITH REAL EMAIL OTP DELIVERY
// ---------------------------------------------------------------------

export async function registerEmailRequest(req, res, next) {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "Email already registered. Please login instead." });
    }

    const cleanPhone = phone ? phone.replace(/[^0-9]/g, "").trim() : null;
    if (cleanPhone && cleanPhone.length === 10 && (await User.exists({ phone: cleanPhone }))) {
      return res.status(409).json({ message: "Phone number already registered. Please login instead." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const code = generateOtpCode();

    await Otp.findOneAndUpdate(
      { identifier: normalizedEmail },
      {
        code,
        type: "email",
        payload: {
          name: name.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          phone: cleanPhone,
        },
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      { upsert: true, new: true }
    );

    // Send real email to recipient
    try {
      await sendOtpEmail(normalizedEmail, code, name.trim() || "Customer", "New Account Registration");
      console.log(`[Registration Dispatched] OTP sent to real inbox: ${normalizedEmail}`);
    } catch (mailErr) {
      console.error("[Registration Mail Error]:", mailErr.message);
      return res.status(500).json({
        message: "Failed to send verification email. Please check your email address.",
      });
    }

    res.json({
      success: true,
      email: normalizedEmail,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}`,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyRegisterEmailOtp(req, res, next) {
  try {
    const { email, otp } = req.body || {};
    const normalizedEmail = (email || "").toLowerCase().trim();
    const cleanOtp = (otp || "").toString().trim();

    const record = await Otp.findOne({ identifier: normalizedEmail, code: cleanOtp });
    if (!record || record.expiresAt < new Date() || !record.payload) {
      return res.status(400).json({ message: "Invalid or expired OTP code. Please check your email or request a new one." });
    }

    const { name, password, phone } = record.payload;
    await Otp.deleteOne({ _id: record._id });

    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "Email already registered." });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      phone: phone || undefined,
      isVerified: true,
      role: "user",
    });

    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token: tokenFor(user._id),
      message: "Registration completed successfully!",
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------
// 4. LEGACY / DIRECT AUTH METHODS (Preserved for Admin Portal & Direct Scripts)
// ---------------------------------------------------------------------

export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone ? phone.replace(/[^0-9]/g, "") : undefined,
      password: hashedPassword,
      isVerified: true,
    });

    sendMail({
      to: user.email,
      subject: "🎉 Welcome to Blinkit! Instant 10-Minute Groceries",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
          <div style="background: #0c831f; padding: 24px; text-align: center;">
            <h1 style="color: #facc15; margin: 0; font-size: 28px; font-weight: 900;">blink<span style="color: #ffffff;">it</span></h1>
            <p style="color: #d1fae5; margin: 4px 0 0 0; font-size: 12px; font-weight: 600;">India's Last Minute App · 10-Minute Grocery Delivery</p>
          </div>
          <div style="padding: 28px 24px; text-align: center;">
            <h2 style="color: #111827; font-size: 20px; font-weight: 800; margin: 0 0 8px 0;">Welcome to Blinkit, ${user.name}! 🛒</h2>
            <p style="color: #4b5563; font-size: 14px; line-height: 1.5; margin: 0 0 16px 0;">Your Blinkit account has been created successfully. Order fresh groceries, dairy, fruits, vegetables, and household essentials delivered in 10 minutes.</p>
            <div style="background: #f0fdf4; border-radius: 12px; padding: 12px; color: #166534; font-size: 13px; font-weight: 600;">
              ✨ Use coupon <strong>BLINKIT50</strong> on your first order!
            </div>
          </div>
        </div>
      `,
    }).catch(console.error);

    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: tokenFor(user._id),
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Your account has been suspended by an administrator. Please contact support.",
      });
    }

    res.json({
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
      token: tokenFor(user._id),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res) {
  res.json(req.user);
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.json({ message: "If an account exists with this email, instructions have been sent." });
    }

    sendMail({
      to: user.email,
      subject: "🔐 Blinkit Password Reset Request",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e7eb;">
          <div style="background: #0c831f; padding: 20px; text-align: center;">
            <h1 style="color: #facc15; margin: 0; font-size: 26px; font-weight: 900;">blink<span style="color: #ffffff;">it</span></h1>
            <p style="color: #d1fae5; margin: 4px 0 0 0; font-size: 12px; font-weight: 600;">Account Security Notification</p>
          </div>
          <div style="padding: 24px; text-align: center;">
            <h2 style="color: #111827; font-size: 18px; font-weight: 800; margin: 0 0 8px 0;">Password Reset Notification</h2>
            <p style="color: #4b5563; font-size: 14px; margin: 0 0 16px 0;">Hi ${user.name}, we received a request regarding your Blinkit account password. If you initiated this, please log in and update your password in settings.</p>
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">If this was not you, please secure your account immediately.</p>
          </div>
        </div>
      `,
    }).catch(console.error);

    res.json({ message: "If an account exists with this email, instructions have been sent." });
  } catch (error) {
    next(error);
  }
}

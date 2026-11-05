import { Router } from "express";
import {
  register,
  login,
  getMe,
  forgotPassword,
  sendPhoneOtp,
  verifyPhoneOtp,
  loginEmailRequest,
  verifyEmailOtp,
  registerEmailRequest,
  verifyRegisterEmailOtp,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

// 1. Mobile Phone OTP Routes
router.post("/send-phone-otp", sendPhoneOtp);
router.post("/verify-phone-otp", verifyPhoneOtp);

// 2. Email + Password + OTP Verification Routes
router.post("/login-email-request", loginEmailRequest);
router.post("/verify-email-otp", verifyEmailOtp);

// 3. Registration with OTP Verification Routes
router.post("/register-email-request", registerEmailRequest);
router.post("/verify-register-email-otp", verifyRegisterEmailOtp);

// 4. Legacy / Direct Auth Routes
router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/forgot-password", forgotPassword);

export default router;
